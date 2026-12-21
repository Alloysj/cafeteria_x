import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const assets = resolve('dist/assets');
const scripts = (await readdir(assets)).filter((name) => name.endsWith('.js'));
if (!scripts.length)
  throw new Error('Build the frontend before checking preview exclusion.');
const markers = [
  '/preview/customer',
  '/preview/admin',
  'CX-P101',
  'sample-cashier',
  'alex@example.test',
  'PreviewApp',
];
for (const name of scripts) {
  const source = await readFile(resolve(assets, name), 'utf8');
  for (const marker of markers)
    if (source.includes(marker))
      throw new Error(`Preview marker "${marker}" leaked into ${name}`);
}
console.log(
  'Production assets contain no preview route, module, or fixture markers.',
);
