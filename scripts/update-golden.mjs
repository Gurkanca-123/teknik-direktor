import { build } from 'vite';
import { pathToFileURL } from 'node:url';
import { writeFile, rm } from 'node:fs/promises';
const outDir = '.golden-build';
await build({ build: { ssr: 'scripts/golden-entry.ts', outDir, emptyOutDir: true, rollupOptions: { output: { format: 'es' } } } });
try {
 const module = await import(pathToFileURL(`${process.cwd()}/${outDir}/golden-entry.js`).href + `?v=${Date.now()}`);
 await writeFile('tests/golden/v0.1/hashes.json', JSON.stringify(module.calculate(), null, 2) + '\n');
} finally { await rm(outDir, { recursive: true, force: true }); }
