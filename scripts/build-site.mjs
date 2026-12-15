import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const assetFiles={
  '/':['public/index.html','text/html'],
  '/style.css':['public/style.css','text/css'],
  '/stringer.css':['public/stringer.css','text/css'],
  '/motion-library.css':['public/motion-library.css','text/css'],
  '/creative-studio.css':['public/creative-studio.css','text/css'],
  '/design-skills.css':['public/design-skills.css','text/css'],
  '/materials.css':['public/materials.css','text/css'],
  '/app.js':['public/app.js','text/javascript'],
  '/model-api.js':['public/model-api.js','text/javascript'],
  '/motion-library.js':['public/motion-library.js','text/javascript'],
  '/creative-studio.js':['public/creative-studio.js','text/javascript'],
  '/library.js':['public/library.js','text/javascript'],
  '/reference-content.js':['public/reference-content.js','text/javascript'],
  '/reference-pages.js':['public/reference-pages.js','text/javascript'],
  '/style-catalog.js':['public/style-catalog.js','text/javascript'],
  '/design-skills.js':['public/design-skills.js','text/javascript'],
  '/materials.js':['public/materials.js','text/javascript'],
  '/materials-config.js':['public/materials-config.js','text/javascript']
};
const assets={};
for(const [url,[filename,mime]] of Object.entries(assetFiles)) assets[url]=[mime,await readFile(resolve(root,filename),'utf8')];
const library=(await readFile(resolve(root,'public/library.js'),'utf8')).replace(/^export\s+/gm,'');
const template=await readFile(resolve(root,'worker/index.js'),'utf8');
if(!template.includes('/*__ASSETS__*/')||!template.includes('/*__LIBRARY__*/')) throw new Error('Worker build placeholders are missing.');
const output=template.replace('/*__ASSETS__*/',JSON.stringify(assets)).replace('/*__LIBRARY__*/',library);
const dist=resolve(root,'dist');
await mkdir(resolve(dist,'server'),{recursive:true});
await mkdir(resolve(dist,'.openai'),{recursive:true});
await writeFile(resolve(dist,'server/index.js'),output);
await copyFile(resolve(root,'.openai/hosting.json'),resolve(dist,'.openai/hosting.json'));
console.log('Built Sites Worker with',Object.keys(assets).length,'embedded assets.');
