import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projects = fileURLToPath(new URL('../..', import.meta.url));
const root = fileURLToPath(new URL('..', import.meta.url));
const docs = resolve(root, 'docs');
const umbra = resolve(projects, 'umbra');
const requireUmbra = createRequire(resolve(umbra, 'package.json'));
const { build } = requireUmbra('esbuild');

execFileSync(process.execPath, [resolve(umbra, 'node_modules/typescript/bin/tsc'), '--noEmit'],
  { cwd: umbra, stdio: 'inherit' });
execFileSync(process.execPath, [resolve(umbra, 'node_modules/vite/bin/vite.js'), 'build'],
  { cwd: umbra, stdio: 'inherit' });

async function copy(source, target) {
  await mkdir(resolve(target, '..'), { recursive: true });
  await cp(source, target, { recursive: true });
}

const siteNames = ['umbra', 'apollo-blind', 'lunar-relay', 'farshore'];
const provenance = {};
for (const name of siteNames) {
  const source = resolve(projects, name);
  const status = execFileSync('git', ['-C', source, 'status', '--porcelain'], { encoding: 'utf8' });
  if (status.trim()) throw new Error(`Commit the selected source checkout before packaging ${name}`);
  provenance[name] = execFileSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
}
const farshore = resolve(projects, 'farshore');
execFileSync(process.execPath, [resolve(farshore, 'node_modules/vite/bin/vite.js'), 'build'],
  { cwd: farshore, stdio: 'inherit' });
await copy(resolve(farshore, 'dist'), resolve(docs, 'farshore'));
await copy(resolve(umbra, 'dist'), resolve(docs, 'umbra'));
await copy(resolve(umbra, 'demo.mp4'), resolve(docs, 'umbra/replay.mp4'));
await copy(resolve(umbra, 'node_modules/three/LICENSE'), resolve(docs, 'umbra/THIRD-PARTY.txt'));

for (const { id, subfolder } of [
  { id: 'apollo-blind', subfolder: 'web' },
  { id: 'lunar-relay', subfolder: '.' },
]) {
  const source = resolve(projects, id, subfolder);
  const output = resolve(docs, id);
  await mkdir(output, { recursive: true });
  await build({
    entryPoints: [resolve(source, 'app.mjs')],
    outfile: resolve(output, 'app.mjs'),
    bundle: true, minify: true, format: 'esm', target: 'es2022',
  });
  await copy(resolve(source, 'index.html'), resolve(output, 'index.html'));
  await copy(resolve(source, 'styles.css'), resolve(output, 'styles.css'));
  if (id === 'apollo-blind') {
    for (const file of ['cases.json', 'references.json', 'p-arrivals.json', 'moon.jpg']) {
      await copy(resolve(source, 'assets', file), resolve(output, 'assets', file));
    }
    await copy(resolve(projects, id, 'demo.mp4'), resolve(output, 'replay.mp4'));
  }
}

async function verify(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const target = resolve(dir, entry.name);
    if (entry.isDirectory()) await verify(target);
    else if (/\.map$|\.env|\.git$/.test(entry.name)) throw new Error('Unexpected build output: ' + target);
    else if (entry.name === 'index.html' && !(await readFile(target, 'utf8')).includes('<title>')) {
      throw new Error('Missing page title: ' + target);
    }
  }
}
for (const name of siteNames) await verify(resolve(docs, name));
await writeFile(resolve(docs, 'build.json'), JSON.stringify(provenance, null, 2) + '\n');
