import { components, componentCss, compose, curves, escapeHtml, palettes, renderUpload, tokens } from './library.js';
import { bindInspiration, bindStyleLibrary, bindVocabulary, inspiration, styleLibrary, vocabulary } from './reference-pages.js';

import { chatEndpoint, generateHtml } from './model-api.js';

const staticSite = document.documentElement.dataset.hosting === 'static';

const icons = {
  motion:'<path d="M3 17c5 0 3-10 9-10s4 10 9 10"/>',
  colors:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/>',
  components:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  styles:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
  vocabulary:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6"/>',
  inspiration:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z"/>',
  agent:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  play:'<path d="m8 5 12 7-12 7z"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H4v12"/>'
};
const pages = {
  styles:['UI 风格','UI STYLE LIBRARY','301 套高颜值 App 界面 · 挑一套交给 AI 照着做'],
  vocabulary:['设计词汇','DESIGN VOCABULARY','查找常见界面设计术语，查看落地说明和可复制的 AI 提示词。'],
  inspiration:['设计灵感','DESIGN INSPIRATION','从真实内容、设计令牌、响应式变体和人机协作中整理可落地的方法，每条都能预览并交给 Agent。'],
  motion:['动效实验室','MOTION LAB','配置缓动曲线，实时检验界面过渡的节奏。'],
  colors:['配色方案','COLOR SYSTEM','选择主题并对照明暗模式，点击色块复制颜色值。'],
  components:['标准组件库','COMPONENT LIBRARY','浏览基础组件和由它们组合而成的业务实例。'],
  agent:['组件 Agent','COMPOSITION AGENT','描述你的页面需求，从组件库生成可交互的预览。'],
  upload:['设计稿转 Demo','DESIGN TO DEMO',staticSite ? '选择设计稿，在浏览器中生成可下载的单页 HTML。' : '上传高保真设计稿，生成可下载的单页 HTML 和站内短链。']
};
const $ = selector => document.querySelector(selector);
const icon = key => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key] ?? ''}</svg>`;
const navLink = (id,active) => `<a href="#${id}" class="nav-item${active===id?' active':''}" ${active===id?'aria-current="page"':''}>${icon(id)}${pages[id][0]}</a>`;
if (staticSite) $('#connection').textContent = 'GitHub Pages';
let theme = localStorage.getItem('form-theme') === 'dark' ? 'dark' : 'light';
let toastTimer;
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
const apiSettings = $('#api-settings');
const apiDialog = $('#api-dialog');
const apiForm = $('#api-form');
const apiStatus = $('#api-status');
const apiClear = $('#api-clear');
let apiConfig;

function openApiSettings() {
  apiForm.elements.endpoint.value = apiConfig?.endpoint ?? '';
  apiForm.elements.model.value = apiConfig?.model ?? '';
  apiForm.elements.key.value = '';
  apiForm.elements.key.required = !apiConfig;
  apiForm.elements.key.placeholder = apiConfig ? '留空保留当前密钥' : '';
  apiClear.hidden = !apiConfig;
  apiStatus.hidden = true;
  apiDialog.showModal();
}

apiSettings.onclick = openApiSettings;
$('#api-cancel').onclick = () => apiDialog.close();
apiDialog.onclose = () => apiForm.reset();
apiForm.onsubmit = event => {
  event.preventDefault();
  try {
    const endpoint = chatEndpoint(apiForm.elements.endpoint.value.trim());
    const model = apiForm.elements.model.value.trim();
    const key = apiForm.elements.key.value.trim() || apiConfig?.key;
    if (!model || !key) throw new Error('请输入模型和 API 密钥。');
    apiConfig = {endpoint, model, key};
    apiSettings.textContent = 'API 已配置';
    apiDialog.close();
    toast('API 设置已保存');
  } catch (error) {
    apiStatus.textContent = error instanceof TypeError ? '请输入有效的 HTTPS API 地址。' : error.message;
    apiStatus.hidden = false;
  }
};
apiClear.onclick = () => {
  apiConfig = undefined;
  apiSettings.textContent = 'API 设置';
  apiDialog.close();
  toast('API 设置已清除');
};

function setTheme() {
  document.documentElement.dataset.theme = theme;
  $('#theme').textContent = theme === 'light' ? '◐' : '◑';
  localStorage.setItem('form-theme',theme);
}
$('#theme').onclick = () => {theme = theme === 'light' ? 'dark' : 'light';setTheme();};
setTheme();
const style = document.createElement('style');
style.textContent = componentCss;
document.head.append(style);

let values = [...curves[0].values];
let duration = 480;
let animationType = 'slide';
const curveString = () => `cubic-bezier(${values.join(', ')})`;
const mini = ([x1,y1,x2,y2]) => `<svg viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M 2 30 C ${2+x1*96} ${30-y1*24}, ${2+x2*96} ${30-y2*24}, 98 6"/></svg>`;

