import { components, componentCss, compose, curves, escapeHtml, palettes, tokens } from './library.js';

const icons = {
  motion:'<path d="M3 17c5 0 3-10 9-10s4 10 9 10"/>',
  colors:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/>',
  components:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  agent:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  play:'<path d="m8 5 12 7-12 7z"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H4v12"/>'
};
const pages = {
  motion:['动效实验室','MOTION LAB','配置缓动曲线，实时检验界面过渡的节奏。'],
  colors:['配色方案','COLOR SYSTEM','选择主题并对照明暗模式，点击色块复制颜色值。'],
  components:['标准组件库','COMPONENT LIBRARY','浏览基础组件和由它们组合而成的业务实例。'],
  agent:['组件 Agent','COMPOSITION AGENT','描述你的页面需求，从组件库生成可交互的预览。'],
  upload:['设计稿转 Demo','DESIGN TO DEMO','上传高保真设计稿，生成可下载的单页 HTML 和站内短链。']
};
const $ = selector => document.querySelector(selector);
const icon = key => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key] ?? ''}</svg>`;
const navLink = (id,active) => `<a href="#${id}" class="nav-item${active===id?' active':''}" ${active===id?'aria-current="page"':''}>${icon(id)}${pages[id][0]}</a>`;
let theme = localStorage.getItem('form-theme') === 'light' ? 'light' : 'dark';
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
function setTheme() {
  document.documentElement.dataset.theme = theme;
  $('#theme').textContent = theme === 'light' ? '☾' : '☼';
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
  return `<div class="lab">
    <section class="panel panel-pad">
      <div class="panel-head"><h2>${icon('motion')}缓动曲线</h2><small>CUBIC BÉZIER</small></div>
      <div class="graph"><svg id="curve-graph" viewBox="0 0 440 246" aria-label="三次贝塞尔曲线。可拖动控制点，也可编辑下方数值"></svg></div>
      <div class="form-row">${values.map((value,index)=>`<input type="number" step=".01" ${index%2?'':'min="0" max="1"'} value="${value}" aria-label="${['X1','Y1','X2','Y2'][index]}">`).join('')}<button class="secondary" id="copy-curve" aria-label="复制缓动曲线">${icon('copy')} 复制</button></div>
    </section>
    <section class="panel panel-pad">
      <div class="panel-head"><h2>${icon('play')}实时预览</h2><select id="animation-type" aria-label="预览类型"><option value="slide">滑动过渡</option><option value="scale">缩放入场</option><option value="fade">淡入淡出</option></select></div>
      <div class="stage" id="motion-stage"><div class="demo-object" aria-hidden="true">✦</div><span class="stage-caption" id="curve-caption"></span></div>
      <div class="preview-actions"><button class="primary" id="play">${icon('play')} 播放动效</button><label for="duration">时长</label><input id="duration" type="number" min="50" max="5000" step="10" value="${duration}"><span class="mono">ms</span></div>
    </section>
  </div><div class="section-head"><h2>曲线预设</h2><small>按使用场景选择</small></div>
  <div class="cards">${curves.map((item,index)=>`<button class="panel preset" data-preset="${index}">${mini(item.values)}<strong>${item.name}</strong><span>${item.use}</span></button>`).join('')}</div>`;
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
      button.setAttribute('aria-pressed',selected);
    });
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
  return `<div class="palette-grid">${palettes.map(palette=>`<section class="panel panel-pad"><div class="panel-head"><h2>${palette.name}</h2><button type="button" class="secondary" data-tokens="${palette.id}">复制变量</button></div>
  ${['light','dark'].map(mode=>`<label>${mode==='light'?'明色':'暗色'}</label><div class="swatches">${palette[mode].map(color=>`<button type="button" style="background:${color}" data-color="${color}" title="${color}" aria-label="复制 ${color}"></button>`).join('')}</div>`).join('')}</section>`).join('')}</div>`;
}
function bindColors() {
  document.querySelectorAll('[data-color]').forEach(button=>button.onclick=()=>copy(button.dataset.color));
  document.querySelectorAll('[data-tokens]').forEach(button=>button.onclick=()=>{
    const name = button.dataset.tokens;
    copy(`:root {\n${tokens(name,'light')}\n}\n[data-theme="dark"] {\n${tokens(name,'dark')}\n}`);
  });
}
function catalog() {
  return `<div class="controls" id="filters">${['全部','基础组件','业务实例'].map(name=>`<button type="button" class="secondary" data-filter="${name}">${name}</button>`).join('')}</div><div class="component-grid" id="catalog"></div>`;
}
function bindCatalog() {
  function show(filter) {
    document.querySelectorAll('[data-filter]').forEach(button=>{
      const selected=button.dataset.filter===filter;
      button.classList.toggle('primary',selected);
      button.setAttribute('aria-pressed',selected);
    });
    $('#catalog').innerHTML = components.filter(item=>filter==='全部'||item.kind===filter).map(item=>`<article class="panel panel-pad"><div class="panel-head"><h2>${item.name}</h2><span class="tag">${item.kind}</span></div><p>${item.description}</p><div class="stage component-stage">${item.html}</div><button class="secondary" data-component="${item.id}">${icon('copy')} 复制 HTML + CSS</button></article>`).join('');
    document.querySelectorAll('[data-component]').forEach(button=>button.onclick=()=>{
      const item = components.find(entry=>entry.id===button.dataset.component);
      const demo = compose(item.name);
      if (demo.html) copy(demo.html);
      else copy(`<style>:root{${tokens('violet','light')}--form-on-primary:white}${componentCss}</style>\n${item.html}`);
    });
    $('#catalog').onsubmit = event => {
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
    $('#catalog').onclick = event => {if(event.target.matches('[data-action]'))event.target.textContent='已确认';};
  }
  document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>show(button.dataset.filter));
  show('全部');
}

function agent() {
  return `<div class="split"><section class="panel panel-pad stack"><div class="panel-head"><h2>${icon('agent')}描述需求</h2></div><form id="agent-form" class="stack"><textarea id="requirements" required maxlength="3000" aria-label="页面需求" placeholder="例如：做一个紫色暗色登录页，搭配数据概览卡片。"></textarea>
  <div class="controls">${['深海蓝浅色数据概览','暗色登录表单','松林绿任务列表'].map(text=>`<button type="button" class="secondary" data-example="${text}">${text}</button>`).join('')}</div><button class="primary" id="generate">生成预览</button></form>
  <div class="panel-head"><h2>MCP 接入</h2></div><pre id="mcp-config"></pre><div class="controls"><button class="secondary" id="copy-mcp">${icon('copy')} 复制配置</button><button class="secondary" id="copy-prompt">${icon('copy')} 复制调用提示词</button></div></section>
  <section class="panel panel-pad stack"><div class="panel-head"><h2>组合预览</h2><button class="secondary" id="copy-demo" disabled>复制 HTML</button></div><p id="agent-status" role="status">生成后可在这里操作表单和组件。</p><iframe class="preview-frame" title="组件组合预览" sandbox="allow-scripts"></iframe></section></div>`;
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
  form.onsubmit = async event => {
    event.preventDefault();
    button.disabled=true;
    copyDemo.disabled=true;
    frame.srcdoc='';
    status.textContent='正在组合组件…';
    try {
      const result = await api('/api/compose',{requirements:$('#requirements').value});
      if (!result.html) {status.textContent='没有找到匹配的组件。可以尝试描述登录、数据概览、待办任务或偏好设置。';return;}
      frame.srcdoc=result.html;
      status.textContent=result.title;
      copyDemo.disabled=false;
      copyDemo.onclick=()=>copy(result.html);
    } catch(error) {status.textContent=error.message;}
    finally {button.disabled=false;}
  };
}

function upload() {
  return `<div class="split"><section class="panel panel-pad stack"><div class="panel-head"><h2>${icon('upload')}上传设计稿</h2></div>
  <label class="upload" id="drop"><input id="design-file" type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp,image/gif,image/avif"><strong>点击选择或拖放文件</strong><span>SVG、PNG、JPEG、WebP、GIF、AVIF · 最大 8 MB</span></label>
  <p>生成的页面以原稿图像呈现，适合分享视觉效果。</p><p id="upload-status" role="status"></p><div id="upload-actions" class="stack"></div></section>
  <section class="panel panel-pad stack"><div class="panel-head"><h2>Demo 预览</h2></div><iframe class="preview-frame" title="设计稿预览" sandbox></iframe></section></div>`;
}
function bindUpload() {
  const input=$('#design-file');
  const drop=$('#drop');
  const status=$('#upload-status');
  const actions=$('#upload-actions');
  const frame=$('.preview-frame');
  let pending=false;
  async function submit(file) {
    if (!file || pending) return;
    if (file.size > 8*1024*1024) {status.textContent='文件超过 8 MB';return;}
    pending=true;
    input.disabled=true;
    actions.replaceChildren();
    frame.removeAttribute('src');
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
      frame.src=result.path;
      status.textContent='已发布 · '+file.name;
      actions.innerHTML=`<a class="share" href="${result.path}" target="_blank" rel="noopener">${escapeHtml(url.href)}</a><div class="controls"><button class="secondary">复制短链</button><a class="secondary" href="${result.path}" download="demo.html">下载 HTML</a></div>`;
      actions.querySelector('button').onclick=()=>copy(url.href);
    } catch(error) {status.textContent=error.message;}
    finally {input.value='';input.disabled=false;pending=false;}
  }
  input.onchange=()=>submit(input.files[0]);
  drop.ondragover=event=>event.preventDefault();
  drop.ondrop=event=>{event.preventDefault();submit(event.dataTransfer.files[0]);};
}

const renderers={motion:[motion,bindMotion],colors:[colors,bindColors],components:[catalog,bindCatalog],agent:[agent,bindAgent],upload:[upload,bindUpload]};
function render() {
  const requested=location.hash.slice(1);
  const page=Object.hasOwn(pages,requested)?requested:'motion';
  const [title,subtitle,description]=pages[page];
  $('#nav').innerHTML=Object.keys(pages).map(id=>navLink(id,page)).join('');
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
