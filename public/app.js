import { components, componentCss, dataVisualizationCss, compose, escapeHtml, palettes, tokens } from './library.js?v=1';
import { bindInspiration, bindStyleLibrary, bindVocabulary, inspiration, styleLibrary, vocabulary } from './reference-pages.js?v=26';
import { bindMotionGallery, motionGallery } from './motion-library.js?v=2';
import { chatEndpoint, generateHtml } from './model-api.js';
import { assetGenerator, bindAssetGenerator, bindFigmaMotion, figmaMotion } from './creative-studio.js';
import { bindDesignSkills, designSkillsPage } from './design-skills.js?v=2';
import { bindSoundEffects, soundEffectsPage } from './sound-effects.js';
import { chartCases } from './chart-catalog.js?v=2';

import { controls, controlCss, controlDocument } from './controls.js';
import { dawnItems, dawnDetail, restriction } from './dawn.js';
const catalogComponents = [...components.filter(item=>item.kind!=='数据可视化'),...controls,...chartCases,...dawnItems];
const componentCategoryNames = ['按钮与操作','开关与勾选','滑块与旋钮','输入与表单','菜单与导航','卡片与列表','加载与进度','状态与反馈','文字与数字','图表与数据'];
const componentCategoryOverrides = {
  button:'按钮与操作',input:'输入与表单',badge:'状态与反馈',switch:'开关与勾选',
  login:'输入与表单',dashboard:'卡片与列表',task:'卡片与列表',settings:'开关与勾选',
  'duration-scale':'滑块与旋钮','aspect-lock':'开关与勾选','mixed-select':'开关与勾选','inline-rename':'输入与表单',
  'dawn-workspace':'卡片与列表','dawn-home':'开关与勾选','dawn-creator':'卡片与列表',
  'dawn-health':'图表与数据','dawn-subscriptions':'图表与数据','dawn-finance':'图表与数据',
  'dawn-thirty-three':'卡片与列表','dawn-vanta':'卡片与列表'
};
function componentCategory(item) {
  if(componentCategoryNames.includes(item.label)) return item.label;
  if(item.kind==='数据可视化') return '图表与数据';
  return componentCategoryOverrides[item.id] || (item.kind==='业务实例'?'卡片与列表':'');
}

