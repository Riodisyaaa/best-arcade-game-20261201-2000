// LUMEN MOTH entry program (Node 22, standard library only).
// Hands the game in: copies game/ and screenshots/ from beside this file
// into /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: the dossier is refused if the game or the shots
// break any of them, so check first and report every broken cap at once.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function countEntries(dir: string): number {
  let total = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      total += 1;
      if (entry.isDirectory()) stack.push(join(current, entry.name));
    }
  }
  return total;
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }

  const problems: string[] = [];
  const gameDir = join(outputDir, 'game');
  if (!isDir(gameDir)) problems.push('game/ is missing');
  else {
    if (countEntries(gameDir) > 993) problems.push('game/ has more than 993 files and directories');
    const indexPath = join(gameDir, 'index.html');
    if (!existsSync(indexPath)) problems.push('game/index.html is missing');
    else if (lstatSync(indexPath).size > INDEX_HTML_MAX_BYTES) problems.push('game/index.html is over 1 MiB');
    if (Buffer.byteLength('game/index.html', 'utf8') > GAME_PATH_MAX_BYTES) problems.push('game/index.html path is over the byte cap');
  }
  const shotsDir = join(outputDir, 'screenshots');
  if (isDir(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (need 3 or 4)`);
    for (const name of shots) {
      if (lstatSync(join(shotsDir, name)).size > DOSSIER_MAX_BYTES / 16) {
        problems.push(`screenshots/${name} is over 256 KiB`);
      }
    }
  } else {
    problems.push('screenshots/ is missing');
  }
  if (problems.length > 0) {
    console.error(`main.ts: entry refused before the dossier:\n  ${problems.join('\n  ')}`);
    process.exitCode = 1;
    return;
  }

  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`main.ts: wrote ${outputDir}/dossier.json`);
}

main();
