// DompetKeluarga's hand-in program (Node 22, standard library only).
//
// It gathers the entry into the output directory the grader reads: the site
// itself (app/), its screenshots (screenshots/), and the dossier the judge
// reads (dossier.json), written by the kit's vendored library from those
// same files, so the dossier always matches what is handed in.
//
// The program never removes the output directory itself — in the grader it
// is a mount point — it only empties what is inside it, then copies the
// entry's files in and writes the dossier last.
import { buildDossier } from './vendor/makefun-frontend.ts';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the bounty states for the dossier: the text it may hold, the
// screenshots it may carry, and the size of the site itself.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000,
};

function emptyInside(dir) {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(from, to) {
  if (!existsSync(from) || !statSync(from).isDirectory()) {
    throw new Error(`hand-in: missing directory ${from}`);
  }
  cpSync(from, to, { recursive: true });
}

function handIn() {
  emptyInside(outDir);
  copyTree(join(repoRoot, 'app'), join(outDir, 'app'));
  copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const shots = readdirSync(join(outDir, 'screenshots')).length;
  console.log(`hand-in: app/ + ${shots} screenshots + dossier.json -> ${outDir}`);
}

handIn();
