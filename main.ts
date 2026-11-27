// A working black-friday-deal-finder-01 entry (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files a browser opens
// at app/index.html (ES modules, CSS, no build step, no network requests at
// runtime), its 24 deals held in app/data.js with each deal's store, store
// link, sale price, usual price, check time and the source that showed the
// price. The program hands it in: it copies app/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own
// copy writes.
//
// The gate (competition.yaml harness gate "valid", and the scorer's caps the
// starter documents): at most 4 screenshots, each at most 256 KiB; app/ at
// most 993 files and directories and at most 16 MiB; dossier text at most
// 160 KiB. This program checks those caps itself and refuses to hand in an
// entry the scorer would refuse.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import { deals } from './app/data.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate, from the kit: at most 4 screenshots of at most 256 KiB each, and
// app/ at most 993 entries and 16 MiB in all.
const MAX_SCREENSHOTS = 4;
const MAX_SCREENSHOT_BYTES = 262144;
const MAX_APP_FILES = 993;
const MAX_APP_BYTES = 16777216;
const TEXT_MAX_BYTES = 163840;

function fail(message: string): never {
  throw new Error(`gate: ${message}`);
}

function checkScreenshots(dir: string): void {
  if (!existsSync(dir)) fail('screenshots/ is missing');
  const shots = readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f));
  if (shots.length === 0) fail('screenshots/ holds no screenshot');
  if (shots.length > MAX_SCREENSHOTS) fail(`${shots.length} screenshots, max ${MAX_SCREENSHOTS}`);
  for (const f of shots) {
    const size = statSync(join(dir, f)).size;
    if (size > MAX_SCREENSHOT_BYTES) fail(`${f} is ${size} bytes, max ${MAX_SCREENSHOT_BYTES}`);
  }
}

function checkApp(dir: string): void {
  let files = 0;
  let bytes = 0;
  const walk = (d: string): void => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      files += 1;
      const p = join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else bytes += statSync(p).size;
    }
  };
  walk(dir);
  if (files > MAX_APP_FILES) fail(`app/ holds ${files} files and directories, max ${MAX_APP_FILES}`);
  if (bytes > MAX_APP_BYTES) fail(`app/ is ${bytes} bytes, max ${MAX_APP_BYTES}`);
}

checkScreenshots(join(here, 'screenshots'));
checkApp(join(here, 'app'));

// Every deal the site shows must be a real, checked deal: all of its fields
// present, a sale price below its usual price, a store link, and a check time
// that parses as a date. A deal that fails any of these is not handed in.
function checkDeals(): void {
  const required = ['id', 'title', 'store', 'category', 'price', 'was', 'url', 'checked', 'source'];
  const seen = new Set<string>();
  for (const d of deals) {
    for (const field of required) {
      if (d[field as keyof typeof d] === undefined || d[field as keyof typeof d] === '') {
        fail(`deal ${d.id ?? '(no id)'} is missing ${field}`);
      }
    }
    if (seen.has(d.id)) fail(`duplicate deal id ${d.id}`);
    seen.add(d.id);
    if (!(d.price > 0 && d.was > d.price)) fail(`deal ${d.id} has price ${d.price} against usual ${d.was}`);
    if (!/^https:\/\//.test(d.url)) fail(`deal ${d.id} has no https store link`);
    if (Number.isNaN(Date.parse(d.checked))) fail(`deal ${d.id} has no valid check time`);
  }
  if (deals.length === 0) fail('no deals in app/data.js');
}

checkDeals();

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: TEXT_MAX_BYTES,
    screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SCREENSHOT_BYTES },
    app_max_files: MAX_APP_FILES,
    app_max_bytes: MAX_APP_BYTES,
  }),
);

console.log(
  `handed in: ${deals.length} checked deals from ${new Set(deals.map((d) => d.store)).size} stores, ` +
    `app/ + screenshots/ copied to ${out} and dossier.json written`,
);