import { resources, bindResources, related } from './resources.js?v=3';
const icons = {
  resources:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  'motion-gallery':'<path d="M4 7h16M4 12h12M4 17h8"/><circle cx="19" cy="17" r="2"/>',
  skills:'<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="8" cy="5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="11" cy="19" r="2"/>',
  'sound-effects':'<path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 10v4M22 11v2"/>',
  chart:'<path d="M3 3v18h18M7 14l4-4 3 3 6-7"/><circle cx="20" cy="6" r="1.5"/>',
  colors:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/>',
  components:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  styles:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
  vocabulary:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6"/>',
  inspiration:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z"/>',
  agent:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  figma:'<rect x="8" y="2" width="8" height="7" rx="4"/><rect x="8" y="9" width="8" height="7" rx="4"/><circle cx="12" cy="19" r="3"/><circle cx="19" cy="12" r="3"/>',
  assets:'<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m4 18 5-5 3 3 3-4 5 6"/>',
  video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H4v12"/>'
};
const pages = {
  resources:['设计工程资源导航','DESIGN ENGINEERING','按用途查找设计工具、组件、灵感和教程。随机发现会从当前结果中打开一个网站。'],
  styles:['UI 风格','UI STYLE LIBRARY','301 套高颜值 App 界面 · 挑一套交给 AI 照着做'],
  vocabulary:['设计词汇','DESIGN VOCABULARY','查找常见界面设计术语，查看落地说明和可复制的 AI 提示词。'],
  inspiration:['设计灵感','DESIGN INSPIRATION','并列浏览审美灵感、设计资源与设计方法，查看参考案例、工具资源和可复制的实践提示词。'],
  skills:['设计 Skill 库','DESIGN SKILLS','按类别浏览经过实测的开源设计 Skill，查看真实样例、适用场景和安装方式。'],
  'sound-effects':['音效 Skill','SOUND EFFECTS SKILL','为固定时间轴的代码动效匹配点击、打字、选中与转场音效，试听 WAV 样例并查看视频混音流程。'],
  'motion-gallery':['交互动效','MOBILE MOTION LIBRARY','浏览 100 个原创移动端交互样例，按场景与平台筛选并即时预览。'],
  figma:['Figma 动效代码','FIGMA MOTION CODE','把时长、缓动与位移参数整理成可复制的 CSS 和 React 动效。'],
  colors:['配色方案','COLOR SYSTEM','选择主题并对照明暗模式，点击色块复制颜色值。'],
  components:['标准组件库','COMPONENT LIBRARY','浏览基础组件、业务实例和数据可视化图表。'],
  assets:['素材 HTML 生成','HTML ASSET STUDIO','用 DeepSeek 生成可编辑的图标、纹理与界面素材 HTML，并在站内预览。'],
  agent:['组件 Agent','COMPOSITION AGENT','描述页面需求，生成可交互预览，并导出代码或录制视频。'],
  upload:['设计稿转 Demo','DESIGN TO DEMO','上传高保真设计稿，生成可下载的单页 HTML 和站内短链。']
};
const $ = selector => document.querySelector(selector);
const icon = key => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key] ?? ''}</svg>`;
const navLink = (id,active) => `<a href="#${id}" class="nav-item${active===id?' active':''}" ${active===id?'aria-current="page"':''}>${icon(id)}${pages[id][0]}</a>`;
function readPreference(key) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}
function writePreference(key,value) {
  try { localStorage.setItem(key,value); }
  catch { /* Keep the interface usable when browser storage is unavailable. */ }
}
let theme = readPreference('form-theme') === 'dark' ? 'dark' : 'light';
let toastTimer;
let modelApiConfig = null;
function toast(message) {
  const notice = $('#toast');
  notice.textContent = message;
  notice.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>notice.classList.remove('visible'),2300);
}
async function copy(value) {
  try { await navigator.clipboard.writeText(value); toast('已复制'); }
  catch { toast('剪贴板不可用，请手动复制'); }
}
async function api(path,payload) {
  const response = await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? '请求失败');
  return result;
}
function setTheme() {
  document.documentElement.dataset.theme = theme;
  $('#theme').textContent = theme === 'light' ? '◐' : '◑';
  writePreference('form-theme',theme);
}
$('#theme').onclick = () => {theme = theme === 'light' ? 'dark' : 'light';setTheme();};
setTheme();
const apiDialog=$('#api-dialog');
const apiForm=$('#api-form');
const apiStatus=$('#api-status');
$('#api-settings').onclick=()=>apiDialog.showModal();
$('#api-cancel').onclick=()=>apiDialog.close();
$('#api-clear').onclick=()=>{modelApiConfig=null;apiForm.reset();$('#api-clear').hidden=true;apiStatus.hidden=false;apiStatus.textContent='已清除 API 设置。';};
apiForm.onsubmit=event=>{
  event.preventDefault();
  const fields=new FormData(apiForm);
  try {
    const endpoint=chatEndpoint(String(fields.get('endpoint')||'').trim());
    const model=String(fields.get('model')||'').trim();
    const key=String(fields.get('key')||'').trim();
    if(!model||!key)throw new Error('请填写模型名称和 API 密钥。');
    modelApiConfig={endpoint,model,key};
    apiStatus.hidden=false;apiStatus.textContent='设置已保存到当前页面内存。';
    $('#api-clear').hidden=false;
    apiDialog.close();
  } catch(error) {apiStatus.hidden=false;apiStatus.textContent=error.message;}
};
const style = document.createElement('style');
style.textContent = componentCss + dataVisualizationCss + controlCss;
document.head.append(style);

function colors() {
  return `<div class="explorer palette-explorer"><aside class="index-panel"><div class="index-heading"><span>主题目录</span><small>06 PALETTES</small></div><div class="index-list">${palettes.map((palette,index)=>`<button class="index-item palette-index${index===0?' active':''}" data-palette-pick="${palette.id}" aria-pressed="${index===0}"><span class="palette-chip-row">${palette.light.slice(1,5).map(color=>`<i style="--chip:${color}"></i>`).join('')}</span><span><strong>${palette.name}</strong><small>${palette.id.toUpperCase()}</small></span></button>`).join('')}</div></aside><section class="detail-panel" id="palette-detail"></section></div>`;
}
function bindColors() {
  let selected=palettes[0].id;
  let mode='light';
  function renderPalette() {
    const palette=palettes.find(item=>item.id===selected);
    document.querySelectorAll('[data-palette-pick]').forEach(button=>{
      const active=button.dataset.palettePick===selected;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',active);
    });
    const colors=palette[mode];
    $('#palette-detail').innerHTML=`<div class="specimen-head"><div><span class="specimen-kicker">COLOR SYSTEM / ${palette.id.toUpperCase()}</span><h2>${palette.name}</h2><p>一套适配明暗界面的完整主题色板。</p></div><div class="mode-switch" role="group" aria-label="配色模式"><button data-mode="light" class="${mode==='light'?'active':''}" aria-pressed="${mode==='light'}">浅色</button><button data-mode="dark" class="${mode==='dark'?'active':''}" aria-pressed="${mode==='dark'}">深色</button></div></div><div class="color-showcase"><div class="color-ribbon">${colors.map((color,index)=>`<button data-color="${color}" aria-label="复制 ${color}" title="${color}"><i class="swatch-color" style="--swatch:${color}"></i><span>${['SURFACE','CARD','BORDER','PRIMARY','TEXT'][index]}</span><code>${color}</code></button>`).join('')}</div><div class="color-specimen" style="--demo-bg:${colors[0]};--demo-card:${colors[1]};--demo-line:${colors[2]};--demo-accent:${colors[3]};--demo-ink:${colors[4]}"><article class="sample-card"><div class="sample-card-top"><span class="sample-mark">F</span><span>周度概览</span><span class="sample-status">● 运行中</span></div><div class="sample-card-body"><span>本周访问</span><strong>12,480</strong><div class="sample-bar"><i></i></div><small>较上周 <b>+ 18.6%</b></small></div><button class="sample-button">查看报告 <span>↗</span></button></article><div class="sample-caption">主题预览 <span>卡片 · 状态 · 操作按钮</span></div></div></div><div class="detail-foot"><span>点击任意色块复制颜色值。</span><button class="secondary" id="copy-palette">${icon('copy')} 复制 CSS 变量</button></div>`;
    $('#palette-detail').querySelectorAll('[data-color]').forEach(button=>button.onclick=()=>copy(button.dataset.color));
    $('#palette-detail').querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{mode=button.dataset.mode;renderPalette();});
    $('#copy-palette').onclick=()=>copy(`:root {\n${tokens(selected,'light')}\n}\n[data-theme="dark"] {\n${tokens(selected,'dark')}\n}`);
  }
  document.querySelectorAll('[data-palette-pick]').forEach(button=>button.onclick=()=>{selected=button.dataset.palettePick;renderPalette();});
  renderPalette();
}
function catalog() {
  const categories=componentCategoryNames.map(name=>`<button type="button" class="catalog-category" data-component-category="${name}" aria-pressed="false"><strong>${name}</strong><span><small>${catalogComponents.filter(item=>componentCategory(item)===name).length}</small><b aria-hidden="true">→</b></span></button>`).join('');
  return `<div class="dawn-links"><a href="./dawn/" target="_blank" rel="noopener">DawnUI 完整站点 ↗</a><a href="./dawn/components/" target="_blank" rel="noopener">205 个组件 ↗</a><a href="./dawn/apps/" target="_blank" rel="noopener">6 个应用 ↗</a><a href="./dawn/creative/" target="_blank" rel="noopener">2 个创意网站 ↗</a><a href="./dawn/LICENSE.md" target="_blank">${restriction}</a></div><section class="catalog-categories"><header class="catalog-category-heading"><div><span>组件集合</span><h2>找到你需要的那一个</h2></div><button type="button" class="catalog-show-all active" data-component-category="全部" aria-pressed="true">查看全部组件 →</button></header><div class="catalog-category-grid" aria-label="组件分类">${categories}<span class="catalog-category-spacer" aria-hidden="true"></span><span class="catalog-category-spacer" aria-hidden="true"></span></div></section><div class="catalog-toolbar"><div class="catalog-category-current"><span>当前分类</span><strong id="component-category-current">全部组件</strong></div><label class="catalog-search">${icon('search')}<input id="component-query" type="search" placeholder="搜索组件或场景" aria-label="搜索组件或场景"></label></div><div id="catalog-related" hidden></div><div class="component-explorer"><aside class="index-panel"><div class="index-heading"><span>组件索引</span><small id="component-count"></small></div><div class="index-list" id="component-list" tabindex="0" aria-label="组件索引，可单独滚动浏览"></div></aside><section class="detail-panel" id="component-detail"></section></div>`;
}
function bindCatalog() {
  let category='全部';
  let selected='button';
  let query='';
  function renderDetail(item) {
    if(item.src && item.id.startsWith('dawn-')) return dawnDetail(item,$('#component-detail'),copy);
    $('#component-detail').innerHTML=`<div class="specimen-head"><div><span class="specimen-kicker">${item.mount?'INTERACTIVE CONTROL':item.kind==='业务实例'?'PATTERN / BUSINESS':item.kind==='数据可视化'?'DATA VIZ / CHART':'COMPONENT / BASE'}</span><h2>${item.name}</h2>${item.sourceTitle?`<small class="chart-source-title">${escapeHtml(item.sourceTitle)}</small>`:''}<p>${item.description}</p></div><span class="state-pill">${componentCategory(item)||item.kind}</span></div><div class="component-specimen" id="component-specimen"><div class="specimen-meta"><span>交互预览</span><span>${item.kind==='数据可视化'?'CHART SPECIMEN':'LIVE SPECIMEN'}</span></div><div class="component-canvas"><div class="component-demo">${item.html}</div></div></div><div class="detail-foot"><span>由冻冻梨 UI tokens 驱动，可复制后直接整合。</span><button class="secondary" id="copy-component">${icon('copy')} 复制 HTML + CSS</button></div>`;
    const demo=$('#component-specimen');
    if(item.mount){
      item.mount(demo.querySelector('.ddl-control'));
      $('#copy-component').textContent='复制完整 HTML';
      $('#component-detail .detail-foot span').textContent='包含样式与交互脚本，可保存为 HTML 单独运行。';
    }
    if(item.id==='badge'||item.id==='dashboard'){
      const toggle=document.createElement('button');
      toggle.className='secondary';
      const metric=demo.querySelector('.ui-metric');
      const badge=demo.querySelector('.ui-badge');
      let alternate=false;
      function refresh(){
        toggle.textContent=metric?(alternate?'查看本周':'查看上周'):(alternate?'恢复进行中':'标记完成');
        badge.textContent=metric?(alternate?'↑ 6.2%':'↑ 12.8%'):(alternate?'✓ 已完成':'● 进行中');
        if(metric){metric.textContent=alternate?'22,000':'24,816';demo.querySelector('progress').value=alternate?65:73}
      }
      toggle.onclick=()=>{alternate=!alternate;refresh()};
      refresh();demo.querySelector('.component-demo').append(toggle)
    }
    demo.onsubmit = event => {
      event.preventDefault();
      const form = event.target;
      if (form.hasAttribute('data-task')) {
        const input = form.querySelector('input');
        const item = document.createElement('li');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        item.append(checkbox,' ' + input.value);
        form.parentElement.querySelector('ul').append(item);
        form.reset();
      } else {
        const output = form.querySelector('output');
        output.textContent = form.querySelector('[type=password]') ? '表单验证通过' : '设置已保存';
      }
    };
    demo.onclick = event => {if(event.target.matches('[data-action]'))event.target.textContent=event.target.textContent==='已确认'?'确认操作':'已确认';};
    demo.querySelectorAll('[data-chart-period]').forEach(button=>button.onclick=()=>{
      demo.querySelectorAll('[data-chart-period]').forEach(period=>{const active=period===button;period.classList.toggle('active',active);period.setAttribute('aria-pressed',active);});
      const label=demo.querySelector('[data-chart-range-label]');
      if(label)label.textContent=button.dataset.rangeLabel;
    });
    demo.querySelectorAll('[data-chart-series]').forEach(button=>button.onclick=()=>{
      const active=!button.classList.contains('muted');
      button.classList.toggle('muted',active);
      button.setAttribute('aria-pressed',String(!active));
      const series=demo.querySelectorAll(`[data-series="${button.dataset.chartSeries}"]`);
      series.forEach(node=>{node.style.opacity=active?'.18':'';});
    });
    $('#copy-component').onclick=()=>{
      if(item.mount) return copy(controlDocument(item));
      const generated=item.kind==='数据可视化'?null:compose(item.name);
      if (generated?.html) copy(generated.html);
      else copy(`<style>:root{${tokens('violet','light')}--form-on-primary:white}${componentCss}${dataVisualizationCss}</style>\n${item.html}`);
    };
  }
  function show(resetListScroll=false) {
    const links=$('#catalog-related');
    const group=category==='图表与数据'?'数据可视化':'';
    links.hidden=!group;
    links.innerHTML=group?'<a href="#resources?group='+encodeURIComponent(group)+'">'+group+'精选资源 ↗</a>':'';
    const matching=catalogComponents.filter(item=>(category==='全部'||componentCategory(item)===category)&&`${item.name} ${componentCategory(item)||''} ${item.description} ${item.sourceTitle||''}`.toLowerCase().includes(query));
    const componentList=$('#component-list');
    const scrollTop=resetListScroll?0:componentList.scrollTop;
    if (!matching.some(item=>item.id===selected)) selected=matching[0]?.id ?? '';
    $('#component-count').textContent=`${String(matching.length).padStart(2,'0')} ITEMS`;
    $('#component-category-current').textContent=category==='全部'?'全部组件':category;
    document.querySelectorAll('[data-component-category]').forEach(button=>{const active=button.dataset.componentCategory===category;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
    const pinnedReference=category==='图表与数据'?'<a class="index-item chart-reference-item" href="https://www.mebius.design/freebies/charts" target="_blank" rel="noopener noreferrer" aria-label="置顶外部参考：Mebius Charts，在新标签页打开"><span class="component-index-icon chart-reference-icon" aria-hidden="true">↗</span><span class="chart-reference-content"><span class="chart-reference-heading"><strong>Mebius Charts</strong><small class="chart-reference-badge">置顶外链</small></span><small class="chart-reference-summary">外部网站 · 交互图表与动效参考</small></span></a>':'';
    const componentItems=matching.map(item=>`<button class="index-item${item.id===selected?' active':''}" data-component="${item.id}" aria-pressed="${item.id===selected}"><span class="component-index-icon">${icon(item.kind==='数据可视化'?'chart':item.id==='login'||item.id==='dashboard'||item.id==='task'||item.id==='settings'?'components':'agent')}</span><span><strong>${item.name} ${item.id.startsWith('dawn-')?restriction:''}</strong><small>${componentCategory(item)||item.kind} · ${item.description}</small></span></button>`).join('');
    componentList.innerHTML=pinnedReference+(componentItems||'<p class="empty-index">没有匹配的组件。</p>');
    componentList.scrollTop=scrollTop;
    const indexPanel=$('.index-panel');
    const updateListFade=()=>indexPanel.classList.toggle('has-more',componentList.scrollHeight>componentList.clientHeight+1&&componentList.scrollTop+componentList.clientHeight<componentList.scrollHeight-1);
    componentList.onscroll=updateListFade;
    updateListFade();
    const current=catalogComponents.find(item=>item.id===selected);
    if(current) renderDetail(current);else $('#component-detail').textContent='没有匹配的组件';
    componentList.querySelectorAll('[data-component]').forEach(button=>button.onclick=()=>{selected=button.dataset.component;show();});
  }
  document.querySelectorAll('[data-component-category]').forEach(button=>button.onclick=()=>{category=button.dataset.componentCategory;show(true);});
  $('#component-query').oninput=event=>{query=event.target.value.trim().toLowerCase();show(true);};
  const requestedItem=dawnItems.find(i=>location.hash==='#components/'+i.id);
  if(requestedItem){
    selected=requestedItem.id;
    show(true);
    $('#component-list .active')?.scrollIntoView({block:'nearest'});
    $('#component-detail').scrollIntoView({block:'nearest'});
  }
  else if(location.hash==='#components/controls') {selected='duration-scale';show(true);}
  else show(true);
}

function agent() {
  return `<div class="split agent-workspace"><section class="panel panel-pad stack"><div class="panel-head"><h2>${icon('agent')}描述需求</h2></div><form id="agent-form" class="stack"><textarea id="requirements" required maxlength="3000" aria-label="页面需求" placeholder="例如：做一个紫色暗色登录页，搭配数据概览卡片。"></textarea>
  <div class="controls">${['深海蓝浅色数据概览','暗色登录表单','松林绿任务列表'].map(text=>`<button type="button" class="secondary" data-example="${text}">${text}</button>`).join('')}</div><button class="primary" id="generate">生成预览</button></form>
  <div class="panel-head"><h2>MCP 接入</h2></div><pre id="mcp-config"></pre><div class="controls"><button class="secondary" id="copy-mcp">${icon('copy')} 复制配置</button><button class="secondary" id="copy-prompt">${icon('copy')} 复制调用提示词</button></div></section>
  <section class="panel panel-pad stack agent-result"><div class="panel-head"><h2>生成结果</h2><div class="agent-code-actions"><button class="secondary" id="copy-demo" disabled>${icon('copy')} 复制 HTML</button><button class="secondary" id="download-demo" disabled>导出代码</button></div></div><p id="agent-status" role="status">生成后可操作预览，并导出 HTML 或录制为 WebM 视频。</p><iframe class="preview-frame" title="组件组合预览" sandbox="allow-scripts"></iframe><div class="agent-video-actions"><label>视频时长<select id="agent-video-duration"><option value="4">4 秒</option><option value="6" selected>6 秒</option><option value="8">8 秒</option></select></label><button class="primary" id="agent-record" disabled>${icon('video')} 录制视频</button><a class="secondary" id="agent-video-download" hidden download="form-ui-agent-preview.webm">下载 WebM</a></div><video class="agent-video-result" id="agent-video-result" controls playsinline hidden></video><small class="studio-hint">录制当前预览画面，视频在浏览器本地生成。部分跨域图片可能无法录入视频。</small></section></div>`;
}

const agentRecorderScript = String.raw`(() => {
  let busy = false;
  function snapshot() {
    const sourceRoot = document.documentElement;
    const cloneRoot = sourceRoot.cloneNode(true);
    const sources = [sourceRoot, ...sourceRoot.querySelectorAll('*')];
    const clones = [cloneRoot, ...cloneRoot.querySelectorAll('*')];
    sources.forEach((source, index) => {
      const clone = clones[index];
      const computed = getComputedStyle(source);
      clone.setAttribute('style', Array.from(computed).filter(property => !property.startsWith('animation') && !property.startsWith('transition')).map(property => property + ':' + computed.getPropertyValue(property) + ';').join(''));
      if (source instanceof HTMLInputElement) clone.setAttribute('value', source.value);
      if (source instanceof HTMLTextAreaElement) clone.textContent = source.value;
      if (source instanceof HTMLSelectElement) {
        source.querySelectorAll('option').forEach((option, optionIndex) => {
          if (option.selected) clones[index].querySelectorAll('option')[optionIndex]?.setAttribute('selected', 'selected');
        });
      }
      if (source instanceof HTMLCanvasElement) {
        try {
          const image = document.createElement('img');
          image.src = source.toDataURL();
          image.width = source.width;
          image.height = source.height;
          clone.replaceWith(image);
        } catch {}
      }
    });
    cloneRoot.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    return cloneRoot.outerHTML;
  }
  async function drawFrame(canvas) {
    const width = Math.max(1, Math.min(1920, window.innerWidth || document.documentElement.clientWidth));
    const height = Math.max(1, Math.min(1080, window.innerHeight || document.documentElement.clientHeight));
    canvas.width = width;
    canvas.height = height;
    const markup = snapshot();
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '"><foreignObject width="100%" height="100%">' + markup + '</foreignObject></svg>';
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml;charset=utf-8'}));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  window.addEventListener('message', async event => {
    if (event.data?.type !== 'form-ui-record' || busy) return;
    busy = true;
    let stream;
    let recorder;
    let raf = 0;
    let failureMessage = '';
    const chunks = [];
    const fail = message => parent.postMessage({type: 'form-ui-record-error', message}, '*');
    try {
      const canvas = document.createElement('canvas');
      await drawFrame(canvas);
      stream = canvas.captureStream(30);
      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(type => MediaRecorder.isTypeSupported(type));
      if (!mime) throw new Error('当前浏览器不支持 WebM 录制。');
      recorder = new MediaRecorder(stream, {mimeType: mime});
      recorder.ondataavailable = item => { if (item.data.size) chunks.push(item.data); };
      recorder.onerror = () => { failureMessage = '录制失败，请检查预览内容或重试。'; };
      recorder.onstop = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach(track => track.stop());
        if (failureMessage) fail(failureMessage);
        else parent.postMessage({type: 'form-ui-recorded', blob: new Blob(chunks, {type: mime})}, '*');
        busy = false;
      };
      recorder.start(200);
      const endAt = performance.now() + Math.max(2, Math.min(12, Number(event.data.duration) || 6)) * 1000;
      const render = async () => {
        if (!busy) return;
        try {
          await drawFrame(canvas);
        } catch {
          failureMessage = '预览含有无法录制的跨域素材，请移除该素材后重试。';
          recorder.stop();
          return;
        }
        if (performance.now() < endAt) raf = requestAnimationFrame(render);
        else recorder.stop();
      };
      raf = requestAnimationFrame(render);
    } catch (error) {
      stream?.getTracks().forEach(track => track.stop());
      fail(error.message || '视频录制失败。');
      busy = false;
    }
  });
})();`;

function withAgentRecorder(htmlResult) {
  const script = `<script>${agentRecorderScript}<\/script>`;
  return /<\/body\s*>/i.test(htmlResult) ? htmlResult.replace(/<\/body\s*>/i, `${script}</body>`) : htmlResult + script;
}

function bindAgent() {
  const config = JSON.stringify({mcpServers:{form:{url:location.origin+'/mcp'}}},null,2);
  $('#mcp-config').textContent = config;
  $('#copy-mcp').onclick=()=>copy(config);
  $('#copy-prompt').onclick=()=>{
    const requirements=$('#requirements').value.trim();
    if (!requirements) {toast('请先输入页面需求');$('#requirements').focus();return;}
    copy(`请调用 FORM MCP 的 compose_ui 工具，requirements 参数为 ${JSON.stringify(requirements)}。将返回的 HTML 和 CSS 组件整合到当前项目中，保留项目现有的框架和设计变量。`);
  };
  document.querySelectorAll('[data-example]').forEach(button=>button.onclick=()=>{$('#requirements').value=button.dataset.example;});
  const form=$('#agent-form');
  const frame=$('.preview-frame');
  const button=$('#generate');
  const status=$('#agent-status');
  const copyDemo=$('#copy-demo');
  const downloadDemo=$('#download-demo');
  const recordButton=$('#agent-record');
  const videoDownload=$('#agent-video-download');
  const videoResult=$('#agent-video-result');
  let generatedHtml='';
  let videoUrl='';
  frame.addEventListener('load',()=>{if(generatedHtml)recordButton.disabled=false;});
  const releaseVideo=()=>{if(videoUrl){URL.revokeObjectURL(videoUrl);videoUrl='';}};
  const downloadBlob=(blob,name)=>{const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=name;link.click();window.setTimeout(()=>URL.revokeObjectURL(url),60000);};
  const prefill=sessionStorage.getItem('form-agent-prefill');
  if(prefill){$('#requirements').value=prefill;sessionStorage.removeItem('form-agent-prefill');}
  form.onsubmit = async event => {
    event.preventDefault();
    button.disabled=true;
    copyDemo.disabled=true;
    downloadDemo.disabled=true;
    recordButton.disabled=true;
    videoDownload.hidden=true;
    videoResult.hidden=true;
    releaseVideo();
    generatedHtml='';
    frame.srcdoc='';
    status.textContent='正在组合组件…';
    try {
      let htmlResult,title;
      if(modelApiConfig){
        htmlResult=await generateHtml(modelApiConfig,'你是冻冻梨 UI Studio 的页面生成助手。以简约浅色界面为主，用少量蓝色作为辅助色。优先使用语义化 HTML 和 CSS，生成适配移动端的完整页面。', $('#requirements').value.trim());
        title='AI 预览 · '+modelApiConfig.model;
      }else{
        const result=await api('/api/compose',{requirements:$('#requirements').value});
        htmlResult=result.html;title=result.title;
      }
      if (!htmlResult) {status.textContent='没有找到匹配的组件。可以尝试描述登录、数据概览、待办任务或偏好设置。';return;}
      generatedHtml=htmlResult;
      frame.srcdoc=withAgentRecorder(htmlResult);
      status.textContent=title;
      copyDemo.disabled=false;
      downloadDemo.disabled=false;
      copyDemo.onclick=()=>copy(htmlResult);
      downloadDemo.onclick=()=>downloadBlob(new Blob([generatedHtml],{type:'text/html;charset=utf-8'}),'form-ui-agent-demo.html');
    } catch(error) {status.textContent=error.message;}
    finally {button.disabled=false;}
  };
  recordButton.onclick=()=>{
    if(!frame.contentWindow||!generatedHtml)return;
    releaseVideo();
    videoDownload.hidden=true;
    videoResult.hidden=true;
    recordButton.disabled=true;
    recordButton.textContent='正在录制…';
    status.textContent='正在录制当前预览，请稍候。';
    frame.contentWindow.postMessage({type:'form-ui-record',duration:Number($('#agent-video-duration').value)},'*');
  };
  window.addEventListener('message',event=>{
    if(event.source!==frame.contentWindow)return;
    if(event.data?.type==='form-ui-record-error'){
      recordButton.disabled=false;
      recordButton.innerHTML=`${icon('video')} 重新录制`;
      status.textContent=event.data.message;
      return;
    }
    if(event.data?.type!=='form-ui-recorded'||!(event.data.blob instanceof Blob))return;
    releaseVideo();
    videoUrl=URL.createObjectURL(event.data.blob);
    videoResult.src=videoUrl;
    videoResult.hidden=false;
    videoDownload.href=videoUrl;
    videoDownload.hidden=false;
    recordButton.disabled=false;
    recordButton.innerHTML=`${icon('video')} 重新录制`;
    status.textContent=`视频已生成 · ${(event.data.blob.size/1024/1024).toFixed(1)} MB`;
  });
}

function upload() {
  return `<div class="split"><section class="panel panel-pad stack"><div class="panel-head"><h2>${icon('upload')}上传设计稿</h2></div>
  <label class="upload" id="drop"><input id="design-file" type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp,image/gif,image/avif"><strong>点击选择或拖放文件</strong><span>SVG、PNG、JPEG、WebP、GIF、AVIF · 最大 8 MB</span></label>
  <p>生成的页面以原稿图像呈现，适合分享视觉效果。</p><p id="upload-status" role="status"></p><div id="upload-actions" class="stack"></div></section>
  <section class="panel panel-pad stack"><div class="panel-head"><h2>Demo 预览</h2><span class="upload-preview-note">完整显示</span></div><div class="upload-preview" id="upload-preview"><div class="upload-preview-placeholder" id="upload-preview-placeholder"><span>${icon('upload')}</span><strong>上传设计稿后在这里预览</strong><small>图片会按比例缩放，完整显示在预览区域内</small></div><img id="upload-preview-image" alt="上传的设计稿完整预览" hidden></div></section></div>`;
}
function bindUpload() {
  const input=$('#design-file');
  const drop=$('#drop');
  const status=$('#upload-status');
  const actions=$('#upload-actions');
  const preview=$('#upload-preview');
  const previewImage=$('#upload-preview-image');
  const placeholder=$('#upload-preview-placeholder');
  let pending=false;
  async function submit(file) {
    if (!file || pending) return;
    if (file.size > 8*1024*1024) {status.textContent='文件超过 8 MB';return;}
    pending=true;
    input.disabled=true;
    actions.replaceChildren();
    preview.classList.remove('has-image');
    previewImage.hidden=true;
    previewImage.removeAttribute('src');
    placeholder.hidden=false;
    status.textContent='正在生成 Demo…';
    try {
      const data = await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(new Error('读取文件失败'));
        reader.readAsDataURL(file);
      });
      const result=await api('/api/demos',{title:file.name,data});
      const url=new URL(result.path,location.origin);
      previewImage.src=data;
      previewImage.hidden=false;
      placeholder.hidden=true;
      preview.classList.add('has-image');
      status.textContent='已发布 · '+file.name;
      actions.innerHTML=`<a class="share" href="${result.path}" target="_blank" rel="noopener">${escapeHtml(url.href)}</a><div class="controls"><button class="secondary">复制短链</button><a class="secondary" href="${result.path}" target="_blank" rel="noopener">打开 Demo ↗</a><a class="secondary" href="${result.path}" download="demo.html">下载 HTML</a></div>`;
      actions.querySelector('button').onclick=()=>copy(url.href);
    } catch(error) {status.textContent=error.message;}
    finally {input.value='';input.disabled=false;pending=false;}
  }
  input.onchange=()=>submit(input.files[0]);
  drop.ondragover=event=>event.preventDefault();
  drop.ondrop=event=>{event.preventDefault();submit(event.dataTransfer.files[0]);};
}

const renderers={resources:[resources,bindResources],styles:[styleLibrary,bindStyleLibrary],vocabulary:[vocabulary,bindVocabulary],inspiration:[inspiration,bindInspiration],skills:[designSkillsPage,bindDesignSkills],'sound-effects':[()=>soundEffectsPage()+related('音效'),bindSoundEffects],'motion-gallery':[motionGallery,bindMotionGallery],figma:[figmaMotion,bindFigmaMotion],colors:[colors,bindColors],components:[catalog,bindCatalog],assets:[assetGenerator,()=>bindAssetGenerator(()=>modelApiConfig)],agent:[agent,bindAgent],upload:[upload,bindUpload]};
function render() {
  const requested=location.hash.slice(1).split('?')[0].split('/')[0];
  const page=Object.hasOwn(pages,requested)?requested:'styles';
  document.body.dataset.page=page;
  const [title,subtitle,description]=pages[page];
  $('#nav').innerHTML=`<span class="nav-group-title">BROWSE</span>${['styles','vocabulary','inspiration','resources','skills','sound-effects','motion-gallery','figma','colors','components'].map(id=>navLink(id,page)).join('')}<span class="nav-group-title create-group">CREATE</span>${['assets','agent','upload'].map(id=>navLink(id,page)).join('')}`;
  $('#crumb').textContent=title;
  document.title=title+' · 冻冻梨 UI 库';
  $('#main').innerHTML=`<div class="intro"><span class="eyebrow">${subtitle}</span><h1>${title}</h1><p>${description}</p></div>${renderers[page][0]()}`;
  renderers[page][1]();
}
const dialog=$('#palette');
const search=$('#navigation-search');
function navigationResults() {
  const query=search.value.trim().toLowerCase();
  $('#navigation-results').innerHTML=Object.keys(pages).filter(id=>id.includes(query)||pages[id].join(' ').toLowerCase().includes(query)).map(id=>navLink(id)).join('');
}
function openNavigation() {if(dialog.open)return;search.value='';navigationResults();dialog.showModal();search.focus();}
$('#command').onclick=openNavigation;
search.oninput=navigationResults;
search.onkeydown=event=>{if(event.key==='Enter')$('#navigation-results a')?.click();};
$('#navigation-results').onclick=event=>{if(event.target.closest('a'))dialog.close();};
window.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openNavigation();}});
window.addEventListener('hashchange',render);
render();
