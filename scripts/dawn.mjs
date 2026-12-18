import {execFileSync} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const revision='adbee9041d7f74d7f44da250656eef1cdcaa86be';
const root=new URL('../dist/pages/dawn/',import.meta.url);
const tmp=await mkdtemp(join(tmpdir(),'dawn-'));
const git=(...args)=>execFileSync('git',args,{cwd:tmp});
try {
  git('init','-q');
  git('fetch','--depth=1','https://github.com/csuyincs-creator/dawnui.git',revision);
  git('checkout','--detach',revision);
  await mkdir(root,{recursive:true});
  for(const name of ['index.html','LICENSE.md','README.md','apps','author','components','creative','docs','lib','site','web','works']){
    await cp(join(tmp,name),new URL(name,root),{recursive:true});
  }
} finally {await rm(tmp,{recursive:true,force:true})}

async function patch(file,change){
  const url=new URL(file,root);
  await writeFile(url,change(await readFile(url,'utf8')));
}
const notice=await readFile(new URL('LICENSE.md',root),'utf8');
await patch('site/gallery.js',s=>s.replace('zCode.textContent = text;',
  'zCode.textContent = text + '+JSON.stringify('\n<!-- DawnUI · 仅限非商业使用\n'+notice.replaceAll('--','—')+'\n-->')+';')
  .replace('return { SITE, sets,','return { build, onScreen, SITE, sets,'));
for(const page of ['','apps/','author/','components/','creative/','web/','works/']){
  const up=page?'../':'./';
  await patch(page+'index.html',s=>s.replaceAll('href="/','href="'+up)
    .replace(/<body[^>]*>/,tag=>tag+'<div class="dawn-license" style="padding:8px;text-align:center;font:12px system-ui;background:#fff3d5;color:#644000">DawnUI · 清晨方白晓 · <a style="color:inherit" href="'+up+'LICENSE.md" target="_blank">仅限非商业使用</a></div>'));
}
await patch('site/library.js',s=>s.replaceAll("'/creative/","'./creative/").replaceAll("'/apps/","'./apps/"));
await patch('site/nav.js',s=>s
  .replace('  const SITE = {','  const DAWN_ROOT = new URL(\'../\', document.currentScript.src).href;\n  const SITE = {')
  .replace("entry.insertAdjacentHTML('afterend', '<a href=\"/#use\" data-zh=\"使用\" data-en=\"Use it\">Use it</a>');", "entry.insertAdjacentHTML('afterend', `<a href=\"${DAWN_ROOT}#use\" data-zh=\"使用\" data-en=\"Use it\">Use it</a>`);")
  .replaceAll('href="/components/"','href="${DAWN_ROOT}components/"')
  .replaceAll('href="/apps/"','href="${DAWN_ROOT}apps/"')
  .replaceAll('href="/creative/"','href="${DAWN_ROOT}creative/"')
  .replaceAll('href="/#use"','href="${DAWN_ROOT}#use"')
  .replaceAll('href="/works/"','href="${DAWN_ROOT}works/"')
  .replaceAll('href="/author/"','href="${DAWN_ROOT}author/"'));
const original=await readFile(new URL('components/index.html',root),'utf8');
const preview=original.split('<script src="../site/components.js')[0]+`
<style>
body > :not(#zoom,.dawn-stage,script,style){display:none!important}
body{margin:0;background:#101011}
.dawn-stage{display:grid;place-items:center;min-height:100dvh}
.dawn-stage .hp-item{width:min(92vw,360px)}
.dawn-stage .hp-wide-item{width:96vw}
.dawn-stage .hp-item-txt,.dawn-stage .hp-tile-open,.dawn-stage .hp-tile-no{display:none}
</style>
<div class="dawn-stage"></div>
<script>
const selectedEntry=Gallery.entries.find(e=>'dawn-'+e.sid+'-'+e.i===location.search.slice(1));
const holder=document.querySelector('.dawn-stage');
if(selectedEntry){
  const entry=selectedEntry;
  holder.append(Gallery.makeItem(entry,{onOpen:()=>{}}));
  Gallery.fitGrid(holder);
  Gallery.build(entry);
  Gallery.onScreen.add(entry);
  applyLang('zh');
  window.exportDawn=()=>Gallery.fullSnippet(entry);
}
</script></body></html>`;
await writeFile(new URL('components/demo.html',root),preview);
