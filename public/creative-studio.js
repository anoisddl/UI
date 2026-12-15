const html = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const copyValue = async value => navigator.clipboard.writeText(value);

const motionPresets = [
  {id:'fade-up',name:'淡入上浮',duration:460,easing:'cubic-bezier(0.16, 1, 0.3, 1)',x:0,y:18,from:0.08},
  {id:'slide-in',name:'侧向滑入',duration:520,easing:'cubic-bezier(0.22, 1, 0.36, 1)',x:28,y:0,from:0.05},
  {id:'soft-scale',name:'柔和缩放',duration:380,easing:'cubic-bezier(0.2, 0.8, 0.2, 1)',x:0,y:0,from:0.08,scale:0.94},
  {id:'drawer',name:'抽屉展开',duration:500,easing:'cubic-bezier(0.32, 0.72, 0, 1)',x:0,y:24,from:0.02}
];

export function threeStudio() {
  return `<div class="creative-studio three-studio">
    <section class="studio-controls panel panel-pad stack">
      <div class="panel-head"><h2>场景参数</h2><span class="studio-badge">THREE.JS</span></div>
      <label>几何形体<select id="three-shape"><option value="torus">环形结</option><option value="box">圆角立方体</option><option value="sphere">球体</option><option value="knot">扭结</option></select></label>
      <label class="studio-color-field">材质颜色<input id="three-color" type="color" value="#5278df"></label>
      <label>旋转速度 <output id="three-speed-value">0.7×</output><input id="three-speed" type="range" min="0" max="2" step="0.1" value="0.7"></label>
      <label>主光强度 <output id="three-light-value">2.0</output><input id="three-light" type="range" min="0.5" max="4" step="0.1" value="2"></label>
      <div class="studio-actions"><button class="secondary" id="three-reset">重置视角</button><button class="secondary" id="three-snapshot">保存 PNG</button></div>
      <div class="studio-actions"><button class="primary" id="three-record">录制 WebM</button><a class="secondary" id="three-download" hidden download="form-3d-preview.webm">下载视频</a></div>
      <p class="studio-status" id="three-status" role="status">正在载入 Three.js 场景…</p>
      <p class="studio-hint">拖动预览可旋转视角。视频由浏览器录制，可直接保存为 WebM。</p>
    </section>
    <section class="three-stage panel" id="three-stage"><div class="three-host" id="three-host"></div><div class="three-stage-label"><span>LIVE 3D PREVIEW</span><span>DRAG TO ORBIT</span></div></section>
  </div>`;
}

