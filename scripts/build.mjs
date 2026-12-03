import { mkdir, readFile, writeFile, rm, access } from 'node:fs/promises';

const files = ['index.html', 'app.js', 'config.js'];
const exists = (p) => access(p).then(() => true, () => false);

// Read every source before cleaning dist/. Files are taken from the repo root,
// falling back to a copy already committed inside dist/ if the root one is missing.
const sources = {};
for (const file of files) {
  const candidates = [file, `dist/${file}`];
  let found = null;
  for (const c of candidates) if (await exists(c)) { found = c; break; }
  if (!found) {
    console.error(`Missing ${file}: put it in the repository root (next to package.json).`);
    process.exit(1);
  }
  if (found !== file) console.warn(`Warning: ${file} not found at the root, using ${found}.`);
  sources[file] = await readFile(found);
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const file of files) await writeFile(`dist/${file}`, sources[file]);
console.log('TumbuhAI static frontend built to dist/.');
