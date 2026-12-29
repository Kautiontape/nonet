# Changelog

What's new in Nonet, newest first. The app shows this file under Settings → Changelog, so it is
written for players. Read `docs/CHANGELOG-STYLE.md` before adding to it.

## Unreleased

- **A new title screen.** Each game shows a corner of its board; tap one and its four levels slide in, or tap the line under its name to carry on.
- **Menus look like the puzzles.** Settings sits on grid lines with two-square switches, Scores is one table, and the title screen's buttons are a row of cells.
- **Messages stay off the board.** Tips and mistake messages appear above it, or beside it on a wide screen; tips are shorter and go at your first move.
- Mistakes have a red outline, and matching digits share one plain highlight, so red always means something is wrong.
- Σ45 explains itself the first time you tap it.
- Easier to read: larger counts on the digit pad, larger tool names, and a brighter line of Queens gestures that goes away after your first few Queens levels.
- Fixed: a hint's green and coloured notes could stay on the board after you closed the hint.
- Smaller fixes and polish: menus blur the game behind them again, and "Tap to continue" after a Game Over no longer covers the digit pad.

## 1.2.1 — 2026-12-23

- In Hardcore, tapping the selected square again no longer enters your last number, so a stray double tap can't lose the puzzle; in notes mode it still pencils.
- Fixed: a quick double tap on a hint's square closed the hint and then filled the square in.

## 1.2.0 — 2026-11-04

- **Play with stakes.** Settings → Play → Allow mistakes: Limited forgives the number you pick, Hardcore none; one more and the puzzle is lost, and you see the answer.

## 1.1.0 — 2026-10-18

- Hints skip steps your notes already show: the next step mentions them in its Why, so a hint never spends a round on what you've already worked out.

## 1.0.0 — 2026-10-18

- **New puzzles.** Every mode has 100 new boards per difficulty, rebalanced: each is graded by simulating a real solve, with clearer limits so Easy through Expert match their names.

## 0.4.1 — 2026-10-18

- **Cross out cage combinations.** In killer, tap a combination under the board to pencil it out, and "needs" counts only the ones left; tap again to bring it back.

## 0.4.0 — 2026-10-17

- **Pause a game.** Tap the timer, or Pause in the game menu, to stop the clock and cover the board until you're back.

## 0.3.1 — 2026-10-14

- Fixed: offline, a puzzle you hadn't opened before said it couldn't load. Every pack is now kept on your device after your first visit.

## 0.3.0 — 2026-10-14

- **Play on every device.** Turn on sync under Settings → Data, and your scores, settings and games in progress follow you from phone to computer.

## 0.2.2 — 2026-10-14

- **Note Readability Improvements.** Notes show at full strength around the selected square and stay quiet elsewhere; your own notes are warm, Auto notes cool, and all stay readable.
- **Hold Notes to hide every note.** Hold it again, or tap it to pencil, and they come back. On a keyboard, V.
- Fixed: holding a digit on the pad lit it up, but a tap on the selected square still entered the digit before it.

## 0.2.1 — 2026-10-14

- **Notes you can read.** For now, your notes and Auto notes are all one grey, a little bigger and bolder, so a 1 no longer fades into the board.

## 0.2.0 — 2026-10-13

- **Back up your progress.** Settings → Data saves your scores, settings and games to a file you can restore on another device.
- **Hints go one step at a time.** When a digit needs groundwork first, the hint teaches each step in turn ("Step 1 of 3").
- **Auto notes is a layer.** Dim digits show what each empty square still allows; in notes mode, tap one to strike it.
- With Auto notes on, hints count what it shows, so they don't re-teach a cage sum you can already see.
- Settings has tabs, with the version and this changelog at the bottom.
- Fixed: on narrow phones, the Learn, Scores and Settings buttons ran off the edge of the screen.