function motion() {
  return `<div class="explorer motion-explorer">
    <aside class="index-panel">
      <div class="index-heading"><span>缓动曲线</span><small>04 PRESETS</small></div>
      <div class="index-list">${curves.map((item,index)=>`<button class="index-item${index===0?' active':''}" data-preset="${index}" aria-pressed="${index===0}"><span class="index-item-icon">${mini(item.values)}</span><span><strong>${item.name}</strong><small>${item.use}</small></span></button>`).join('')}</div>
      <div class="index-note"><span class="note-mark">i</span><span>拖动图表控制点，或直接编辑坐标。</span></div>
    </aside>
    <section class="detail-panel motion-detail">
      <div class="specimen-head"><div><span class="specimen-kicker">MOTION / CUBIC BEZIER</span><h2 id="curve-name">标准缓动</h2><p id="curve-use">${curves[0].use}</p></div><span class="state-pill"><i></i> 实时预览</span></div>
      <div class="motion-workspace">
        <section class="panel subpanel"><div class="panel-head"><h3>曲线编辑器</h3><small>DRAG TO ADJUST</small></div><div class="graph"><svg id="curve-graph" viewBox="0 0 440 246" aria-label="三次贝塞尔曲线。可拖动控制点，也可编辑下方数值"></svg></div><div class="form-row">${values.map((value,index)=>`<label class="value-field"><span>${['X1','Y1','X2','Y2'][index]}</span><input type="number" step=".01" ${index%2?'':'min="0" max="1"'} value="${value}" aria-label="${['X1','Y1','X2','Y2'][index]}"></label>`).join('')}</div></section>
        <section class="panel subpanel"><div class="panel-head"><h3>预览舞台</h3><select id="animation-type" aria-label="预览类型"><option value="slide">滑动过渡</option><option value="scale">缩放入场</option><option value="fade">淡入淡出</option></select></div><div class="stage" id="motion-stage"><div class="demo-object" aria-hidden="true">✦</div><span class="stage-caption" id="curve-caption"></span></div><div class="preview-actions"><button class="primary" id="play">${icon('play')} 播放动效</button><label for="duration">时长</label><input id="duration" type="number" min="50" max="5000" step="10" value="${duration}"><span class="mono">ms</span></div></section>
      </div>
      <div class="detail-foot"><span>适用于界面状态变化、内容入场与操作反馈。</span><button class="secondary" id="copy-curve">${icon('copy')} 复制 CSS 曲线</button></div>
    </section>
  </div>`;
}
function bindMotion() {
  const graph = $('#curve-graph');
  const fields = [...document.querySelectorAll('.form-row input')];
  const X = x => 39 + x*365;
  const Y = y => 204 - y*147;
  let dragging = null;
  function draw() {
    const [x1,y1,x2,y2] = values;
    graph.innerHTML = `<path d="${Array.from({length:11},(_,i)=>`M${X(i/10)} 34V204 M39 ${Y(i/10)}H404`).join(' ')}" stroke="var(--grid)" fill="none"/>
      <path d="M39 34V204H404" fill="none" stroke="var(--muted)" opacity=".55"/>
      <text x="27" y="208">0</text><text x="27" y="60">1</text><text x="400" y="220">1</text>
      <text x="195" y="233">TIME</text><text x="15" y="141" transform="rotate(-90 15 141)">PROGRESS</text>
      <path d="M39 204L${X(x1)} ${Y(y1)} M404 57L${X(x2)} ${Y(y2)}" stroke="var(--accent)" stroke-dasharray="4 4" opacity=".55" fill="none"/>
      <path d="M39 204 C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} 404 57" stroke="var(--accent)" stroke-width="3" fill="none"/>
      <circle cx="39" cy="204" r="3" fill="var(--accent)"/><circle cx="404" cy="57" r="3" fill="var(--accent)"/>
      ${[0,2].map((index)=>`<circle data-point="${index}" cx="${X(values[index])}" cy="${Y(values[index+1])}" r="7" fill="var(--well)" stroke="var(--accent)" stroke-width="2"/>`).join('')}`;
    $('#curve-caption').textContent = curveString();
    document.querySelectorAll('[data-preset]').forEach(button => {
      const selected = curves[button.dataset.preset].values.every((value,index)=>value === values[index]);
      button.classList.toggle('selected',selected);
      button.classList.toggle('active',selected);
      button.setAttribute('aria-pressed',selected);
    });
    const index=curves.findIndex(item=>item.values.every((value,i)=>value===values[i]));
    $('#curve-name').textContent=index<0?'自定义曲线':curves[index].name;
    $('#curve-use').textContent=index<0?'自定义缓动，可用于任意界面过渡。':curves[index].use;
  }
  function sync() {fields.forEach((field,index)=>field.value=values[index]);draw();}
  graph.onpointerdown = event => {
    if (event.target.dataset.point === undefined) return;
    dragging = Number(event.target.dataset.point);
    graph.setPointerCapture(event.pointerId);
  };
  graph.onpointermove = event => {
    if (dragging === null) return;
    const point = new DOMPoint(event.clientX,event.clientY).matrixTransform(graph.getScreenCTM().inverse());
    values[dragging] = Math.round(Math.min(1,Math.max(0,(point.x-39)/365))*100)/100;
    values[dragging+1] = Math.round(Math.min(1.7,Math.max(-.2,(204-point.y)/147))*100)/100;
    sync();
  };
  graph.onlostpointercapture = () => {dragging=null;};
  fields.forEach((field,index) => field.onchange = () => {
    if (Number.isFinite(field.valueAsNumber)) values[index] = index%2 ? field.valueAsNumber : Math.min(1,Math.max(0,field.valueAsNumber));
    sync();
  });
  document.querySelectorAll('[data-preset]').forEach(button => button.onclick = () => {values=[...curves[button.dataset.preset].values];sync();play();});
  $('#copy-curve').onclick = () => copy(curveString());
  $('#animation-type').value = animationType;
  $('#animation-type').onchange = event => {animationType=event.target.value;play();};
  $('#duration').onchange = event => {
    duration = Math.min(5000,Math.max(50,event.target.valueAsNumber||480));
    event.target.value = duration;
  };
  function play() {
    const node = $('.demo-object');
    node.getAnimations().forEach(animation=>animation.cancel());
    const distance = Math.min(125,$('#motion-stage').clientWidth*.29);
    const frames = {
      slide:[{transform:`translateX(-${distance}px)`},{transform:`translateX(${distance}px)`}],
      scale:[{transform:'scale(.45)',opacity:.35},{transform:'scale(1)',opacity:1}],
      fade:[{opacity:0},{opacity:1}]
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.animate(reduced ? frames.fade : frames[animationType],{duration:reduced?100:duration,easing:curveString(),fill:'both'});
  }
  $('#play').onclick = play;
  draw();
}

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
  return `<div class="catalog-toolbar"><div class="filter-track" id="filters">${['全部','基础组件','业务实例'].map(name=>`<button type="button" class="filter-chip${name==='全部'?' active':''}" data-filter="${name}" aria-pressed="${name==='全部'}">${name}</button>`).join('')}</div><label class="catalog-search">${icon('search')}<input id="component-query" type="search" placeholder="搜索组件或场景" aria-label="搜索组件或场景"></label></div><div class="component-explorer"><aside class="index-panel"><div class="index-heading"><span>组件索引</span><small id="component-count"></small></div><div class="index-list" id="component-list"></div></aside><section class="detail-panel" id="component-detail"></section></div>`;
}
function bindCatalog() {
  let filter='全部';
  let selected='button';
  let query='';
  function renderDetail(item) {
    $('#component-detail').innerHTML=`<div class="specimen-head"><div><span class="specimen-kicker">${item.kind==='业务实例'?'PATTERN / BUSINESS':'COMPONENT / BASE'}</span><h2>${item.name}</h2><p>${item.description}</p></div><span class="state-pill">${item.kind}</span></div><div class="component-specimen" id="component-specimen"><div class="specimen-meta"><span>交互预览</span><span>LIVE SPECIMEN</span></div><div class="component-canvas"><div class="component-demo">${item.html}</div></div></div><div class="detail-foot"><span>由 FORM UI tokens 驱动，可复制后直接整合。</span><button class="secondary" id="copy-component">${icon('copy')} 复制 HTML + CSS</button></div>`;
    const demo=$('#component-specimen');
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
    $('#copy-component').onclick=()=>{
      const generated=compose(item.name);
      if (generated.html) copy(generated.html);
      else copy(`<style>:root{${tokens('violet','light')}--form-on-primary:white}${componentCss}</style>\n${item.html}`);
    };
  }
  function show() {
    const matching=components.filter(item=>(filter==='全部'||item.kind===filter)&&`${item.name} ${item.description}`.toLowerCase().includes(query));
    if (!matching.some(item=>item.id===selected)) selected=matching[0]?.id ?? '';
    $('#component-count').textContent=`${String(matching.length).padStart(2,'0')} ITEMS`;
    $('#component-list').innerHTML=matching.map(item=>`<button class="index-item${item.id===selected?' active':''}" data-component="${item.id}" aria-pressed="${item.id===selected}"><span class="component-index-icon">${icon(item.id==='login'||item.id==='dashboard'||item.id==='task'||item.id==='settings'?'components':'agent')}</span><span><strong>${item.name}</strong><small>${item.kind} · ${item.description}</small></span></button>`).join('')||'<p class="empty-index">没有匹配的组件。</p>';
    const current=components.find(item=>item.id===selected);
    if(current) renderDetail(current);else $('#component-detail').textContent='没有匹配的组件';
    $('#component-list').querySelectorAll('[data-component]').forEach(button=>button.onclick=()=>{selected=button.dataset.component;show();});
  }
  document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{filter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(chip=>{const active=chip===button;chip.classList.toggle('active',active);chip.setAttribute('aria-pressed',active);});show();});
  $('#component-query').oninput=event=>{query=event.target.value.trim().toLowerCase();show();};
  show();
}

