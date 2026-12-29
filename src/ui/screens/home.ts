/**
 * Title screen: a corner of a real board from each game, fading into the dark beside its name.
 * Tapping one slides its four levels in from the right. Plus Learn, Scores and Settings.
 */
import { DIFFICULTIES, type Difficulty } from "../../engine/types";
import type { Mode } from "../../game/packs";
import { loadSaved, type App, type Screen } from "../app";
import { formatTime, h, svgIcon } from "../dom";
import { homeArt } from "../components/home-art";
import { ICONS } from "../icons";
import { DIFFICULTY_LABEL } from "../messages";
import { THEMES } from "../palette";
import { settings } from "../settings";
import { sound } from "../sound";
import { loadProgress } from "../store";
import { hasNews, onWhatsNew } from "../whats-new";
import { openLearn } from "./learn";
import { openScores } from "./scores";
import { openSettings } from "./settings-sheet";

interface ModeInfo {
  mode: Mode;
  title: string;
  theme: keyof typeof THEMES;
}

const MODES: ModeInfo[] = [
  { mode: "classic", title: "Sudoku", theme: "abyss" },
  { mode: "killer", title: "Killer", theme: "ember" },
  { mode: "queens", title: "Queens", theme: "aurora" },
];

export function createHome(app: App): Screen {
  const progress = loadProgress();
  let open: Mode | null = null;
  const cards = new Map<Mode, { el: HTMLElement; head: HTMLElement; levels: HTMLElement }>();

  const toggle = (mode: Mode) => {
    sound.unlock();
    sound.ui(open === mode ? "close" : "open");
    open = open === mode ? null : mode;
    for (const [m, card] of cards) {
      const on = m === open;
      card.el.classList.toggle("open", on);
      card.head.setAttribute("aria-expanded", String(on));
      card.levels.inert = !on;
    }
  };

  for (const info of MODES) {
    const th = THEMES[info.theme];
    const saved = loadSaved<{ solved?: boolean; elapsed?: number }>(info.mode);
    const levels = h(
      "div",
      { class: "levels", id: `levels-${info.mode}`, role: "group", "aria-label": `${info.title} levels`, inert: true },
      ...DIFFICULTIES.map((d: Difficulty, i) => {
        const solved = progress.beaten[`${info.mode}-${d}`] ?? 0;
        return h(
          "button",
          {
            class: "level",
            type: "button",
            style: { "--i": String(i) },
            "data-testid": `play-${info.mode}-${d}`,
            onclick: () => {
              sound.unlock();
              sound.ui("tap");
              void app.play(info.mode, d);
            },
          },
          h("b", null, DIFFICULTY_LABEL[d]!),
          solved ? h("small", null, `${solved} solved`) : null,
        );
      }),
    );
    const elapsed = saved?.state?.elapsed ?? 0;
    const unfinished = saved && !saved.state?.solved;
    const resume = unfinished
      ? h(
          "button",
          {
            class: "resume",
            type: "button",
            "aria-label": `Continue ${info.title}, ${DIFFICULTY_LABEL[saved.difficulty]}`,
            "data-testid": `resume-${info.mode}`,
            onclick: () => {
              sound.unlock();
              void app.play(info.mode, saved.difficulty, true);
            },
          },
          svgIcon(ICONS.play),
          `${DIFFICULTY_LABEL[saved.difficulty]}${settings().showTimer && elapsed >= 1000 ? ` · ${formatTime(elapsed)}` : ""}`,
        )
      : null;
    const head = h(
      "button",
      { class: "mode-head", type: "button", "aria-expanded": "false", "aria-controls": levels.id, onclick: () => toggle(info.mode) },
      homeArt(info.mode),
      h("span", { class: "mode-name" }, info.title),
    );
    const el = h(
      "article",
      {
        class: `mode-card mode-${info.mode}${unfinished ? " saved" : ""}`,
        style: { "--m1": th.accents[0], "--m2": th.accents[1], "--m3": th.accents[2] },
        "data-testid": `mode-${info.mode}`,
      },
      head,
      resume,
      levels,
    );
    cards.set(info.mode, { el, head, levels });
  }

  const streak = progress.streak.days > 1 ? h("div", { class: "streak" }, `${progress.streak.days}-day streak`) : null;

  // After an update it glows, with a badge, until the changelog is opened.
  const settingsBtn = h(
    "button",
    { class: "btn ghost", type: "button", "data-testid": "open-settings", onclick: () => openSettings() },
    svgIcon(ICONS.gear),
    "Settings",
    h("i", { class: "news-badge", "aria-hidden": "true" }, "!"),
  );
  const showNews = () => {
    settingsBtn.classList.toggle("news", hasNews());
    if (hasNews()) settingsBtn.setAttribute("aria-label", "Settings: there's a new version");
    else settingsBtn.removeAttribute("aria-label");
  };
  showNews();
  const offNews = onWhatsNew(showNews);

  const el = h(
    "main",
    { class: "screen home" },
    h(
      "header",
      { class: "home-head" },
      h("h1", { class: "wordmark", "aria-label": "Nonet" }, h("span", null, "NONET"), import.meta.env.VITE_CHANNEL === "beta" ? h("i", { class: "channel" }, "beta") : null),
      streak,
    ),
    h("div", { class: "mode-list" }, ...[...cards.values()].map((c) => c.el)),
    h(
      "footer",
      { class: "home-foot" },
      h("button", { class: "btn ghost", type: "button", "data-testid": "open-learn", onclick: () => openLearn() }, svgIcon(ICONS.book), "Learn"),
      h("button", { class: "btn ghost", type: "button", "data-testid": "open-scores", onclick: () => openScores() }, svgIcon(ICONS.trophy), "Scores"),
      settingsBtn,
    ),
  );
  return { el, destroy: offNews };
}
