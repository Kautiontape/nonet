/**
 * Build the itch.io upload:
 *
 *   npx tsx scripts/build-itch.ts <outDir>
 *
 * Produces <outDir>/game/ and <outDir>/nonet-itch.zip, the same files with index.html at the root
 * of the archive, where itch.io looks for it. It serves the game in a frame from its own domain, so
 * VITE_TARGET=itch compiles out the service worker and sync, and the files only they and an
 * installed app need are left out. Needs `zip` on the PATH.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "dist-itch");
const game = join(out, "game");
const zip = join(out, "nonet-itch.zip");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

execFileSync("npx", ["vite", "build", "--outDir", game, "--emptyOutDir"], {
  stdio: "inherit",
  env: { ...process.env, VITE_TARGET: "itch" },
});

rmSync(join(game, "sw.js"));
rmSync(join(game, "manifest.webmanifest"));
// The frozen v1 packs, for installs that haven't updated. The Learn examples stay.
for (const f of readdirSync(join(game, "packs"))) if (f !== "v2" && f !== "examples.json") rmSync(join(game, "packs", f));

const index = join(game, "index.html");
const html = readFileSync(index, "utf8").replace(/\s*<link rel="manifest"[^>]*>/, "");
// An absolute path would point at the root of itch.io's file server and leave a blank page.
const absolute = html.match(/(?:src|href)="\/[^"]*"/);
if (absolute) throw new Error(`index.html has an absolute path: ${absolute[0]}`);
writeFileSync(index, html);

execFileSync("zip", ["-r", "-q", "-X", zip, "."], { cwd: game });
console.log(`${zip} (${Math.round(statSync(zip).size / 1024)} KB)`);