export async function bindThreeStudio() {
  const host=document.querySelector('#three-host');
  const stage=document.querySelector('#three-stage');
  if(!host||!stage)return;
  let THREE;
  try { THREE=await import('https://cdn.jsdelivr.net/npm/three@0.172.0/build/three.module.js'); }
  catch { document.querySelector('#three-status').textContent='Three.js CDN 暂不可用，请检查网络后重新打开此页。'; return; }
  if(!host.isConnected)return;
  const status=document.querySelector('#three-status');
  let renderer;
  try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true}); }
  catch { status.textContent='当前浏览器未启用 WebGL，无法显示 3D 场景。'; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.setClearColor('#f3f5fa');
  host.append(renderer.domElement);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#f3f5fa');
  const camera=new THREE.PerspectiveCamera(36,1,.1,100);
  camera.position.set(0,1.45,5.5);
  const ambient=new THREE.HemisphereLight('#ffffff','#c4ccdc',1.15);
  scene.add(ambient);
  const keyLight=new THREE.DirectionalLight('#ffffff',2);
  keyLight.position.set(3,5,4);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);scene.add(keyLight);
  const fillLight=new THREE.DirectionalLight('#a8c2ff',.7);fillLight.position.set(-4,2,-2);scene.add(fillLight);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(4,64),new THREE.MeshStandardMaterial({color:'#e6eaf2',roughness:.93,metalness:0}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-1.16;floor.receiveShadow=true;scene.add(floor);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,.008,8,100),new THREE.MeshBasicMaterial({color:'#c7cede'}));
  ring.rotation.x=Math.PI/2;ring.position.y=-1.14;scene.add(ring);
  let mesh=null,geometry=null,material=null,speed=.7,dragging=false,lastX=0,lastY=0,frame=0,blobUrl='';
  let targetRotationX=-.12,targetRotationY=.3;
  function replaceShape(shape) {
    if(mesh){scene.remove(mesh);geometry.dispose();material.dispose();}
    geometry=shape==='box'?new THREE.BoxGeometry(1.5,1.5,1.5,10,10,10):shape==='sphere'?new THREE.SphereGeometry(.98,64,48):shape==='knot'?new THREE.TorusKnotGeometry(.68,.23,160,28,2,3):new THREE.TorusGeometry(.8,.32,36,100);
    if(shape==='box'){
      const position=geometry.attributes.position;
      const normal=geometry.attributes.normal;
      const half=.75,corner=.16,limit=half-corner;
      for(let i=0;i<position.count;i++){
        const p=new THREE.Vector3().fromBufferAttribute(position,i);
        const q=new THREE.Vector3(Math.max(-limit,Math.min(limit,p.x)),Math.max(-limit,Math.min(limit,p.y)),Math.max(-limit,Math.min(limit,p.z)));
        const dir=p.sub(q);
        if(dir.lengthSq()>0)dir.normalize();
        position.setXYZ(i,q.x+dir.x*corner,q.y+dir.y*corner,q.z+dir.z*corner);
        normal.setXYZ(i,dir.x,dir.y,dir.z);
      }
    }
    material=new THREE.MeshStandardMaterial({color:document.querySelector('#three-color').value,metalness:.2,roughness:.28});
    mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.position.y=.05;scene.add(mesh);
    mesh.rotation.set(targetRotationX,targetRotationY,0);
  }
  replaceShape(document.querySelector('#three-shape').value);
  function resize(){if(!host.isConnected)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize();
  function animate(){
    if(!host.isConnected){cancelAnimationFrame(frame);resizeObserver.disconnect();renderer.dispose();geometry?.dispose();material?.dispose();if(blobUrl)URL.revokeObjectURL(blobUrl);return;}
    frame=requestAnimationFrame(animate);
    if(mesh){mesh.rotation.y+=.006*speed;mesh.rotation.x+=(targetRotationX-mesh.rotation.x)*.08;}
    renderer.render(scene,camera);
  }
  animate();status.textContent='场景已就绪。拖动 3D 预览旋转视角。';
  document.querySelector('#three-shape').onchange=e=>replaceShape(e.target.value);
  document.querySelector('#three-color').oninput=e=>material?.color.set(e.target.value);
  document.querySelector('#three-speed').oninput=e=>{speed=Number(e.target.value);document.querySelector('#three-speed-value').value=speed.toFixed(1)+'×';};
  document.querySelector('#three-light').oninput=e=>{keyLight.intensity=Number(e.target.value);document.querySelector('#three-light-value').value=Number(e.target.value).toFixed(1);};
  document.querySelector('#three-reset').onclick=()=>{targetRotationX=-.12;targetRotationY=.3;camera.position.set(0,1.45,5.5);camera.lookAt(0,0,0);};
  document.querySelector('#three-snapshot').onclick=()=>renderer.domElement.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='form-3d-preview.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);},'image/png');
  const canvas=renderer.domElement;
  canvas.onpointerdown=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(!dragging)return;targetRotationY+=(e.clientX-lastX)*.009;targetRotationX=Math.max(-1.1,Math.min(1.1,targetRotationX+(e.clientY-lastY)*.008));lastX=e.clientX;lastY=e.clientY;};
  canvas.onpointerup=()=>{dragging=false;};
  canvas.onpointercancel=()=>{dragging=false;};
  const recordButton=document.querySelector('#three-record'),download=document.querySelector('#three-download');
  let recorder=null,parts=[],recordStream=null;
  recordButton.onclick=()=>{
    if(recorder?.state==='recording'){recorder.stop();recordButton.disabled=true;status.textContent='正在整理视频…';return;}
    if(!canvas.captureStream||!window.MediaRecorder){status.textContent='当前浏览器不支持 WebM 录制。';return;}
    const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
    if(!mime){status.textContent='当前浏览器没有可用的 WebM 编码器。';return;}
    recordStream=canvas.captureStream(30);parts=[];recorder=new MediaRecorder(recordStream,{mimeType:mime});
    recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
    recorder.onstop=()=>{const blob=new Blob(parts,{type:mime});if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl=URL.createObjectURL(blob);download.href=blobUrl;download.hidden=false;download.textContent=`下载 WebM · ${(blob.size/1024/1024).toFixed(1)} MB`;recordStream?.getTracks().forEach(track=>track.stop());recordButton.disabled=false;recordButton.textContent='重新录制';status.textContent='录制完成，可下载视频。';};
    recorder.start(200);recordButton.textContent='停止录制';status.textContent='正在录制 Three.js 画面…';
  };
}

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