function agent() {
  return `<div class="split"><section class="panel panel-pad stack"><div class="panel-head"><h2>${icon('agent')}描述需求</h2></div><form id="agent-form" class="stack"><textarea id="requirements" required maxlength="3000" aria-label="页面需求" placeholder="例如：做一个紫色暗色登录页，搭配数据概览卡片。"></textarea>
  <div class="controls">${['深海蓝浅色数据概览','暗色登录表单','松林绿任务列表'].map(text=>`<button type="button" class="secondary" data-example="${text}">${text}</button>`).join('')}</div><div class="controls"><button class="primary" id="generate">从组件库生成</button><button class="secondary" id="generate-api">用 API 生成</button></div></form>
  ${staticSite ? '<p>组件在浏览器中生成。MCP 接入需要运行项目的 Node.js 服务。</p>' : `<div class="panel-head"><h2>MCP 接入</h2></div><pre id="mcp-config"></pre><div class="controls"><button class="secondary" id="copy-mcp">${icon('copy')} 复制配置</button><button class="secondary" id="copy-prompt">${icon('copy')} 复制调用提示词</button></div>`}</section>
  <section class="panel panel-pad stack"><div class="panel-head"><h2>组合预览</h2><button class="secondary" id="copy-demo" disabled>复制 HTML</button></div><p id="agent-status" role="status">生成后可在这里操作表单和组件。</p><iframe class="preview-frame" title="组件组合预览" sandbox="allow-scripts"></iframe></section></div>`;
}
function bindAgent() {
  if (!staticSite) {
    const config = JSON.stringify({mcpServers:{form:{url:location.origin+'/mcp'}}},null,2);
    $('#mcp-config').textContent = config;
    $('#copy-mcp').onclick=()=>copy(config);
    $('#copy-prompt').onclick=()=>{
      const requirements=$('#requirements').value.trim();
      if (!requirements) {toast('请先输入页面需求');$('#requirements').focus();return;}
      copy(`请调用 FORM MCP 的 compose_ui 工具，requirements 参数为 ${JSON.stringify(requirements)}。将返回的 HTML 和 CSS 组件整合到当前项目中，保留项目现有的框架和设计变量。`);
    };
  }
  document.querySelectorAll('[data-example]').forEach(button=>button.onclick=()=>{$('#requirements').value=button.dataset.example;});
  const form=$('#agent-form');
  const frame=$('.preview-frame');
  const button=$('#generate');
  const apiButton=$('#generate-api');
  const status=$('#agent-status');
  const copyDemo=$('#copy-demo');
  const prefill=sessionStorage.getItem('form-agent-prefill');
  if(prefill){$('#requirements').value=prefill;sessionStorage.removeItem('form-agent-prefill');}
  form.onsubmit = async event => {
    event.preventDefault();
    const useApi = event.submitter === apiButton;
    if (useApi && !apiConfig) {openApiSettings();return;}
    button.disabled=true;
    apiButton.disabled=true;
    copyDemo.disabled=true;
    frame.srcdoc='';
    status.textContent=useApi ? '正在调用 API…' : '正在组合组件…';
    try {
      const requirements = $('#requirements').value;
      const result = useApi
        ? {html: await generateHtml(apiConfig, '根据用户需求生成界面原型，优先使用易识别的标准组件。', requirements), title: 'API 已生成预览'}
        : staticSite ? compose(requirements) : await api('/api/compose',{requirements});
      if (!result.html) {status.textContent='没有找到匹配的组件。可以尝试描述登录、数据概览、待办任务或偏好设置。';return;}
      frame.setAttribute('sandbox', useApi ? '' : 'allow-scripts');
      frame.srcdoc=result.html;
      status.textContent=result.title;
      copyDemo.disabled=false;
      copyDemo.onclick=()=>copy(result.html);
    } catch(error) {status.textContent=error.message;}
    finally {button.disabled=false;apiButton.disabled=false;}
  };
}

