import {catalog,pages} from './dawn-data.js';

const kinds={buttons:'基础组件',toggles:'基础组件',inputs:'基础组件',status:'基础组件',text:'基础组件',charts:'数据可视化'};
const scenes={buttons:'touch',toggles:'touch',sliders:'gestures',inputs:'forms',menus:'navigation',lists:'lists',loaders:'loading',status:'notices',text:'transitions',charts:'lists'};
export const dawnItems=[
  ...catalog.map(c=>({...c,kind:kinds[c.type]||'交互控件',scene:scenes[c.type],
    src:'components/demo.html?'+c.id,sourceTitle:['DawnUI',c.en,c.set,c.label,c.how?'可上手':'自动播放'].join(' · ')})),
  ...pages.map(p=>({id:'dawn-'+p.key,name:p.zh,kind:'业务实例',page:true,src:'web/'+p.src,
    description:p.detailZh||'应用界面 · 使用演示数据',sourceTitle:'DawnUI · '+p.en}))
];
export const restriction='<span class="nc-tag">仅限非商业</span>';
export function dawnDetail(item,root,copy){
  root.innerHTML=`<div class="specimen-head"><div><span class="specimen-kicker">${item.sourceTitle}</span>
    <h2>${item.name} ${restriction}</h2><p>${item.description} ${item.how||''}</p></div></div>
    <iframe class="dawn-frame" title="${item.name}" src="./dawn/${item.src}" allowfullscreen></iframe>
    <div class="detail-foot"><a href="./dawn/LICENSE.md" target="_blank">DawnUI · 清晨方白晓 · 非商业许可 ↗</a>
    <div class="controls"><a class="secondary" href="./dawn/${item.src}" target="_blank" rel="noopener">独立预览 ↗</a>
    ${item.page?'':'<button class="secondary" disabled>准备代码…</button>'}</div></div>`;
  const frame=root.querySelector('iframe'),button=root.querySelector('button');
  if(!button)return;
  frame.onload=async()=>{
    try{
      const [code,license]=await Promise.all([frame.contentWindow.exportDawn(),fetch('./dawn/LICENSE.md').then(r=>{
        if(!r.ok)throw Error();return r.text();
      })]);
      button.disabled=false;
      button.textContent='复制完整 HTML';
      button.onclick=()=>copy(code+'\n<!-- DawnUI · 仅限非商业使用\n'+license.replaceAll('--','—')+'\n-->');
    }catch{button.textContent='代码未加载，请重新选择'}
  };
}

export function creativeGallery(){
  return `<section class="aesthetic-gallery-group"><header class="aesthetic-gallery-group-head"><h3>创意网站</h3><span>02</span></header><div class="res-grid">${pages.filter(p=>p.kind==='creative').map(p=>`<a class="res-card" href="#components/dawn-${p.key}"><img style="width:100%;border-radius:10px" loading="lazy" src="./dawn/web/${p.cover}" alt="${p.zh}"><strong>${p.zh} ${restriction}</strong><p>DawnUI · ${p.detailZh} ↗</p></a>`).join('')}</div></section>`;
}

export function motionLinks(category,query){
  return dawnItems.filter(i=>!i.page&&(category==='all'||i.scene===category)
    && (i.name+i.description+i.sourceTitle).toLowerCase().includes(query))
    .map(i=>`<a class="res-card" href="#components/${i.id}"><small>DawnUI · ${i.label} ${restriction}</small><strong>${i.name} ↗</strong><p>${i.description}</p></a>`);
}