let imageApiKey='';
let generatedImageUrl='';
export function assetGenerator() {
  return `<div class="asset-workbench">
    <section class="panel panel-pad stack asset-controls"><div class="panel-head"><h2>素材描述</h2><span class="studio-badge">OPENAI IMAGES</span></div>
      <label>图像 API Key<input id="image-api-key" type="password" autocomplete="off" placeholder="sk-…" value="${imageApiKey ? '••••••••••••' : ''}"></label>
      <div class="studio-actions"><button class="secondary" id="image-key-clear">清除密钥</button><span class="studio-hint">仅在本页内存使用，不会保存。</span></div>
      <label>生成内容<textarea id="image-prompt" rows="5" maxlength="3000" placeholder="例如：为浅色健康应用生成一组简洁的太阳与天气图标，透明背景，柔和蓝色描边…"></textarea></label>
      <div class="asset-prompt-presets"><button class="secondary" data-asset-prompt="一组适用于浅色 UI 的 3D 玻璃质感天气图标，简洁轮廓，柔和蓝白配色，干净纯色背景。">天气图标</button><button class="secondary" data-asset-prompt="一张细腻的浅蓝色纸张纤维纹理，低对比、无文字、可平铺，用作 UI 卡片背景。">浅色纹理</button><button class="secondary" data-asset-prompt="一张可爱的像素风小植物角色精灵图，8 列 9 行网格，透明背景，角色尺寸统一。">精灵图</button></div>
      <label>画面比例<select id="image-size"><option value="1024x1024">正方形 · 1:1</option><option value="1536x1024">横向 · 3:2</option><option value="1024x1536">纵向 · 2:3</option></select></label>
      <label>生成质量<select id="image-quality"><option value="medium">标准</option><option value="high">高</option><option value="low">快速草图</option></select></label>
      <button class="primary" id="image-generate">生成图像</button><p id="image-status" class="studio-status" role="status">需要 OpenAI Images API Key。DeepSeek 的 Chat API 不提供图像生成。</p>
      <p class="studio-hint">图像生成会按 OpenAI API 用量计费。Key 会通过当前站点转发后端请求，不会写入站点存储。</p>
    </section>
    <section class="panel panel-pad stack asset-result"><div class="panel-head"><h2>素材预览</h2><a class="secondary" id="image-download" hidden download="form-ui-asset.png">下载 PNG</a></div><div class="asset-preview" id="asset-preview"><div class="asset-empty" id="asset-empty"><span>✦</span><b>生成的素材会显示在这里</b><small>生成后可以保存并放进你的设计稿或 Demo。</small></div><img id="generated-asset" alt="生成的 UI 设计素材" hidden></div></section>
  </div>`;
}