function upload() {
  return `<div class="split"><section class="panel panel-pad stack"><div class="panel-head"><h2>${icon('upload')}上传设计稿</h2></div>
  <label class="upload" id="drop"><input id="design-file" type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp,image/gif,image/avif"><strong>点击选择或拖放文件</strong><span>SVG、PNG、JPEG、WebP、GIF、AVIF · 最大 8 MB</span></label>
  <p>选择生成方式。使用 API 会将 PNG、JPEG 或 WebP 原图发送给配置的服务商。</p><p id="design-name"></p><div class="controls"><button type="button" class="primary" id="design-local" disabled>生成原图预览</button><button type="button" class="secondary" id="design-api" disabled>用 API 重建设计稿</button></div><p id="upload-status" role="status"></p><div id="upload-actions" class="stack"></div></section>
  <section class="panel panel-pad stack"><div class="panel-head"><h2>Demo 预览</h2></div><iframe class="preview-frame" title="设计稿预览" sandbox></iframe></section></div>`;
}
function bindUpload() {
  const input=$('#design-file');
  const drop=$('#drop');
  const status=$('#upload-status');
  const actions=$('#upload-actions');
  const frame=$('.preview-frame');
  const localButton = $('#design-local');
  const apiButton = $('#design-api');
  let file;
  let downloadUrl;
  window.addEventListener('hashchange', () => {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  }, { once: true });

  function setFile(selected) {
    file = selected;
    $('#design-name').textContent = file?.name ?? '';
    status.textContent = '';
    localButton.disabled = apiButton.disabled = !file;
  }

  async function submit(useApi) {
    if (!file || input.disabled) return;
    if (file.size > 8*1024*1024) {status.textContent='文件超过 8 MB';return;}
    if (useApi && !['image/png','image/jpeg','image/webp'].includes(file.type)) {
      status.textContent = 'API 重建支持 PNG、JPEG 或 WebP。';
      return;
    }
    const config = apiConfig;
    if (useApi && !config) {openApiSettings();return;}
    input.disabled = localButton.disabled = apiButton.disabled = true;
    actions.replaceChildren();
    frame.removeAttribute('src');
    frame.removeAttribute('srcdoc');
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = undefined;
    status.textContent=useApi ? '正在调用视觉模型…' : '正在生成 Demo…';
    try {
      const data = await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(new Error('读取文件失败'));
        reader.readAsDataURL(file);
      });
      if (useApi || staticSite) {
        const image = /^data:(image\/(?:svg\+xml|png|jpeg|webp|gif|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
        if (!image) throw new Error('请选择支持的图像文件');
        const html = useApi
          ? await generateHtml(config, '根据设计稿重建页面，把图中的文字和可见组件实现为 HTML 与 CSS。', [
            {type: 'text', text: '请将这张设计稿重建为可下载的 HTML Demo。'},
            {type: 'image_url', image_url: {url: data}},
          ])
          : renderUpload(file.name, image[1], image[2]);
        if (!frame.isConnected) return;
        frame.srcdoc = html;
        downloadUrl = URL.createObjectURL(new Blob([html], {type:'text/html'}));
        actions.innerHTML = `<a class="secondary" href="${downloadUrl}" download="demo.html">下载 HTML</a>`;
        status.textContent = (useApi ? 'API 已生成 · ' : '已生成 · ') + file.name;
        return;
      }
      const result=await api('/api/demos',{title:file.name,data});
      const url=new URL(result.path,location.origin);
      frame.src=result.path;
      status.textContent='已发布 · '+file.name;
      actions.innerHTML=`<a class="share" href="${result.path}" target="_blank" rel="noopener">${escapeHtml(url.href)}</a><div class="controls"><button class="secondary">复制短链</button><a class="secondary" href="${result.path}" download="demo.html">下载 HTML</a></div>`;
      actions.querySelector('button').onclick=()=>copy(url.href);
    } catch(error) {status.textContent=error.message;}
    finally {input.disabled = localButton.disabled = apiButton.disabled = false;}
  }
  localButton.onclick = () => submit(false);
  apiButton.onclick = () => submit(true);
  input.onchange = () => setFile(input.files[0]);
  drop.ondragover=event=>event.preventDefault();
  drop.ondrop=event=>{event.preventDefault();if (!input.disabled) setFile(event.dataTransfer.files[0]);};
}

const renderers={styles:[styleLibrary,bindStyleLibrary],vocabulary:[vocabulary,bindVocabulary],inspiration:[inspiration,bindInspiration],motion:[motion,bindMotion],colors:[colors,bindColors],components:[catalog,bindCatalog],agent:[agent,bindAgent],upload:[upload,bindUpload]};
function render() {
  const requested=location.hash.slice(1).split('?')[0];
  const page=Object.hasOwn(pages,requested)?requested:'motion';
  document.body.dataset.page=page;
  const [title,subtitle,description]=pages[page];
  $('#nav').innerHTML=`<span class="nav-group-title">BROWSE</span>${['styles','vocabulary','inspiration','motion','colors','components'].map(id=>navLink(id,page)).join('')}<span class="nav-group-title create-group">CREATE</span>${['agent','upload'].map(id=>navLink(id,page)).join('')}`;
  $('#crumb').textContent=title;
  document.title=title+' · FORM UI Studio';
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
