/**
 * Draw the itch.io page's pictures into press/itch/, all from the itch.io copy of the game:
 *
 *   npm run build:itch && node scripts/itch-art.mjs [name …]
 *
 * It plays real boards with the game's own hints until the moment each picture wants, so every
 * state shown can be reached in play. Set PW_CHROMIUM_PATH to reuse a local Chromium.
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { preview } from "vite";

const out = "press/itch";
mkdirSync(out, { recursive: true });
const want = process.argv.slice(2);
const wanted = (name) => !want.length || want.includes(name);

const server = await preview({ build: { outDir: "dist-itch/game" }, preview: { port: 4188, strictPort: true }, logLevel: "error" });
const url = "http://localhost:4188/";
const executablePath = process.env.PW_CHROMIUM_PATH;
const browser = await chromium.launch({ ...(executablePath ? { executablePath } : {}), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

const progress = {
  solved: {},
  best: {},
  streak: { last: "", days: 4 },
  counters: {},
  levels: { demo: { "classic-easy": 12, "classic-medium": 6, "classic-hard": 3, "killer-easy": 5, "killer-medium": 3, "queens-easy": 9, "queens-medium": 4 } },
};

async function open(size, query = "") {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  await page.addInitScript((seed) => {
    for (const [k, v] of Object.entries(seed)) if (!localStorage.getItem(`cagecoach.${k}`)) localStorage.setItem(`cagecoach.${k}`, JSON.stringify(v));
  }, { device: "demo", seenRelease: "99.0.0", progress });
  await page.goto(url + query);
  await page.waitForTimeout(800);
  return page;
}

/** Open a board (the nth of its pack) and wait for it to land. */
async function board(size, key, n) {
  const { puzzles } = JSON.parse(readFileSync(join("public/packs/v2", `${key}.json`), "utf8"));
  const page = await open(size, `?play=${key}-${puzzles[n].id}`);
  await page.locator(".play[data-entering]").waitFor({ state: "detached" });
  return page;
}

const sheetOpen = (page) => page.locator('[data-testid="hint-sheet"].open').count();

/** Open a hint and climb it to its last rung, the Why. Returns its text. */
async function climb(page) {
  // A hint with several steps goes straight on to the next one, with the sheet still open.
  if (!(await sheetOpen(page))) await page.getByTestId("tool-hint").click();
  const next = page.getByTestId("hint-next");
  for (let i = 0; i < 5 && !/apply/i.test(await next.innerText()); i++) await next.click();
  return page.getByTestId("hint-sheet").innerText();
}

/** Apply hints until `stop` likes one (left open on its Why), or `max` have been used. */
async function play(page, max, stop = () => false) {
  for (let i = 0; i < max; i++) {
    const text = await climb(page);
    if (stop(text)) return text;
    await page.getByTestId("hint-next").click();
    await page.waitForTimeout(350);
  }
  // Finish a hint that was part-way through its steps, so the board is clear.
  for (let i = 0; i < 6 && (await sheetOpen(page)); i++) {
    await climb(page);
    await page.getByTestId("hint-next").click();
    await page.waitForTimeout(350);
  }
  return null;
}

/** Pointer away, sparks settled, no message up. */
async function settle(page) {
  await page.mouse.move(2, 2);
  await page.waitForTimeout(1600);
  await page.locator(".toast:not(.out)").waitFor({ state: "detached" });
  await page.waitForTimeout(400);
}

async function shoot(page, name) {
  await settle(page);
  await page.screenshot({ path: `${out}/${name}.png` });
  await page.context().close();
}

