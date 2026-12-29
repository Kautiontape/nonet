import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { createReadStream, existsSync, mkdtempSync, readdirSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { packOf } from "./helpers";

/** What itch.io's game frame is allowed to do. No clipboard-write. */
const ALLOW =
  "autoplay; fullscreen *; geolocation; microphone; camera; midi; monetization; xr-spatial-tracking; gamepad; gyroscope; accelerometer; xr; cross-origin-isolated; web-share";
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };

const servers: Server[] = [];
async function serve(respond: Parameters<typeof createServer>[1]): Promise<number> {
  const server = createServer(respond as never);
  servers.push(server);
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return (server.address() as AddressInfo).port;
}

let dir = "";
test.beforeAll(() => {
  test.setTimeout(60_000);
  dir = mkdtempSync(join(tmpdir(), "nonet-itch-"));
  execFileSync("npx", ["tsx", "scripts/build-itch.ts", dir], { stdio: "pipe" });
});
test.afterAll(() => servers.forEach((s) => s.close()));

test("the itch.io copy plays, saves and resumes in a frame on another site, from a sub-folder", async ({ page }) => {
  expect(existsSync(join(dir, "nonet-itch.zip"))).toBe(true);
  expect(readdirSync(join(dir, "game")).sort()).toEqual(["assets", "icons", "index.html", "packs"]);

  // itch.io serves the game from html/<build id>/ on its own domain, inside a page on another.
  const missing: string[] = [];
  const base = "/html/123/";
  const files = await serve((req, res) => {
    const path = decodeURIComponent(new URL(req.url!, "http://x").pathname);
    const file = join(dir, "game", path.slice(base.length));
    if (!path.startsWith(base) || !existsSync(file)) {
      missing.push(path);
      return void res.writeHead(404).end();
    }
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  const src = (query = "") => `http://127.0.0.1:${files}${base}index.html${query}`;
  const host = await serve((req, res) => {
    const query = new URL(req.url!, "http://x").search;
    res.writeHead(200, { "Content-Type": "text/html" }).end(`<!doctype html><iframe src="${src(query)}" allow="${ALLOW}" style="border:0;width:960px;height:720px"></iframe>`);
  });
  await page.setViewportSize({ width: 1000, height: 760 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // "localhost" and "127.0.0.1" are different sites, as itch.io and its file server are.
  const at = `http://localhost:${host}/`;
  const game = page.frameLocator("iframe");

  await page.goto(`${at}?play=classic-easy-${packOf("classic-easy").puzzles[0]!.id}`);
  await expect(game.getByRole("gridcell")).toHaveCount(81);
  await expect(game.locator(".play[data-entering]")).toHaveCount(0);
  await game.getByTestId("tool-hint").click();
  await expect(game.getByTestId("hint-sheet")).toHaveClass(/open/);
  for (let i = 0; i < 3; i++) await game.getByTestId("hint-next").click(); // where → what → why → do
  await expect(game.getByTestId("hint-sheet")).not.toHaveClass(/open/);

  // Leave and come back: the game is still there. No sync, whose server is elsewhere; a backup still works.
  await page.goto(at);
  await expect(game.getByTestId("resume-classic")).toBeVisible();
  await game.getByTestId("open-settings").click();
  await game.locator('[data-tab="data"][role="tab"]').click();
  await expect(game.getByTestId("backup-save")).toBeVisible();
  await expect(game.getByText(/sync/i)).toHaveCount(0);
  const saved = page.waitForEvent("download");
  await game.getByTestId("backup-save").click();
  expect((await saved).suggestedFilename()).toMatch(/\.json$/);

  expect(missing.filter((p) => p !== "/favicon.ico")).toEqual([]);
  expect(errors).toEqual([]);
});
