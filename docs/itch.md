# Nonet on itch.io

The page is `https://kautiontape.itch.io/nonet`. It is a way for people to find the game: the full
version, with offline play and sync, stays at nonet.kautiontape.com.

## The build

`npm run build:itch` writes `dist-itch/nonet-itch.zip` and the same files in `dist-itch/game/`.
It differs from the normal build in three ways (`VITE_TARGET=itch`, `scripts/build-itch.ts`):

- No service worker and no install. itch.io serves the game in a frame from its own domain.
- No sync, whose server only answers at the game's own address. Backups still work.
- Settings always shows the last release.

`tests/e2e/itch.spec.ts` builds it and plays it the way itch.io serves it: from a sub-folder, in a
frame on another site, with the permissions itch.io's frame grants.

## Releasing

A release tag runs `.github/workflows/itch.yml`, which builds that tag and uploads it. It needs a
`BUTLER_API_KEY` secret in the repository (Settings → Secrets and variables → Actions) from
<https://itch.io/user/settings/api-keys>. Without one it warns and uploads nothing, and the upload
is by hand, from a computer where butler is logged in:

    git checkout v1.3.1 && npm run build:itch && scripts/itch-deploy.sh 1.3.1

butler only updates the game. The page itself has to exist first and is edited on itch.io.

## Page settings

| Field | Value |
|---|---|
| Title | Nonet |
| Project URL | `nonet` |
| Classification | Games |
| Kind of project | HTML |
| Release status | Released |
| Pricing | $0 or donate, suggested donation $1.00 (as Paper Crowns) |
| Upload | tick **This file will be played in the browser** |
| Embed | Embed in page, 960 × 720 |
| Mobile friendly | on, orientation Portrait |
| Fullscreen button | on |
| Scrollbars | off |
| Genre | Puzzle |
| Tags | `sudoku`, `logic`, `killer-sudoku`, `queens`, `brain-training`, `singleplayer`, `touch-friendly` |
| AI disclosure | Yes: Code (as Paper Crowns) |
| Comments | on |
| Visibility | Draft, until it has been checked |

## Copy

Short description:

> Sudoku, Killer Sudoku and Queens, with hints that explain the next step.

Description:

> Nonet has three logic puzzles:
>
> - **Sudoku**, the usual rules.
> - **Killer**, which starts with no digits. Dashed cages tell you what their squares add up to.
> - **Queens**, one in every row, column and coloured region, and no two may touch.
>
> Each has four levels, from Easy to Expert, with 100 boards in each. Every board can be solved without guessing.
>
> When you're stuck, Hint first tells you where to look. Tap again and it says what to look for, then why it works,
> then it makes the move. The Learn screen explains every technique the hints use.
>
> Mistakes are free unless you want them to count: Settings can end the puzzle after a few, or after one.
>
> Play with touch, or with a mouse and keyboard. If the keyboard does nothing, click the game first.
>
> Your progress is saved in this browser. The full version at [nonet.kautiontape.com](https://nonet.kautiontape.com)
> is also free. It installs like an app, works offline, and can keep your progress the same on every device. To move
> there, save a backup here under Settings → Data and restore it there.

## Theme

| Setting | Value |
|---|---|
| Background and content background | `#03040c` |
| Text | `#eaf0ff` |
| Links and buttons | `#43ecff`, dark text on buttons |
| Font | Outfit, if it's offered |
| Banner | `press/itch/banner.png` |

## Pictures

All in `press/itch/`, drawn from the game by `scripts/itch-art.mjs`:

    npm run build:itch && node scripts/itch-art.mjs
    node scripts/itch-art.mjs cover banner

| File | Shows | Size |
|---|---|---|
| `cover.png` | Cover: the three boards behind the wordmark. Twice the 630×500 itch.io asks for | 1260×1000 |
| `banner.png` | Page banner | 2560×500 |
| `1-hint.png` | A Skyscraper explained on a Sudoku Hard board | 1600×1800 |
| `2-killer.png` | The 45 rule explained on a Killer Hard board | 1600×1800 |
| `3-queens.png` | A Queens Hard board, part solved | 1600×1800 |
| `4-home.png` | The title screen with Killer open | 1600×1800 |
| `5-learn.png` | The X-Wing lesson | 1600×1800 |

Upload the screenshots in that order: itch.io keeps it, and the first one is seen most.
