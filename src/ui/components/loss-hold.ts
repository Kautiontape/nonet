/**
 * The hold after a Game Over: a cover over the play screen that takes every tap, so the player can
 * read the answer for as long as they like. It opens a moment in, so a tap meant for the board can't
 * skip it, and then a tap anywhere (or Enter) moves on. It goes when the screen does.
 */
import { h, layoutBox } from "../dom";

/** Longer than the answer takes to come up, and than a fast player's next tap. */
const ARM_MS = 1200;

/** `play` is the lost game's screen: "Tap to continue" sits in the gap under its board. */
export function lossHold(play: HTMLElement, onContinue: () => void): HTMLElement {
  const pill = h("span", null, "Tap to continue");
  const el = h(
    "button",
    {
      class: "loss-hold",
      type: "button",
      disabled: true,
      "aria-label": "Continue to the next puzzle",
      "data-testid": "loss-continue",
      onclick: () => {
        el.disabled = true;
        onContinue();
      },
    },
    pill,
  );
  // Centred in the gap, or just under the board (over the tools, which are out of play) where there's less room than that.
  const place = () => {
    if (!el.isConnected) return removeEventListener("resize", place);
    const under = layoutBox(play.querySelector<HTMLElement>(".board-area > *")!).bottom;
    const gap = layoutBox(play.querySelector<HTMLElement>(".tools")!).top - under;
    pill.style.top = `${under + Math.max(4, (gap - pill.offsetHeight) / 2)}px`;
  };
  addEventListener("resize", place);
  window.setTimeout(() => {
    place();
    el.disabled = false;
    el.focus({ preventScroll: true });
  }, ARM_MS);
  return el;
}
