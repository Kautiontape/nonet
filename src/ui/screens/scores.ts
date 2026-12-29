/**
 * Scores: best times and levels solved for every mode and difficulty, then the history
 * of finished levels, newest first. An overlay, so it opens mid-game without losing the board.
 */
import { DIFFICULTIES } from "../../engine/types";
import { formatTime, h, svgIcon } from "../dom";
import { ICONS } from "../icons";
import { DIFFICULTY_LABEL, MODE_LABEL } from "../messages";
import { sound } from "../sound";
import { loadProgress, loadResults, type ResultEntry } from "../store";

type Filter = "all" | "classic" | "killer" | "queens";

const TABS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "classic", label: "Sudoku" },
  { id: "killer", label: "Killer" },
  { id: "queens", label: "Queens" },
];

const MODES = ["classic", "killer", "queens"] as const;

/** "1 mistake", "2 mistakes", or nothing for none. */
const count = (n: number, one: string): string => (n ? `${n} ${one}${n === 1 ? "" : "s"}` : "");

/** "Today 14:05", "Yesterday 09:12", "Mon 18:40", or "3 Oct". */
function when(at: number, now = new Date()): string {
  const d = new Date(at);
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 86_400_000);
  if (days === 0) return `Today ${time}`;
  if (days === 1) return `Yesterday ${time}`;
  if (days < 7) return `${d.toLocaleDateString([], { weekday: "short" })} ${time}`;
  return d.toLocaleDateString([], { day: "numeric", month: "short" });
}

export function openScores(): void {
  sound.ui("open");
  const progress = loadProgress();
  const results = loadResults();
  const content = h("div", { class: "scores-content" });
  const tabButtons = TABS.map((t) => h("button", { class: "tab", type: "button", role: "tab", "data-tab": t.id, onclick: () => show(t.id) }, t.label));

  // One table: the difficulties across the top once, a row per mode. Nothing solved there, an empty cell.
  const records = (modes: readonly string[]): HTMLElement =>
    h(
      "table",
      { class: "records", "aria-label": "Best times" },
      h("thead", null, h("tr", null, h("td"), ...DIFFICULTIES.map((d) => h("th", { scope: "col" }, DIFFICULTY_LABEL[d]!)))),
      h(
        "tbody",
        null,
        ...modes.map((m) =>
          h(
            "tr",
            { class: `record-row mode-${m}` },
            h("th", { scope: "row" }, MODE_LABEL[m] ?? m),
            ...DIFFICULTIES.map((d) => {
              const best = progress.best[`${m}-${d}`];
              const solved = progress.beaten[`${m}-${d}`] ?? 0;
              return h(
                "td",
                { class: `record${best === undefined ? " none" : ""}` },
                best === undefined ? null : h("b", null, formatTime(best)),
                solved ? h("small", null, `${solved} solved`) : null,
              );
            }),
          ),
        ),
      ),
    );

  const row = (r: ResultEntry): HTMLElement =>
    h(
      "div",
      { class: `score-row mode-${r.mode}`, "data-testid": "score-row" },
      h("span", { class: "score-level" }, h("small", null, "Lv"), String(r.level)),
      h(
        "span",
        { class: "score-what" },
        h("b", null, `${MODE_LABEL[r.mode] ?? r.mode} · ${DIFFICULTY_LABEL[r.difficulty] ?? r.difficulty}`),
        h("small", null, when(r.at)),
      ),
      h(
        "span",
        { class: "score-stats" },
        h("b", { class: r.record ? "gold" : "" }, formatTime(r.time)),
        h(
          "small",
          null,
          r.perfect ? "Perfect" : [count(r.mistakes, "mistake"), count(r.hints, "hint")].filter(Boolean).join(" · "),
          r.record ? h("span", { class: "score-badge" }, "★ record") : r.first ? h("span", { class: "score-badge dim" }, "first") : null,
        ),
      ),
    );

  const show = (f: Filter) => {
    for (const b of tabButtons) b.setAttribute("aria-selected", String(b.dataset.tab === f));
    const list = results.filter((r) => f === "all" || r.mode === f);
    content.replaceChildren(
      h("h3", null, "Best times"),
      records(f === "all" ? MODES : [f]),
      h("h3", null, "Recent levels"),
      list.length
        ? h("div", { class: "score-list" }, ...list.map(row))
        : h("p", { class: "scores-empty" }, "Nothing here yet — every level you finish lands here."),
    );
  };

  const close = () => {
    sound.ui("close");
    overlay.classList.add("closing");
    overlay.addEventListener("animationend", () => overlay.remove(), { once: true });
    removeEventListener("keydown", onKey);
  };
  const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
  addEventListener("keydown", onKey);
  const overlay = h(
    "div",
    { class: "overlay scores", role: "dialog", "aria-label": "Scores", "data-testid": "scores" },
    h("header", { class: "sheet-head" }, h("h2", null, "Scores"), h("button", { class: "icon-btn", type: "button", "aria-label": "Close", onclick: close }, svgIcon(ICONS.close))),
    h("nav", { class: "tabs", role: "tablist" }, ...tabButtons),
    content,
  );
  document.body.append(overlay);
  show("all");
}
