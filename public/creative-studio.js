import { generateHtml } from './model-api.js';

const html = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const copyValue = async value => navigator.clipboard.writeText(value);

const motionPresets = [
  {id:'fade-up',name:'淡入上浮',duration:460,easing:'cubic-bezier(0.16, 1, 0.3, 1)',x:0,y:18,from:0.08},
  {id:'slide-in',name:'侧向滑入',duration:520,easing:'cubic-bezier(0.22, 1, 0.36, 1)',x:28,y:0,from:0.05},
  {id:'soft-scale',name:'柔和缩放',duration:380,easing:'cubic-bezier(0.2, 0.8, 0.2, 1)',x:0,y:0,from:0.08,scale:0.94},
  {id:'drawer',name:'抽屉展开',duration:500,easing:'cubic-bezier(0.32, 0.72, 0, 1)',x:0,y:24,from:0.02}
];

function motionCode(state) {
  const bezier=state.easing.match(/cubic-bezier\(([^)]+)\)/)?.[1]||'.16, 1, .3, 1';
  const tuple=bezier.split(',').map(value=>value.trim()).join(', ');
  const css=`@keyframes ${state.id} {\n  from { opacity: ${state.from}; transform: translate(${state.x}px, ${state.y}px) scale(${state.scale}); }\n  to { opacity: 1; transform: translate(0, 0) scale(1); }\n}\n\n.${state.id} { animation: ${state.id} ${state.duration}ms ${state.easing} both; }`;
  const react=`<motion.div\n  initial={{ opacity: ${state.from}, x: ${state.x}, y: ${state.y}, scale: ${state.scale} }}\n  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}\n  transition={{ duration: ${(state.duration/1000).toFixed(2)}, ease: [${tuple}] }}\n/>`;
  return {css,react};
}

export function figmaMotion() {
  return `<div class="figma-motion-page">
    <div class="figma-preset-row">${motionPresets.map((preset,index)=>`<button class="figma-preset${index===0?' active':''}" data-figma-preset="${preset.id}" aria-pressed="${index===0}"><strong>${preset.name}</strong><small>${preset.duration} ms</small></button>`).join('')}</div>
    <div class="figma-layout">
      <section class="panel panel-pad stack figma-controls"><div class="panel-head"><h2>动效参数</h2><span class="studio-badge">FIGMA → CODE</span></div>
        <label>时长 <output id="figma-duration-value">460 ms</output><input id="figma-duration" type="range" min="120" max="1200" step="20" value="460"></label>
        <label>缓动曲线<select id="figma-easing"><option value="cubic-bezier(0.16, 1, 0.3, 1)">轻快出场 · Ease Out</option><option value="cubic-bezier(0.22, 1, 0.36, 1)">柔和移动 · Ease Out</option><option value="cubic-bezier(0.2, 0.8, 0.2, 1)">平滑缩放 · Standard</option><option value="cubic-bezier(0.32, 0.72, 0, 1)">抽屉 · Emphasized</option></select></label>
        <label>起始位移 X <output id="figma-x-value">0 px</output><input id="figma-x" type="range" min="-80" max="80" step="1" value="0"></label>
        <label>起始位移 Y <output id="figma-y-value">18 px</output><input id="figma-y" type="range" min="-80" max="80" step="1" value="18"></label>
        <div class="figma-spec" id="figma-spec"></div>
        <button class="primary" id="figma-replay">播放预览</button>
      </section>
      <div class="figma-right stack">
        <section class="figma-preview panel"><div class="panel-head"><h2>交互预览</h2><span class="studio-badge">LIVE</span></div><div class="figma-preview-stage"><article class="figma-preview-card" id="figma-preview-card"><span class="figma-card-kicker">WEEKLY OVERVIEW</span><strong>设计交付进度</strong><div class="figma-card-stat"><b>86%</b><span>本周已完成</span></div><div class="figma-progress"><i></i></div><small>较上周提升 12%</small></article></div></section>
        <section class="panel panel-pad stack"><div class="panel-head"><h2>生成代码</h2><span class="studio-badge">CSS / REACT</span></div><div class="figma-code-tabs"><button class="active" data-code-tab="css" aria-pressed="true">CSS</button><button data-code-tab="react" aria-pressed="false">React</button><button class="secondary" data-code-copy="css">复制 CSS</button><button class="secondary" data-code-copy="react">复制 React</button></div><pre class="creative-code" id="figma-code"></pre><p class="studio-hint">把 Figma 动效时长、缓动与位移填入上方参数，再复制到你的组件样式。</p></section>
      </div>
    </div>
  </div>`;
}

