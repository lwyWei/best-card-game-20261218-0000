// Lantern Suits — Moonlit Card Duel: entrypoint (Node 22, standard library only).
// Copies the offline browser card game (game/) and its screenshots/ to /output
// (or MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with the
// vendored make.fun library, so the judge sees the title screen, the table with
// both hands, card values, suits and costs, score and life totals, and the
// win and loss screens exactly as the screenshots show them.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyCardGameTableToOutput(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

function writeJudgeDossier(): void {
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
}

// Revised after play-testing the table layout: fail loudly if the game page is
// missing, so a broken hand-in never reaches the grader silently.
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing — the card game cannot be handed in');
}
copyCardGameTableToOutput();
writeJudgeDossier();
console.log('Lantern Suits handed in: game/, screenshots/ and dossier.json written.');
