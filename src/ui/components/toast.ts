/**
 * One short message at a time. On a play screen it keeps clear of the game: beside the board where
 * the window is wide enough, else just above it, never over the board, the cage bar or the tools.
 */
import { h, layoutBox } from "../dom";

let layer: HTMLElement | null = null;
let timer = 0;
/** The board glides back to full size as a hint closes: a message up at the time moves with it. */
let boardSize: ResizeObserver | null = null;

const PLAY_BOARD = ".play .board-area > *";

/** A tip waits for the first move; this is for a player who only looks. */
const TIP_MS = 12_000;
/** Room a message needs beside the board, margins included. */
const BESIDE = 236;

export function mountToasts(root: HTMLElement): void {
  layer = h("div", { class: "toasts", role: "status", "aria-live": "polite" });
  root.append(layer);
  addEventListener("resize", placeToasts);
  boardSize = new ResizeObserver(placeToasts);
}

/** Show one message at a time; tone colours the glow. `ifIdle` skips it if another is showing. */
export function toast(text: string, tone: "info" | "bad" | "good" = "info", ms = 3200, ifIdle = false): void {
  if (!layer) return;
  if (ifIdle && layer.querySelector(".toast:not(.out)")) return;
  layer.replaceChildren(h("div", { class: `toast ${tone}`, "data-testid": "toast" }, text));
  placeToasts();
  boardSize?.disconnect();
  const board = document.querySelector(PLAY_BOARD);
  if (board) boardSize?.observe(board);
  clearTimeout(timer);
  timer = window.setTimeout(() => layer?.firstElementChild?.classList.add("out"), ms);
}

/** A first-time tip: stays until the player's next move (`clearTip`). Skipped if a message is up. */
export function tip(text: string): void {
  if (!layer || layer.querySelector(".toast:not(.out)")) return;
  toast(text, "info", TIP_MS);
  layer.firstElementChild!.classList.add("tip-toast");
}

/** The player has moved on: fade a tip out. Any other message stays its time. */
export function clearTip(): void {
  layer?.querySelector(".tip-toast")?.classList.add("out");
}

export function clearToast(): void {
  layer?.replaceChildren();
}

/** Put the layer where it covers none of the game in play (elsewhere, its usual spot near the bottom). */
export function placeToasts(): void {
  if (!layer) return;
  const play = document.querySelector<HTMLElement>(".play");
  const board = document.querySelector<HTMLElement>(PLAY_BOARD);
  layer.removeAttribute("style");
  layer.classList.remove("beside");
  if (!play || !board) return;
  const box = layoutBox(board);
  if (innerWidth - box.right >= BESIDE) {
    layer.classList.add("beside");
    Object.assign(layer.style, { left: `${box.right + 20}px`, top: `${box.top + 16}px`, bottom: "auto" });
  } else if (play.dataset.lost) {
    // Game over: the results are above the board and the way on is under it. The keys at the bottom are out of play.
    const pad = play.querySelector<HTMLElement>(".numpad") ?? play.querySelector<HTMLElement>(".tools")!;
    Object.assign(layer.style, { bottom: `${innerHeight - layoutBox(pad).bottom + 4}px` });
  } else Object.assign(layer.style, { bottom: `${innerHeight - box.top + 8}px` });
}