export function bindFigmaMotion() {
  let selected=motionPresets[0],activeCode='css',codes={};
  const duration=document.querySelector('#figma-duration'),easing=document.querySelector('#figma-easing'),x=document.querySelector('#figma-x'),y=document.querySelector('#figma-y'),card=document.querySelector('#figma-preview-card');
  function state(){return {...selected,duration:Number(duration.value),easing:easing.value,x:Number(x.value),y:Number(y.value),scale:selected.scale||.98};}
  function refresh(){
    const current=state();codes=motionCode(current);
    document.querySelector('#figma-duration-value').value=current.duration+' ms';
    document.querySelector('#figma-x-value').value=current.x+' px';document.querySelector('#figma-y-value').value=current.y+' px';
    document.querySelector('#figma-spec').innerHTML=`<span>Figma 参数</span><div><b>${current.duration} ms</b><small>Duration</small></div><div><b>${html(current.easing)}</b><small>Easing</small></div><div><b>${current.x} / ${current.y} px</b><small>Translate X / Y</small></div>`;
    document.querySelector('#figma-code').textContent=codes[activeCode];
  }
  function replay(){const current=state();card.getAnimations().forEach(animation=>animation.cancel());card.animate([{opacity:current.from,transform:`translate(${current.x}px,${current.y}px) scale(${current.scale})`},{opacity:1,transform:'translate(0,0) scale(1)'}],{duration:current.duration,easing:current.easing,fill:'both'});}
  document.querySelectorAll('[data-figma-preset]').forEach(button=>button.onclick=()=>{selected=motionPresets.find(p=>p.id===button.dataset.figmaPreset);duration.value=selected.duration;easing.value=selected.easing;x.value=selected.x;y.value=selected.y;document.querySelectorAll('[data-figma-preset]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});refresh();replay();});
  [duration,easing,x,y].forEach(input=>input.addEventListener('input',refresh));
  document.querySelectorAll('[data-code-tab]').forEach(button=>button.onclick=()=>{activeCode=button.dataset.codeTab;document.querySelectorAll('[data-code-tab]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});refresh();});
  document.querySelectorAll('[data-code-copy]').forEach(button=>button.onclick=async()=>{try{await copyValue(codes[button.dataset.codeCopy]);button.textContent='已复制';}catch{button.textContent='复制失败';}});
  document.querySelector('#figma-replay').onclick=replay;
  refresh();replay();
}

export function assetGenerator() {
  return `<div class="asset-workbench">
    <section class="panel panel-pad stack asset-controls"><div class="panel-head"><h2>素材描述</h2><span class="studio-badge">DEEPSEEK · HTML</span></div>
      <label>描述你要的素材<textarea id="asset-prompt" rows="5" maxlength="3000" placeholder="例如：为浅色天气应用设计一组太阳、云朵和雨滴图标，使用柔和蓝白配色和清晰的线条风格。"></textarea></label>
      <div class="asset-prompt-presets"><button class="secondary" data-asset-prompt="设计一组适用于浅色天气应用的太阳、云朵和雨滴图标，柔和蓝白配色，统一线宽，放在简洁的预览卡片中。">天气图标</button><button class="secondary" data-asset-prompt="设计一张可以用作 UI 卡片背景的浅蓝色纹理展示，低对比、无文字，用 CSS 渐变和细线表现纸张纤维感。">浅色纹理</button><button class="secondary" data-asset-prompt="设计一个 8 列 9 行的像素风小植物精灵图展示，每个格子尺寸一致，用 HTML、CSS 和内联 SVG 绘制，不引用图片文件。">精灵图</button></div>
      <label>预览比例<select id="asset-ratio"><option value="1:1">正方形 · 1:1</option><option value="16:9" selected>横向 · 16:9</option><option value="9:16">纵向 · 9:16</option></select></label>
      <button class="primary" id="asset-generate">生成素材 HTML</button><p id="asset-status" class="studio-status" role="status">请先在右上角「API 设置」配置 DeepSeek 或其他兼容模型。</p>
      <p class="studio-hint">生成结果是可编辑的 HTML/CSS 和内联 SVG，不会请求图像生成服务。模型密钥沿用 API 设置，仅保留在当前页面内存。</p>
    </section>
    <section class="panel panel-pad stack asset-result"><div class="panel-head"><h2>HTML 预览</h2><div class="agent-code-actions"><button class="secondary" id="asset-copy" disabled>复制 HTML</button><button class="secondary" id="asset-download" disabled>下载 HTML</button></div></div><div class="asset-preview" id="asset-preview" data-ratio="16:9"><div class="asset-empty" id="asset-empty"><span>✦</span><b>生成的素材会显示在这里</b><small>用 API 设置中的 DeepSeek 将描述转换为可预览的 HTML。</small></div><iframe id="asset-frame" title="素材 HTML 预览" sandbox="" hidden></iframe></div></section>
  </div>`;
}

export function bindAssetGenerator(getModelConfig) {
  const prompt=document.querySelector('#asset-prompt');
  const button=document.querySelector('#asset-generate');
  const status=document.querySelector('#asset-status');
  const preview=document.querySelector('#asset-preview');
  const frame=document.querySelector('#asset-frame');
  const copy=document.querySelector('#asset-copy');
  const download=document.querySelector('#asset-download');
  let generatedHtml='';
  let downloadUrl='';
  document.querySelectorAll('[data-asset-prompt]').forEach(chip=>chip.onclick=()=>{prompt.value=chip.dataset.assetPrompt;prompt.focus();});
  document.querySelector('#asset-ratio').onchange=event=>{preview.dataset.ratio=event.target.value;};
  copy.onclick=async()=>{try{await copyValue(generatedHtml);copy.textContent='已复制';}catch{copy.textContent='复制失败';}};
  download.onclick=()=>{
    if(downloadUrl)URL.revokeObjectURL(downloadUrl);
    downloadUrl=URL.createObjectURL(new Blob([generatedHtml],{type:'text/html;charset=utf-8'}));
    const link=document.createElement('a');link.href=downloadUrl;link.download='form-ui-asset.html';link.click();
    window.setTimeout(()=>{if(downloadUrl){URL.revokeObjectURL(downloadUrl);downloadUrl='';}},60000);
  };
  button.onclick=async()=>{
    const config=getModelConfig?.();
    const description=prompt.value.trim();
    if(!config){status.textContent='请先打开右上角「API 设置」，填写 DeepSeek 的 API 地址、模型和密钥。';return;}
    if(!description){status.textContent='请先描述要生成的素材。';prompt.focus();return;}
    button.disabled=true;button.textContent='正在生成…';status.textContent='正在请求 '+config.model+' 生成 HTML…';
    copy.disabled=true;download.disabled=true;frame.hidden=true;document.querySelector('#asset-empty').hidden=false;
    try{
      generatedHtml=await generateHtml(config,'你是 FORM UI Studio 的 HTML 素材设计助手。根据用户描述制作一份完整、精致、适合直接预览的 HTML 素材页。画布以浅色和少量蓝色为主，突出素材本身；可使用 CSS 图形、渐变和内联 SVG 绘制图标、纹理或精灵图。禁止生成或引用 PNG/JPEG/WebP 图片，不要使用外部资源。',description);
      frame.srcdoc=generatedHtml;frame.hidden=false;document.querySelector('#asset-empty').hidden=true;
      copy.disabled=false;download.disabled=false;status.textContent='HTML 素材已生成 · '+config.model;
    }catch(error){status.textContent=error.message;}
    finally{button.disabled=false;button.textContent='重新生成';}
  };
}

