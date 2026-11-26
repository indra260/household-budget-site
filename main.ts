// Serambi — a household budget site, handed in as a make.fun program/v1 entry.
//
// The site itself is the plain static folder app/ beside this file: HTML, CSS and ES modules
// with no build step and no network loads, so any static file server can serve it and it works
// fully offline. This program's only job is the hand-in: copy app/ and screenshots/ into the
// output directory and write dossier.json there with the vendored make.fun library, byte for
// byte the way the platform's own scorer builds it.
//
// Run it the way the grader does (MAKEFUN_OUTPUT_DIR stands in for /output outside it):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally with:  node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the site and its screenshots exactly as they sit in the repository: the grader runs
// this program twice and both runs must write the same bytes, so nothing here may depend on
// the time, the environment beyond the output path, or any state outside the repository.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier is the summary the judge reads: the screenshots plus a text of the site (its
// first load's files and bytes, then its source). The limits passed here are the scorer's own
// caps, so an entry the scorer would refuse for size is refused here first: at most 4
// screenshots of at most 256 KiB each, at most 993 files and directories in app/, at most
// 16 MiB of app files, and the dossier text capped at 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