export function bindAssetGenerator() {
  const keyInput=document.querySelector('#image-api-key');
  const prompt=document.querySelector('#image-prompt');
  const button=document.querySelector('#image-generate');
  const status=document.querySelector('#image-status');
  const image=document.querySelector('#generated-asset');
  const download=document.querySelector('#image-download');
  if(imageApiKey)keyInput.value=imageApiKey;
  keyInput.oninput=()=>{imageApiKey=keyInput.value.trim();};
  document.querySelector('#image-key-clear').onclick=()=>{imageApiKey='';keyInput.value='';status.textContent='密钥已清除。';};
  document.querySelectorAll('[data-asset-prompt]').forEach(chip=>chip.onclick=()=>{prompt.value=chip.dataset.assetPrompt;prompt.focus();});
  button.onclick=async()=>{
    imageApiKey=keyInput.value.trim();
    const text=prompt.value.trim();
    if(!imageApiKey){status.textContent='请先粘贴 OpenAI API Key。';keyInput.focus();return;}
    if(!text){status.textContent='请先描述要生成的素材。';prompt.focus();return;}
    button.disabled=true;button.textContent='正在生成…';status.textContent='正在调用 OpenAI Images API，通常需要几十秒。';download.hidden=true;image.hidden=true;
    try{
      const response=await fetch('/api/images',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${imageApiKey}`},body:JSON.stringify({prompt:text,size:document.querySelector('#image-size').value,quality:document.querySelector('#image-quality').value})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error?.message||result.message||`图像生成失败（${response.status}）`);
      const first=result.data?.[0];
      if(first?.b64_json){generatedImageUrl=`data:image/png;base64,${first.b64_json}`;}
      else if(first?.url){generatedImageUrl=first.url;}
      else throw new Error('接口未返回图像。请检查模型权限和 API 账户余额。');
      image.src=generatedImageUrl;image.hidden=false;document.querySelector('#asset-empty').hidden=true;download.href=generatedImageUrl;download.hidden=false;status.textContent='素材已生成。';
    }catch(error){status.textContent=error.message.includes('Failed to fetch')?'请求失败。请检查站点连接和 API 配置。':error.message;}
    finally{button.disabled=false;button.textContent='再生成一张';}
  };
  if(generatedImageUrl){image.src=generatedImageUrl;image.hidden=false;document.querySelector('#asset-empty').hidden=true;download.href=generatedImageUrl;download.hidden=false;}
  if(download.hidden)button.textContent='生成图像';
}

const remotionExample=`import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";\n\nexport const InterfaceReveal = () => {\n  const frame = useCurrentFrame();\n  const { fps } = useVideoConfig();\n  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], { extrapolateRight: "clamp" });\n  const y = interpolate(frame, [0, fps * 0.5], [24, 0], { extrapolateRight: "clamp" });\n  return <AbsoluteFill style={{ background: "#f4f6fa", display: "grid", placeItems: "center" }}>\n    <div style={{ opacity, transform: \`translateY(\${y}px)\` }}>Your UI preview</div>\n  </AbsoluteFill>;\n};`;
const hyperframesExample=`<div class="frame">\n  <section class="ui-card">\n    <small>WEEKLY OVERVIEW</small>\n    <h1>Design progress</h1>\n    <strong>86%</strong>\n  </section>\n</div>\n<style>\n.frame { width: 1920px; height: 1080px; display: grid; place-items: center; background: #f4f6fa; }\n.ui-card { animation: enter 600ms cubic-bezier(.16,1,.3,1) both; }\n@keyframes enter { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: translateY(0) } }\n</style>`;

export function videoExport() {
  return `<div class="video-export-page">
    <div class="video-export-layout">
      <section class="panel panel-pad stack video-controls"><div class="panel-head"><h2>导出设置</h2><span class="studio-badge">WEBM</span></div>
        <label>动画预设<select id="video-scene"><option value="dashboard">数据卡片入场</option><option value="chart">趋势图增长</option><option value="palette">色彩浮动</option></select></label>
        <label>片段时长<select id="video-duration"><option value="4">4 秒</option><option value="6" selected>6 秒</option><option value="8">8 秒</option></select></label>
        <label>主题色<input id="video-accent" type="color" value="#5278df"></label>
        <div class="studio-actions"><button class="secondary" id="video-play">播放预览</button><button class="primary" id="video-record">录制并导出 WebM</button></div>
        <p class="studio-status" id="video-status" role="status">浏览器本地录制，不上传预览画面。</p>
        <a class="secondary" id="video-download" hidden download="form-ui-motion.webm">下载视频</a>
      </section>
      <section class="panel panel-pad stack video-preview-panel"><div class="panel-head"><h2>视频画面</h2><span class="studio-badge">960 × 540</span></div><div class="video-canvas-wrap"><canvas id="video-canvas" width="960" height="540" aria-label="视频动画预览"></canvas></div><video id="video-result" controls playsinline hidden></video></section>
    </div>
    <div class="video-code-grid">
      <article class="panel panel-pad stack"><div class="panel-head"><h2>Remotion 起步代码</h2><button class="secondary" data-copy-example="remotion">复制</button></div><pre class="creative-code">${html(remotionExample)}</pre><p class="studio-hint">适合自动化批量渲染 MP4；该预览页导出的是浏览器原生 WebM。</p></article>
      <article class="panel panel-pad stack"><div class="panel-head"><h2>HyperFrames 起步模板</h2><button class="secondary" data-copy-example="hyperframes">复制</button></div><pre class="creative-code">${html(hyperframesExample)}</pre><p class="studio-hint">把 HTML/CSS 场景接入 HyperFrames 渲染任务，可继续叠加字幕与音频。</p></article>
    </div>
  </div>`;
}

export function bindVideoExport() {
  const canvas=document.querySelector('#video-canvas'),ctx=canvas.getContext('2d'),status=document.querySelector('#video-status'),durationInput=document.querySelector('#video-duration'),sceneInput=document.querySelector('#video-scene'),accentInput=document.querySelector('#video-accent'),playButton=document.querySelector('#video-play'),recordButton=document.querySelector('#video-record'),download=document.querySelector('#video-download'),video=document.querySelector('#video-result');
  let raf=0,start=0,playing=false,recording=false,recorder=null,parts=[],objectUrl='';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ease=v=>1-Math.pow(1-clamp(v),3);
  function rounded(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
  function draw(progress=1){
    const t=ease(progress),accent=accentInput.value,scene=sceneInput.value;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const bg=ctx.createLinearGradient(0,0,canvas.width,canvas.height);bg.addColorStop(0,'#f7f9fc');bg.addColorStop(1,'#e9eef8');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<12;i++){ctx.beginPath();ctx.arc(60+(i*83)%900,40+(i*137)%460,2,0,Math.PI*2);ctx.fillStyle='#b7c2d633';ctx.fill();}
    const cardY=110+(1-t)*32;
    rounded(112,cardY,736,350,24,'#ffffff','#e5e9f0');
    rounded(112,cardY,736,54,24,'#fbfcfe');ctx.fillStyle='#222b3d';ctx.font='600 17px system-ui';ctx.fillText('FORM   /   ANALYTICS',146,cardY+34);
    ctx.fillStyle='#8b94a4';ctx.font='13px system-ui';ctx.fillText('WEEKLY OVERVIEW',146,cardY+97);
    ctx.fillStyle='#1e2635';ctx.font='700 36px system-ui';ctx.fillText(scene==='palette'?'Color study':'Design delivery',146,cardY+143);
    ctx.globalAlpha=t;
    if(scene==='chart'){
      const base=cardY+285;ctx.strokeStyle='#e8ebf1';ctx.beginPath();ctx.moveTo(158,base);ctx.lineTo(794,base);ctx.stroke();
      for(let i=0;i<7;i++){const h=(45+i*14)*t;rounded(180+i*80,base-h,42,h,10,i===5?accent:'#cbd6f0');}
      ctx.fillStyle=accent;ctx.font='700 30px system-ui';ctx.fillText(`${Math.round(48+38*t)}%`,690,cardY+165);
    }else if(scene==='palette'){
      const swatches=['#e9eef8',accent,'#2b3550','#8cb4dc','#f3bd72'];
      swatches.forEach((color,i)=>{const y=cardY+205+(1-t)*22;rounded(156+i*126,y,92,92,20,color);ctx.fillStyle='#6b7484';ctx.font='12px system-ui';ctx.fillText(['Surface','Accent','Ink','Mist','Glow'][i],166+i*126,cardY+328);});
      ctx.globalAlpha=.18*t;ctx.fillStyle=accent;ctx.beginPath();ctx.arc(640,cardY+128,116,0,Math.PI*2);ctx.fill();ctx.globalAlpha=t;
    }else{
      ctx.fillStyle='#586274';ctx.font='14px system-ui';ctx.fillText('This week completed',146,cardY+181);
      ctx.fillStyle=accent;ctx.font='700 70px system-ui';ctx.fillText(`${Math.round(86*t)}%`,146,cardY+270);
      rounded(146,cardY+302,570,12,8,'#edf0f5');rounded(146,cardY+302,570*t*.86,12,8,accent);
      rounded(680+(1-t)*18,cardY+180,112,134,16,'#f7f9fd','#edf0f5');ctx.fillStyle='#8892a2';ctx.font='12px system-ui';ctx.fillText('This month',698,cardY+207);ctx.fillStyle='#273148';ctx.font='700 27px system-ui';ctx.fillText('12.8k',698,cardY+250);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#8992a0';ctx.font='12px system-ui';ctx.fillText('FORM UI STUDIO',112,505);
  }
  function animate(){if(!playing)return;const elapsed=(performance.now()-start)/1000;const total=Number(durationInput.value);const p=Math.min(elapsed/total,1);draw(p);if(p<1)raf=requestAnimationFrame(animate);else playing=false;}
  function play(){cancelAnimationFrame(raf);playing=true;start=performance.now();playButton.textContent='播放中…';draw(0);raf=requestAnimationFrame(()=>{const tick=()=>{if(!playing){playButton.textContent='重新播放';return;}const elapsed=(performance.now()-start)/1000,p=Math.min(elapsed/Number(durationInput.value),1);draw(p);if(p<1)raf=requestAnimationFrame(tick);else{playing=false;playButton.textContent='重新播放';}};tick();});}
  playButton.onclick=play;sceneInput.onchange=()=>draw(1);accentInput.oninput=()=>draw(1);
  recordButton.onclick=()=>{
    if(recording){recorder?.stop();recording=false;recordButton.disabled=true;status.textContent='正在打包视频…';return;}
    if(!canvas.captureStream||!window.MediaRecorder){status.textContent='当前浏览器不支持 WebM 录制。';return;}
    const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
    if(!mime){status.textContent='当前浏览器没有可用的 WebM 编码器。';return;}
    parts=[];const stream=canvas.captureStream(30);recorder=new MediaRecorder(stream,{mimeType:mime});
    recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
    recorder.onstop=()=>{const blob=new Blob(parts,{type:mime});if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(blob);download.href=objectUrl;download.hidden=false;video.src=objectUrl;video.hidden=false;stream.getTracks().forEach(track=>track.stop());recordButton.disabled=false;recordButton.textContent='重新录制';status.textContent=`录制完成 · ${(blob.size/1024/1024).toFixed(1)} MB`;};
    recorder.start(200);recording=true;status.textContent=`正在录制 ${durationInput.value} 秒…`;recordButton.textContent='停止录制';play();
    window.setTimeout(()=>{if(recorder?.state==='recording'){recorder.stop();recording=false;recordButton.disabled=true;}},Number(durationInput.value)*1000+250);
  };
  document.querySelectorAll('[data-copy-example]').forEach(button=>button.onclick=async()=>{const text=button.dataset.copyExample==='remotion'?remotionExample:hyperframesExample;try{await copyValue(text);button.textContent='已复制';}catch{button.textContent='复制失败';}});
  draw(1);
}
