# Nonet UI

One page on how the interface looks and why. It beats general advice; change it when a decision changes.

## The idea

The puzzle is the interface. Menus are drawn from what the boards are made of (squares, thick box
lines, dashed cages, coloured regions, crowns), lit out of the dark. If a screen could belong to
another puzzle app, it isn't finished. Show how a game looks instead of describing it, and keep it
calm: one thing asks for attention at a time.

## Shapes

- **Grid lines, not cards.** Settings rows sit on grid lines, switches are two squares, Scores is one table.
- **Home** is three strips, each a static corner of that game's board fading into the dark beside its name.
  They sit together in the middle of the screen, not spread out to fill it.
- **Bigger screens** (600px and wider): title, games and footer are one centred block that grows with the window.
- **The home footer** is a board's bottom row: a box line over three cells, off the edges of a phone's screen. A pressed cell lights whole.
- Corners are square or slightly rounded, like cells. Panels over a game blur it.

## Colour

Dark only. Values live in `src/ui/palette.ts` and the custom properties in `src/ui/style.css`.

| Colour | Means |
| --- | --- |
| Cyan / pink / mint | Sudoku / Killer / Queens; also that mode's whole stage |
| Digit hues 1–9 | That digit, everywhere |
| Red | Something is wrong, and nothing else. A mistake is outlined in red |
| Green | Place this (hints), or done |
| Amber | A second group in a hint; the streak |

Matching digits share one neutral highlight, so they never look like a mistake.

## Type

Exo 2 heavy italic capitals for the wordmark, game names and big moments. Outfit for everything
else. 12px is the smallest size; timers and counts use tabular figures.

## Motion

- Quick, and never in the way: anything that moves can be tapped before it stops.
- Home levels run in from the right, Easy first, about 0.45s in all; closing takes 0.16s.
- Spectacle belongs to finishing things on the board, not to menus.
- Calm effects and reduced motion swap movement for short fades.

## Words

- No taglines, slogans or lines that explain a label.
- One name per thing: Sudoku, Killer, Queens; Notes on.
- A tip is one short message, shown once, gone at the player's next move or on leaving the game.
- Show a number only when it says something: no "0 solved".

## Layout

- Nothing covers the board, the cage bar, the tools or the pad while they are in play.
- Phone first (412×915), and it has to fit 360×640 without scrolling on home and in play.
- New tap targets are at least 44px, even where the visible shape is smaller.

## Exceptions

- Home hides the levels until a game is tapped. Shawn chose this so the boards can be seen without clutter.
- Home shows no unfinished boards and no demo; the pictures are static for now.
- On 360×640 a message may briefly cover the stats line.
