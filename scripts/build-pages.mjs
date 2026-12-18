import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../public/', import.meta.url);
const output = new URL('../dist/pages/', import.meta.url);
await mkdir(output, {recursive: true});
await cp(source, output, {recursive: true});
const entry = new URL('index.html', output);
const html = await readFile(entry, 'utf8');
await writeFile(entry, html.replace('<html lang="zh-CN">', '<html lang="zh-CN" data-hosting="static">'));
await writeFile(new URL('.nojekyll', output), '');
await import('./dawn.mjs');
