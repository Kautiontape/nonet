/** The home screen's three pictures: a corner of a real board from each game. They never change. */
import { s } from "../dom";
import { DIGIT_COLORS, REGION_COLORS } from "../palette";
import type { Mode } from "../../game/packs";

const COLS = 8;
const ROWS = 3;
/** One square, in the picture's own units. */
const U = 52;

/** Digits as they sit on the board; `placed` ones wear their colour, the rest are givens. */
const SUDOKU = { digits: ["36251...", "...7.6.2", "5.9.4.6."], placed: ["#.......", ".......#", "..#...#."] };
/** One letter per cage, and the sum on its first square. */
const KILLER = { cages: ["aaaabbcc", "ddeefbgh", "dddefigh"], sums: { a: 23, b: 14, c: 16, d: 30, e: 10, f: 10, g: 12, h: 12, i: 29 } as Record<string, number> };
/** Region colours by name order in the palette, and [col, row] of each queen. */
const QUEENS = { regions: ["33222224", "33222244", "33326266"], queens: [[2, 0], [7, 1], [0, 2]] };

const line = (d: string, cls: string) => s("path", { d, class: cls });
const text = (x: number, y: number, size: number, value: string | number, fill: string, anchor = "middle") =>
  s("text", { x, y, "font-size": size, "text-anchor": anchor, fill }, String(value));

function sudoku(): SVGElement[] {
  return SUDOKU.digits.flatMap((row, y) =>
    [...row].flatMap((d, x) =>
      d === "." ? [] : [text((x + 0.5) * U, (y + 0.71) * U, 31, d, SUDOKU.placed[y]![x] === "#" ? DIGIT_COLORS[Number(d)]! : "#dfe6ff")],
    ),
  );
}

function killer(): SVGElement[] {
  const at = (x: number, y: number) => KILLER.cages[y]?.[x];
  const pad = 5;
  const out: SVGElement[] = [];
  const seen = new Set<string>();
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const k = at(x, y)!;
      const [l, r, t] = [at(x - 1, y) !== k, at(x + 1, y) !== k, at(x, y - 1) !== k];
      // The board carries on below the picture, so cages in its last row stay open.
      const b = y < ROWS - 1 && at(x, y + 1) !== k;
      const [x0, x1] = [x * U + (l ? pad : 0), (x + 1) * U - (r ? pad : 0)];
      const [y0, y1] = [y * U + (t ? pad : 0), (y + 1) * U - (b ? pad : 0)];
      const d = [l && `M${x0} ${y0}V${y1}`, r && `M${x1} ${y0}V${y1}`, t && `M${x0} ${y0}H${x1}`, b && `M${x0} ${y1}H${x1}`].filter(Boolean).join("");
      if (d) out.push(line(d, "art-cage"));
      if (seen.has(k)) continue;
      seen.add(k);
      const sum = String(KILLER.sums[k]);
      out.push(s("rect", { x: x * U + 2, y: y * U + 1, width: sum.length * 9 + 5, height: 17, rx: 3, fill: "#0a0716" }), text(x * U + 4, y * U + 15, 14.5, sum, "#ff9be4", "start"));
    }
  return out;
}

function queens(): SVGElement[] {
  const at = (x: number, y: number) => QUEENS.regions[y]?.[x];
  const fills: SVGElement[] = [];
  let walls = "";
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      fills.push(s("rect", { x: x * U, y: y * U, width: U + 0.5, height: U + 0.5, fill: REGION_COLORS[Number(at(x, y))]!.color, "fill-opacity": 0.74 }));
      if (x < COLS - 1 && at(x, y) !== at(x + 1, y)) walls += `M${(x + 1) * U} ${y * U}v${U}`;
      if (y < ROWS - 1 && at(x, y) !== at(x, y + 1)) walls += `M${x * U} ${(y + 1) * U}h${U}`;
    }
  const crowns = QUEENS.queens.map(([x, y]) =>
    s("path", { d: "M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z", class: "art-crown", transform: `translate(${x! * U + 9} ${y! * U + 9}) scale(1.42)` }),
  );
  return [...fills, line(walls, "art-wall"), ...crowns];
}

const DRAW: Record<Mode, () => SVGElement[]> = { classic: sudoku, killer, queens };

export function homeArt(mode: Mode): SVGSVGElement {
  let thin = "";
  let boxes = "";
  for (let x = 1; x < COLS; x++) {
    const d = `M${x * U} 0V${ROWS * U}`;
    if (x % 3 === 0 && mode !== "queens") boxes += d;
    else thin += d;
  }
  for (let y = 1; y < ROWS; y++) thin += `M0 ${y * U}H${COLS * U}`;
  const grid = [line(thin, "art-line"), line(boxes, "art-box")];
  const ground = s("rect", { width: COLS * U, height: ROWS * U, class: "art-ground" });
  return s("svg", { viewBox: `0 0 ${COLS * U} ${ROWS * U}`, class: "mode-art", "aria-hidden": "true" }, ground, ...(mode === "queens" ? [...DRAW[mode](), ...grid] : [...grid, ...DRAW[mode]()]));
}
