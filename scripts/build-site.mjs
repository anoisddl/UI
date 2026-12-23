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
  '/sound-effects.css':['public/sound-effects.css','text/css'],
  '/app.js':['public/app.js','text/javascript'],
  '/chart-catalog.js':['public/chart-catalog.js','text/javascript'],
  '/model-api.js':['public/model-api.js','text/javascript'],
  '/motion-library.js':['public/motion-library.js','text/javascript'],
  '/creative-studio.js':['public/creative-studio.js','text/javascript'],
  '/library.js':['public/library.js','text/javascript'],
  '/reference-content.js':['public/reference-content.js','text/javascript'],
  '/reference-pages.js':['public/reference-pages.js','text/javascript'],
  '/style-catalog.js':['public/style-catalog.js','text/javascript'],
  '/skills/frontend-motion-ui/demo.html':['public/skills/frontend-motion-ui/demo.html','text/html'],
  '/skills/frontend-motion-ui/SKILL.md':['public/skills/frontend-motion-ui/SKILL.md','text/markdown'],
  '/design-guides.js':['public/design-guides.js','text/javascript'],
  '/skill-index.js':['public/skill-index.js','text/javascript'],
  '/iw.json':['public/iw.json','application/json'],
  '/design-skills.js':['public/design-skills.js','text/javascript'],
  '/sound-effects.js':['public/sound-effects.js','text/javascript'],
  '/assets/brand/dongdongli-mark.png':['public/assets/brand/dongdongli-mark.png','image/png'],
  '/assets/inspiration/somoday-poster.webp':['public/assets/inspiration/somoday-poster.webp','image/webp'],
  '/assets/inspiration/somoday-demo.mp4':['public/assets/inspiration/somoday-demo.mp4','video/mp4'],
  '/assets/inspiration/light-glow-01.png':['public/assets/inspiration/light-glow-01.png','image/png'],
  '/assets/inspiration/light-glow-02.png':['public/assets/inspiration/light-glow-02.png','image/png'],
  '/assets/inspiration/light-glow-03.png':['public/assets/inspiration/light-glow-03.png','image/png'],
  '/assets/inspiration/github-projects/reading-cockpit.gif':['public/assets/inspiration/github-projects/reading-cockpit.gif','image/gif'],
  '/assets/inspiration/github-projects/fluidglass-demo.gif':['public/assets/inspiration/github-projects/fluidglass-demo.gif','image/gif'],
  '/assets/inspiration/github-projects/prism-glass-demo.png':['public/assets/inspiration/github-projects/prism-glass-demo.png','image/png'],
  '/assets/inspiration/github-projects/baixiao-earth-hero.jpg':['public/assets/inspiration/github-projects/baixiao-earth-hero.jpg','image/jpeg'],
  '/assets/inspiration/licenses/LICENSE-MIT-reading-cockpit.txt':['public/assets/inspiration/licenses/LICENSE-MIT-reading-cockpit.txt','text/plain'],
  '/assets/inspiration/licenses/LICENSE-APACHE-fluidglass.txt':['public/assets/inspiration/licenses/LICENSE-APACHE-fluidglass.txt','text/plain'],
  '/assets/inspiration/licenses/LICENSE-APACHE-prism-glass.txt':['public/assets/inspiration/licenses/LICENSE-APACHE-prism-glass.txt','text/plain'],
  '/assets/inspiration/licenses/LICENSE-GPL-baixiao-earth.txt':['public/assets/inspiration/licenses/LICENSE-GPL-baixiao-earth.txt','text/plain'],
  '/assets/inspiration/licenses/LICENSE-pet-earth.txt':['public/assets/inspiration/licenses/LICENSE-pet-earth.txt','text/plain'],
  '/assets/inspiration/licenses/NOTICE-prism-glass.txt':['public/assets/inspiration/licenses/NOTICE-prism-glass.txt','text/plain']
};
const assets={};
for(const [url,[filename,mime]] of Object.entries(assetFiles)) {
  const contents=await readFile(resolve(root,filename));
  assets[url]=mime.startsWith('image/')||mime.startsWith('video/')?[mime,contents.toString('base64'),'base64']:[mime,contents.toString('utf8'),'utf8'];
}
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