const SIZE = { width: 800, height: 900 };
const shots = {
  async "1-hint"() {
    const page = await board(SIZE, "classic-hard", 4);
    const text = await play(page, 60, (t) => /x-wing|xy-wing|swordfish|chain|skyscraper|kite|coloring|colouring/i.test(t));
    console.log("1-hint:", text?.split("\n").slice(0, 4).join(" / "));
    await shoot(page, "1-hint");
  },
  async "2-killer"() {
    const page = await board(SIZE, "killer-hard", 1);
    const text = await play(page, 40, (t) => /45/.test(t));
    console.log("2-killer:", text?.split("\n").slice(0, 4).join(" / "));
    await shoot(page, "2-killer");
  },
  async "3-queens"() {
    const page = await board(SIZE, "queens-hard", 2);
    await play(page, 17);
    await shoot(page, "3-queens");
  },
  async "4-home"() {
    const page = await open(SIZE);
    await page.getByTestId("mode-killer").locator(".mode-head").click();
    await shoot(page, "4-home");
  },
  async "5-learn"() {
    const page = await open(SIZE);
    await page.getByTestId("open-learn").click();
    const lesson = page.getByText("X-Wing", { exact: true }).first();
    await lesson.click();
    await page.waitForTimeout(400);
    await lesson.evaluate((el) => el.scrollIntoView({ block: "start" }));
    await shoot(page, "5-learn");
  },
};

/** One board, part-solved, as a picture without its page. */
async function tile(key, n, hints) {
  const page = await board({ width: 700, height: 950 }, key, n);
  await play(page, hints);
  await settle(page);
  const png = await page.locator(".board-area > *").first().screenshot();
  await page.context().close();
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Draw a picture from the boards, with the game's own wordmark (its page supplies font and colours). */
async function draw(name, width, height, scale, html) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const page = await context.newPage();
  await page.goto(url);
  await page.evaluate((markup) => {
    document.body.innerHTML = markup;
  }, html);
  await page.addStyleTag({ content: ".wordmark span { animation: none; background-size: 130% 100%; } body { overflow: hidden; background: #03040c; }" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${name}.png` });
  await context.close();
}

try {
  const names = Object.keys(shots).filter(wanted);
  await Promise.all(names.map((n) => shots[n]()));

  if (wanted("cover") || wanted("banner")) {
    const [sudoku, killer, queens] = await Promise.all([tile("classic-medium", 0, 16), tile("killer-easy", 0, 14), tile("queens-hard", 2, 17)]);
    const word = (size) => `<h1 class="wordmark" style="font-size:${size}px"><span style="padding-right:.08em">NONET</span></h1>`;
    // Three boards cut on the wordmark's slant.
    if (wanted("cover")) {
      const cut = 34;
      const slice = (src, i, pos) => {
        const [l, r] = [i * 210, (i + 1) * 210];
        const poly = `${i ? l + cut : 0}px 0, ${i < 2 ? r + cut : 630}px 0, ${i < 2 ? r - cut : 630}px 500px, ${i ? l - cut : 0}px 500px`;
        return `<div style="position:absolute;inset:0;clip-path:polygon(${poly})"><img src="${src}" style="position:absolute;height:560px;left:${pos}px;top:-30px"></div>`;
      };
      const line = (x) => `<path d="M${x + cut} 0L${x - cut} 500" stroke="#03040c" stroke-width="7"/>`;
      await draw(
        "cover",
        630,
        500,
        2,
        `<div style="position:fixed;inset:0;background:#03040c">${slice(sudoku, 0, -8)}${slice(killer, 1, 60)}${slice(queens, 2, 130)}
        <svg viewBox="0 0 630 500" style="position:absolute;inset:0">${line(210)}${line(420)}</svg>
        <div style="position:absolute;inset:0;background:linear-gradient(#03040c00 22%,#03040cf2 40%,#03040cf2 60%,#03040c00 78%)"></div>
        <div style="position:absolute;inset:0;display:grid;place-items:center">${word(158)}</div></div>`,
      );
    }
    if (wanted("banner")) {
      const side = (src, css, dir) =>
        `<img src="${src}" style="position:absolute;top:-150px;height:560px;${css};mask-image:linear-gradient(${dir},#000 20%,transparent 92%)">`;
      await draw(
        "banner",
        1280,
        250,
        2,
        `<div style="position:fixed;inset:0;background:#03040c">${side(sudoku, "left:0", "90deg")}${side(queens, "right:0", "270deg")}
        <div style="position:absolute;inset:0;display:grid;place-items:center">${word(150)}</div></div>`,
      );
    }
  }
} finally {
  await browser.close();
  await server.close();
}
