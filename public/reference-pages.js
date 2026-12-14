import { visualStyles, designTerms } from './reference-content.js';
import { escapeHtml } from './library.js';

const categories = ['全部', ...new Set(visualStyles.map(item => item.category))];
const termCategories = ['全部','间距布局','文字排版','色彩状态','组件细节','层次滚动','动效','交互模式','AI 交互'];
const termGroup = term=>termCategories[1+[10,22,30,42,51,64,89].filter(i=>term.index>i).length];
const icon = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H4v12"/></svg>';
const safe = value => escapeHtml(String(value));
const swatches = colors => colors.map(color => '<i style="--chip:' + color + '" title="' + color + '"></i>').join('');
const modeChip = mode => mode === '浅色' ? 'LIGHT' : 'DARK';

function promptForStyle(item) {
  return '请以「' + item.name + '」为视觉参考，为当前项目设计一个' + item.category + '风格的界面。' +
    item.summary + '配色可参考：' + item.palette.join('、') +
    '。结合项目现有组件与设计令牌实现，适配浅色和深色主题，并保证内容可读、交互完整。';
}

function styleCard(item){
 const n=visualStyles.indexOf(item),dark=item.mode==='深色',p=item.palette
 const bg=dark?'#151518':'#fffdf8',ink=dark?'#fff':'#181824',accent=['#e59f32','#f44a2b'][n]||p[0]
 const name=['日照','节拍','鸟鸣','吉他','烘焙','影片','花园','播放','日记','作品','故事','海报','相册','跑步','演出','调音','灵感','色轮','手作','播客','训练','搜索','阅读','呼吸'][n]
 function screen(i){
 const headline=[['6h 37m','18:42','8h 52m','3:34 PM'],['Waltz','Playlist','108 bpm','Rehearse']][n]?.[i]||[name,'收藏','统计','计划'][i]
 const motifs=[
   '<circle cx="60" cy="38" r="34" fill="'+accent+'" opacity=".22"/><path d="M9 67Q20 25 60 40T111 16Q76 77 9 67" fill="'+p[1]+'"/><ellipse cx="54" cy="34" rx="23" ry="15" fill="'+p[0]+'"/><circle cx="68" cy="23" r="11" fill="'+p[3]+'"/><circle cx="72" cy="21" r="2"/><path d="M78 21l12 3-12 3" fill="#ffa926"/>',
   '<circle cx="60" cy="39" r="32" fill="none" stroke="'+p[0]+'" stroke-width="6" stroke-dasharray="145 55"/><path d="M60 40L'+(34+i*18)+' 15" stroke="'+ink+'" stroke-width="2"/><circle cx="60" cy="40" r="4" fill="'+p[0]+'"/>',
   '<rect x="10" y="3" width="100" height="70" rx="6" fill="'+p[2]+'"/><circle cx="78" cy="25" r="14" fill="'+p[1]+'"/><path d="M10 69L40 22 66 54 86 37 110 69" fill="'+p[0]+'"/>',
   Array.from({length:5},(_,j)=>'<ellipse cx="60" cy="39" rx="52" ry="13" fill="none" stroke="'+p[j]+'" stroke-width="4" transform="rotate('+ (j*35+i*12)+' 60 39)"/>').join('')
 ]
 const art=n===0?`<path d="M5 68 Q48 -51 115 68" fill="none" stroke="#c4ab87" stroke-dasharray="2"/><circle cx="${[24,62,83,98][i]}" cy="${[35,9,19,41][i]}" r="6" fill="#ffbc43" stroke="white"/>`:n===1?`<rect width="120" height="77" fill="#d63819" rx="8"/><circle cx="85" cy="27" r="25" fill="#971904"/>`+[0,1,2,3,4].map(j=>`<path d="M0 ${25+j*9} q30 10 60 0 t60 0" stroke="#ffd6af" fill="none"/><circle cx="${(j*31+15+i*16)%115}" cy="${27+j*9}" r="3" fill="#ffe3ca"/>`).join(''):n%5!==1?motifs[((n-2)%4+i)%4]:Array.from({length:10},(_,j)=>`<rect x="${j*12}" y="${8+Math.sin(j+n+i)*8}" width="10" height="${40+18*Math.sin(j*2+i)}" rx="5" fill="${p[(j+i)%5]}"/>`).join('')
 return `<div class="phone" style="background:${n===0?'radial-gradient(circle at 76% 20%,#ffeab3,transparent 21%),linear-gradient(#dce5eb,#faf8f1 65%)':bg};color:${ink}"><small>9:41　 ▬　　 ▪▪</small><p>${item.name}</p><strong>${headline}</strong><svg viewBox="0 0 120 77">${art}</svg><section>${[name+'概览','我的收藏','本周趋势','提醒设置'][i]}　 ↗<hr>${['今日','最近','本月','明天'][i]}　 ·　 ${(12+n+i)%24}:20</section><footer style="color:${accent}">●　 ◇　 ◉　 ☰</footer></div>`
 }
 return `<article class="visual-card"><div class="device" style="background:linear-gradient(140deg,${n===1?'#682319':p[0]},${dark?'#151515':'#f6f4ee'})">${screen(0)}</div><div class="visual-card-body"><small>NO. ${String(n+1).padStart(2,'0')}　${item.mode} · ${item.category}</small><h3>${item.name}</h3><p>${item.summary}</p><div class="thumbs">${[0,1,2,3].map(i=>`<button aria-label="查看第 ${i+1} 屏" aria-pressed="${!i}">${screen(i)}</button>`).join('')}</div><div class="style-swatches">${swatches(p)}</div><div class="visual-card-actions"><button class="secondary" data-style-copy="${item.id}">复制提示词</button><button class="primary" data-style-use="${item.id}">在 Agent 中使用 ↗</button></div></div></article>`
}export function styleLibrary() {
  return '<div class="reference-toolbar"><div class="filter-track" id="style-categories" aria-label="风格分类">' +
    categories.map((name,index) => '<button class="filter-chip' + (index === 0 ? ' active' : '') + '" data-style-category="' + safe(name) + '" aria-pressed="' + (index === 0) + '">' + safe(name) + ' <small>'+visualStyles.filter(x=>name==='全部'||x.category===name).length+'</small></button>').join('') +
    '</div><div class="reference-controls"><div class="mode-switch" role="group" aria-label="主题模式"><button class="active" data-style-mode="全部" aria-pressed="true">全部</button><button data-style-mode="浅色" aria-pressed="false">浅色</button><button data-style-mode="深色" aria-pressed="false">深色</button></div>' +
    '<label class="catalog-search">' + '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="style-query" type="search" placeholder="搜索风格、场景或色值" aria-label="搜索风格或场景"></label></div></div>' +
    '<div class="reference-summary"><span>精选视觉方向</span><span id="style-count">24 个条目</span></div><div class="style-grid" id="style-grid"></div>';
}

export function bindStyleLibrary() {
  let category = '全部';
  let mode = '全部';
  let query = '';
  function render() {
    const matching = visualStyles.filter(item =>
      (category === '全部' || item.category === category) &&
      (mode === '全部' || item.mode === mode) &&
      (item.name + ' ' + item.category + ' ' + item.palette.join(' ') + ' ' + item.summary).toLowerCase().includes(query)
    );
    document.querySelectorAll('[data-style-category]').forEach(button => {
      const active = button.dataset.styleCategory === category;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    document.querySelectorAll('[data-style-mode]').forEach(button => {
      const active = button.dataset.styleMode === mode;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    document.querySelector('#style-count').textContent = matching.length + ' 个条目';
    document.querySelector('#style-grid').innerHTML = matching.map(styleCard).join('') || '<div class="empty-results">没有匹配的视觉风格，试试其他关键词。</div>';
    document.querySelectorAll('.thumbs button').forEach(button=>button.onclick=()=>{
      button.closest('article').querySelector('.device').innerHTML=button.innerHTML;
      for(const sibling of button.parentElement.children)sibling.setAttribute('aria-pressed',sibling===button)
    });
    document.querySelectorAll('[data-style-copy]').forEach(button => button.onclick = async () => {
      const item = visualStyles.find(style => style.id === button.dataset.styleCopy);
      try { await navigator.clipboard.writeText(promptForStyle(item)); button.textContent = '已复制提示词'; }
      catch { button.textContent = '剪贴板不可用'; }
    });
    document.querySelectorAll('[data-style-use]').forEach(button => button.onclick = () => {
      const item = visualStyles.find(style => style.id === button.dataset.styleUse);
      sessionStorage.setItem('form-agent-prefill',promptForStyle(item));
      location.hash = 'agent';
    });
  }
  document.querySelectorAll('[data-style-category]').forEach(button => button.onclick = () => { category = button.dataset.styleCategory; render(); });
  document.querySelectorAll('[data-style-mode]').forEach(button => button.onclick = () => { mode = button.dataset.styleMode; render(); });
  document.querySelector('#style-query').oninput = event => { query = event.target.value.trim().toLowerCase(); render(); };
  render();
}

function termItem(term,selected) {
  return '<button class="term-item' + (selected ? ' active' : '') + '" data-term="' + safe(term.id) + '" aria-pressed="' + String(selected) + '">' +
    '<span class="term-name">' + safe(term.term) + '</span><span class="term-translation">' + safe(term.translation) + '</span></button>';
}

function specimen(term,on){
 const v=(a,b)=>on?b:a
 const btn=(label,action='toggle')=>`<button data-act="${action}">${label}</button>`
 const box=(html,style='')=>`<div style="${style}">${html}</div>`
 const row=(html,style='')=>box(html,'display:flex;align-items:center;gap:10px;'+style)
 const title='<strong>设计周报</strong>', note='整理本周的界面更新，邀请团队成员一起审阅并留下反馈。'
 const line='<hr>', field='<input placeholder="项目名称" aria-label="项目名称">'
 const pill='<b class="pill">已发布</b>'
 const list=['收件箱','草稿','已发布','收藏','已归档','回收站']
 const chips=['全部','动效','字体设计','交互','渐变','布局','图标','插画','品牌','摄影','色彩','组件']
 const sample=title+'<p>'+note+'</p>'
 const tiles=Array.from({length:4},(_,i)=>box('0'+(i+1),'background:var(--soft);padding:16px;border-radius:9px'))
 
 const cases={
 'Padding':box(sample,`padding:${v(3,24)}px;border:1px solid var(--line);border-radius:12px`),
 'Gap':row(tiles.join(''),`gap:${v(2,14)}px;flex-wrap:wrap`),
 'Line Height':box(note.repeat(3),`line-height:${v(1,1.85)}`),
 'Proximity':['通知','权限'].map(x=>box(`<strong>${x}</strong>`+box('仅团队成员',`margin:${v(15,3)}px 0 ${v(4,22)}px`))).join(''),
 'Whitespace':title+box(note,`margin:${v(1,27)}px 0`)+pill,
 'Divider vs. Space':list.slice(0,4).join(v(line,'<br><br>')),
 'Key-Value Alignment':['项目','创建时间','负责人'].map((x,i)=>row(`<span style="width:${v('auto','100px')}">${x}</span><b>${['Studio','12 月 14 日','Lin'][i]}</b>`)).join('<br>'),
 'Bottom-Aligned CTA':row(['基础版','团队版<br>共享工作区'].map(x=>box(x+box(btn('选择'),`margin-top:${v('8px','auto')}`),'display:flex;flex-direction:column;height:110px;flex:1')).join('')),
 'Hanging Indent':box('01.　'+note.repeat(2),on?'padding-left:3em;text-indent:-3em':''),
 'Proportional Inputs':row(field+`<input aria-label="人数" placeholder="人数" style="width:${v(100,30)}%">`),
 'Hierarchy':box('项目概览',`font-size:${v(13,24)}px;font-weight:${v(400,700)}`)+box(note,'margin-top:8px'),
 'Font Weight':box('设计系统 · Design System',`font-size:21px;font-weight:${v(300,800)}`),
 'Tracking':box('COLLECTION',`font-size:20px;letter-spacing:${v(0,'.18em')}`),
 'Tabular Numbers':box('11:11:11<br>08:48:26',`font:28px ${v('Georgia','monospace')};font-variant-numeric:${v('normal','tabular-nums')}`),
 'Text Balance':box('Designing better interfaces for everyone on the team',`font:24px Georgia;text-wrap:${v('wrap','balance')}`),
 'Line Clamp':box(note.repeat(4),on?'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden':''),
 'Baseline Alignment':row('<strong style="font-size:38px">128</strong> 件作品',`align-items:${v('center','baseline')}`),
 'Shortcut Hint':row('快速查找'+(on?'<kbd>⌘ K</kbd>':''),'justify-content:space-between'),
 'Middle Truncation':v('Studio / Projects / Mobile / …','Studio / … / 首页.fig'),
 'Inline Code':'输入 '+v('npm start','<code style="background:var(--soft);padding:4px">npm start</code>')+' 启动项目',
 'Relative Time':'更新于 '+v('2026-12-14 09:30','3 分钟前'),
 'Digit Grouping':box(v('12860900','12,860,900'),'font-size:32px'),
 'Accent':row('取消'+btn('保存'),on?'--control:#4266e5':''),
 'Contrast':box(note,`opacity:${v(.26,1)}`),
 'Muted Text':title+box(note,`opacity:${v(1,.65)};margin-top:8px`),
 'Semantic Color':row(['成功','待处理','失败'].map((x,i)=>box('● '+x,'color:'+(on?['#299961','#bd8313','#df4848'][i]:'inherit'))).join('')),
 'Tint & Shade':row([12,30,55,80,100].map(x=>box('',`flex:1;height:64px;background:color-mix(in srgb,#526ae2 ${on?x:65}%,white)`)).join('')),
 'Disabled State':`<button ${on?'disabled':'data-act="toggle"'}>提交</button>`+(on?'　请先填写邮箱':''),
 'Destructive Action':on?'<strong style="color:#d34438">确认删除草稿？</strong><br>'+btn('取消')+btn('确认删除','delete'):btn('删除草稿'),
 'Status Dot':(on?'<span style="color:#22a86b">●　</span>':'')+'运行正常',
 'Border Radius':box(sample,`background:var(--soft);padding:20px;border-radius:${v(0,20)}px`),
 'Concentric Radius':box(box('嵌套面板',`padding:22px;border-radius:${v(24,12)}px;background:var(--panel)`),'padding:12px;border-radius:24px;background:var(--soft)'),
 'Nested Cards':box(box(sample,on?'':'border:1px solid var(--muted);padding:16px;border-radius:10px'),'border:1px solid var(--line);padding:16px;border-radius:14px'),
 'Hairline Border':box(sample,`border:${v('3px solid','1px solid var(--line)')};padding:18px;border-radius:12px`),
 'Optical Alignment':box(`<span style="margin-left:${v(0,5)}px">▶</span>`,'display:grid;place-items:center;width:62px;height:62px;border-radius:50%;background:var(--soft);font-size:26px;margin:auto'),
 'Avatar Stack':row(['A','J','M','+6'].map((x,i)=>box(x,`display:grid;place-items:center;width:44px;height:44px;border-radius:50%;margin-left:${on&&i?-20:0}px;background:hsl(${i*63+25} 70% 84%);color:#333;border:2px solid white`)).join('')),
 'Icon Container':row(['✦','⌘','↗'].map(x=>box(x,on?'background:var(--soft);padding:14px;border-radius:12px':'')).join(''),'font-size:22px'),
 'Badge Counter':'收件箱　<b class="pill">'+v('1284','99+')+'</b>',
 'Aspect Ratio':box(v('16 : 9','3 : 2'),`aspect-ratio:${v('16/9','3/2')};background:linear-gradient(145deg,#d8ebe5,#87a3c9);color:#17283b;display:grid;place-items:center;border-radius:10px`),
 'Segmented Bar':'已完成 60%　进行中 25%　待办 15%'+box('',`margin-top:14px;height:12px;border-radius:9px;background:linear-gradient(90deg,#55a277 60%,${v('#ddd','#ffc05a')} 60% 85%,#ddd 85%)`),
 'Sparkline':row('访问量　<b>8,906</b>'+(on?'<svg width="114" height="40"><path d="M0 36L20 16 36 22 62 5 85 18 112 2" fill="none" stroke="var(--green)" stroke-width="3"/></svg>':'')),
 'Tag Overflow':row((on?chips.slice(0,3):chips).map(x=>btn(x)).join('')+(on?btn('+9'):''),'flex-wrap:wrap'),
 'Layered Shadow':box(sample,`padding:20px;background:var(--panel);border-radius:12px;box-shadow:${v('none','0 2px 4px #0002,0 14px 30px #0002')}`),
 'Scrim':sample+box(btn('关闭弹窗'),`position:absolute;inset:0;display:grid;place-items:center;border-radius:inherit;background:${v('transparent','#12151f66')}`),
 'Edge Fade':row('<strong>作品系列</strong><small>共 12 个分类</small>','justify-content:space-between')+'<p>横向滚动或拖动，浏览所有标签。</p><div class="chip-scroll">'+chips.map(x=>btn(x,'chip')).join('')+'</div>',
 'Sticky Header':box(box('我的文件',`top:0;background:var(--panel);padding:10px;position:${v('static','sticky')}`)+list.join(line),'height:132px;overflow:auto'),
 'Floating Bar':box(list.join(line)+box(btn('＋ 新建'),`position:${v('static','sticky')};bottom:0;text-align:center`),'height:155px;overflow:auto'),
 'Card Stack':box(tiles.map((x,i)=>box(x,`position:absolute;left:${i*22}%;transform:rotate(${on?i*6-9:0}deg);top:${on?i*9:0}px;box-shadow:0 2px 7px #0002`)).join(''),'position:relative;height:100px'),
 'Drag Lift':'<div draggable="true" class="lift">⠿　拖动此任务</div>',
 'Sticky Column':box([1,2,3].map(i=>row(`<b style="position:${v('static','sticky')};left:0;background:var(--panel);padding:12px">项目 ${i}</b>一月　　　二月　　　三月　　　四月　　　五月　　　六月`,'width:530px')).join(''),'overflow:auto'),
 'Viewport Flip':box(btn('更多')+box('复制　收藏',`position:absolute;${v('top','bottom')}:40px;background:var(--soft);padding:10px`),'position:relative;margin-top:60px;height:46px;overflow:visible')
 }
 return cases[term.term]??patterns(term,on,btn,row,box,v,tiles,sample,field)
}
function patterns(term,on,b,row,box,v,tiles,sample,field){
 const t=term.term
 const more='<details><summary>高级设置</summary><label><input type="checkbox"> 自动保存</label></details>'
 const input=(attrs='')=>`<input ${attrs}>`
 const options=['草稿','待审核','已发布']
 const tabs=options.map(x=>b(x,'tab')).join('')
 const output='<output>草稿 · 3 件作品</output>'
 const txt='让设计细节更容易理解。'
 const motion={
 'Easing':b('播放过渡','move'),
 'Directional Motion':b('切换页面 →','move'),
 'Spring':b('弹出卡片','move'),
 'Stagger':b('重播入场','move'),
 'Press State':'<button class="press">按住体验</button>',
 'Shared Element':b('展开 / 收起封面','move'),
 'Origin-Aware Motion':b('展开菜单','move'),
 'Hover Reveal':'<button class="reveal">悬停或聚焦此处 <span>☆ 收藏</span></button>',
 'Loading Button':b('提交申请','load'),
 'Exit Motion':b('移除卡片','move'),
 'Scroll Snap':row(tiles.map(x=>box(x,'flex:0 0 68%;scroll-snap-align:start')).join(''),`overflow:auto;scroll-snap-type:${v('none','x mandatory')}`),
 'Number Ticker':b('更新数字','count')+'<output>1,250</output>',
 'Hold to Confirm':'<button class="hold">长按 1 秒确认</button>'
 }
 if(t in motion)return motion[t]+(motion[t].includes('"move"')?row((t==='Stagger'?tiles:[box(t==='Origin-Aware Motion'?'复制　移动　收藏':'✦','background:var(--soft);padding:16px;border-radius:12px')]).join(''),'margin-top:20px;justify-content:center;flex-wrap:wrap'):'')
 return {
 'Button Hierarchy':row(b('取消')+b('保存修改'),on?'--control:#405cd1':''),
 'Touch Target':`<button data-act="toggle" style="padding:${v(1,16)}px;border:1px dashed">＋</button>　${v('紧凑','扩大热区')}`,
 'Empty State':on?'暂无项目<br>'+b('创建项目'):'项目 01　'+b('移除'),
 'Inline Validation':input('type="email" required placeholder="输入邮箱" data-live="email"')+'<output></output>',
 'Skeleton':v(sample,'<div class="skeleton"></div>')+b(on?'加载内容':'重新加载'),
 'Popover vs. Tooltip':b('ⓘ 项目权限')+box(on?'仅成员可读 '+b('修改'):'权限说明','background:var(--soft);padding:12px'),
 'Modal vs. Drawer':b('打开面板','modal'),
 'Tabs vs. Segmented':row(tabs,on?'background:var(--soft);border-radius:24px;padding:4px':'border-bottom:1px solid var(--line)')+output,
 'Switch vs. Checkbox':`<label><input type="checkbox" class="${on?'switcher':''}"> 接收更新</label>`,
 'Command Palette':input('placeholder="搜索命令" data-live="filter"')+box(['新建文件','复制链接','切换主题'].map(x=>b(x,'command')).join(''))+'<output></output>',
 'Bento Grid':box(tiles.join(''),`display:grid;gap:8px;grid-template-columns:${v('1fr 1fr','2fr 1fr')}`),
 'Progressive Disclosure':field+more,
 'Combobox':input('list="cities" placeholder="输入城市"')+'<datalist id="cities"><option>上海</option><option>北京</option><option>深圳</option></datalist>',
 'Input Affix':row((on?'¥':'')+input('type="number" placeholder="预算"')+(on?'元':'')),
 'Split Button':b('导出','command')+b('⌄')+(on?box(b('PNG','command')+b('SVG','command')):'')+'<output></output>',
 'Breadcrumb':b('工作区','command')+' / '+b('素材','command')+' / 封面<output></output>',
 'Step Indicator':v('① 资料 → ② 确认','✓ 资料 → ❷ 确认')+'<br>'+b(v('下一步','上一步')),
 'Selection Card':row(['基础版','专业版'].map((x,i)=>`<label class="choice"><input type="radio" name="plan" ${i?'':'checked'}>${x}</label>`).join('')),
 'OTP Input':input('inputmode="numeric" maxlength="6" data-live="otp" placeholder="000000" style="letter-spacing:12px;font-size:21px"'),
 'Inline Edit':input('value="我的项目" readonly')+b('编辑','edit'),
 'Secret Field':input('value="Example42" type="password"')+b('显示','secret'),
 'Range Slider':input('type="range" data-live="range"')+'<output>50%</output>',
 'Dropzone':'<label class="choice">拖入文件或点击选择'+input('type="file" data-live="file"')+'</label><output></output>',
 'Split Pane':input('type="range" data-live="pane"')+row('<b style="background:var(--soft);width:50%;padding:14px">目录</b>正文'),
 'Character Counter':input('maxlength="30" placeholder="输入标题" data-live="length"')+'<output>0 / 30</output>',
 'Prompt Composer':field+b('发送','send')+'<output></output>',
 'Streaming Text':b('生成文本','stream')+'<output></output>',
 'Thinking Disclosure':'<details><summary>处理过程 · 2 步</summary>整理文档 → 提取摘要</details>'+txt,
 'Citation Pill':txt+b('[1]')+(on?box('来源 01 · 设计系统手册，第 8 页'):''),
 'Slash Command':input('placeholder="输入 /" data-live="slash"')+'<div hidden>'+b('/总结','suggest')+b('/翻译','suggest')+'</div>',
 'Diff View':v('保存','<del style="color:#ce5142">保存</del>　<ins style="color:var(--green)">保存草稿</ins>'),
 'Undo Toast':on?'已移除草稿　'+b('撤销'):'我的草稿　'+b('删除'),
 'Suggested Prompts':b('总结这份报告','suggest')+b('提取要点','suggest')+field,
 'Tool Call Steps':b('运行示例','load')+'<output>读取 → 整理 → 完成</output>',
 'Context Chips':b('简报.pdf ×','remove')+b('文档.md ×','remove')+field,
 'Approval Gate':on?'分享给 3 位成员？（模拟）<br>'+b('取消')+b('确认分享','command')+'<output></output>':b('分享文档'),
 'Structured Output':v('{"name":"Studio","count":8}','项目　Studio<hr>数量　8'),
 'Ghost Text':input('placeholder="输入「设」后按 Tab" data-live="ghost"')+'<output></output>',
 'Response Versions':v('1 / 2　'+txt,'2 / 2　用交互展示设计原则。')+b(v('下一版','上一版')),
 'Voice Input':v(b('模拟录音','record'),'<p>模拟转写结果</p>'+input('value="整理今天的会议记录"')+b('重新录制')),
 'Selection Toolbar':'<p class="selectable">选中这段文字来显示工具栏。</p><div hidden>'+b('加粗','bold')+b('高亮','highlight')+'</div>'
 }[t]
}
function mount(term){
 const root=document.querySelector('#term-detail'), stage=root.querySelector('.playground'), card=root.querySelector('.live')
 const $=s=>card.querySelector(s)
 let on=!['voice-input','destructive-action','undo-toast','approval-gate'].includes(term.id), timer, expanded=false
 const edge=term.id==='edge-fade'
 function draw(){
 clearInterval(timer)
 stage.dataset.on=on
 stage.querySelectorAll('[data-state]').forEach(x=>{x.classList.toggle('active',x.dataset.state===String(on)||!x.previousElementSibling&&!x.nextElementSibling);x.setAttribute('aria-pressed',x.classList.contains('active'))})
 card.innerHTML=specimen(term,on)
 const strip=$('.chip-scroll')
 if(strip){
 const fade=()=>strip.style.maskImage=on&&strip.scrollLeft+strip.clientWidth<strip.scrollWidth-1?'linear-gradient(90deg,black calc(100% - 56px),transparent)':'none'
 strip.onscroll=fade; fade()
 const observer=new ResizeObserver(()=>{if(strip.isConnected)fade();else observer.disconnect()});observer.observe(strip)
 strip.firstChild.classList.add('picked')
 let drag
 strip.onpointerdown=e=>{if(e.pointerType==='mouse')drag=[e.clientX,strip.scrollLeft]}
 strip.onpointermove=e=>{if(drag&&e.buttons){strip.scrollLeft=drag[1]+drag[0]-e.clientX;if(Math.abs(e.clientX-drag[0])>4)strip.setPointerCapture(e.pointerId)}}
 strip.onpointerup=strip.onpointercancel=()=>drag=null
 strip.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){const x=strip.scrollLeft;strip.scrollLeft+=e.deltaY;if(x!==strip.scrollLeft)e.preventDefault()}}
 }
 const file=$('[type=file]')
 if(file){file.parentElement.ondragover=e=>e.preventDefault();file.parentElement.ondrop=e=>{e.preventDefault();$('output').textContent=e.dataTransfer.files[0]?.name||''}}
 const lift=$('.lift')
 if(lift){lift.draggable=false;lift.onpointerdown=e=>{lift.setPointerCapture(e.pointerId);lift.onpointermove=m=>lift.style.transform=`translate(${m.clientX-e.clientX}px,${m.clientY-e.clientY}px) scale(${on?1.06:1})`};lift.onlostpointercapture=()=>{lift.onpointermove=null;lift.style.transform=''}}
 const hold=$('.hold')
 if(hold){
 const stop=()=>{clearInterval(timer);hold.style.background=''}
 const start=()=>{stop();let i=0;timer=setInterval(()=>{i+=5;hold.style.background=`linear-gradient(90deg,#75bd97 ${i}%,var(--soft) 0)`;if(i===100){stop();hold.textContent='已确认 ✓'}},50)}
 hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);start()};hold.onlostpointercapture=hold.onblur=hold.onkeyup=stop;hold.onkeydown=e=>{if(!e.repeat&&[' ','Enter'].includes(e.key))start()}
 }
 }
 stage.querySelectorAll('[data-state]').forEach(x=>x.onclick=()=>{on=x.dataset.state==='true'&&!['voice-input','destructive-action','undo-toast','approval-gate'].includes(term.id);if(edge){stage.dataset.on=on;$('.chip-scroll').onscroll();stage.querySelectorAll('[data-state]').forEach(y=>{y.classList.toggle('active',y===x);y.setAttribute('aria-pressed',y===x)})}else draw()})
 card.oninput=e=>{
 const a=e.target,s=a.value,o=$('output')
 switch(a.dataset.live){
 case 'email':o.textContent=a.validity.valid?'✓ 邮箱格式正确':'请输入完整邮箱地址';break
 case 'filter':card.querySelectorAll('button').forEach(x=>x.hidden=!x.textContent.includes(s));break
 case 'otp':a.value=s.replace(/\D/g,'');break
 case 'range':o.textContent=s+'%';break
 case 'file':o.textContent=a.files[0]?.name||'';break
 case 'pane':$('b').style.width=s+'%';break
 case 'length':o.textContent=s.length+' / 30';break
 case 'slash':$('div').hidden=!s.startsWith('/');break
 case 'ghost':o.textContent=s==='设'?'设计系统 ⇥':'';break
 }
 }
 card.onkeydown=e=>{if(e.key==='Tab'&&e.target.dataset.live==='ghost'&&e.target.value==='设'){e.preventDefault();e.target.value='设计系统';$('output').textContent=''}}
 card.onmouseup=card.onkeyup=()=>{if($('.selectable')&&String(getSelection()).trim())$('div').hidden=false}
 card.onclick=e=>{
 const a=e.target.closest('button');if(!a)return
 const i=$('input'),o=$('output'),label=a.textContent
 switch(a.dataset.act){
 case 'toggle':on=!on;draw();break
 case 'delete':card.textContent='草稿已删除';break
 case 'chip':case 'tab':card.querySelectorAll('button').forEach(x=>x.classList.toggle('picked',x===a));if(o)o.textContent=label+' · '+(['草稿','待审核','已发布'].indexOf(label)+2)+' 件作品';break
 case 'move':{
 const id=term.id
 expanded=!expanded
 ;[...a.nextElementSibling.children].forEach((x,n)=>{
 let frames={
 easing:[{transform:'translateX(-85px)'},{transform:'translateX(85px)'}],
 'directional-motion':[{transform:`translateX(${on?90:0}px)`,opacity:0},{transform:'none',opacity:1}],
 spring:[{transform:'scale(.3)'},{transform:`scale(${on?1.35:1})`},{transform:'scale(1)'}],
 stagger:[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],
 'shared-element':[{transform:'scale(1)'},{transform:`scale(${on?1.7:1.1})`}],
 'origin-aware-motion':[{transform:'scale(0)'},{transform:'scale(1)'}],
 'exit-motion':[{opacity:1},{opacity:0,transform:`translateY(${on?-24:0}px)`}]
 }[id]
 x.style.transformOrigin=on?'top left':'center'
 if(id==='shared-element'){x.style.transformOrigin='center';if(!expanded)frames.reverse()}
 x.getAnimations().forEach(m=>m.cancel())
 x.animate(frames,{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:id==='easing'?1100:500,easing:on?'cubic-bezier(.18,.8,.24,1)':'linear',delay:on?n*110:0,fill:'both'})
 });break}
 case 'load':a.disabled=true;a.textContent=o?'正在读取…':'提交中…';setTimeout(()=>{a.disabled=false;a.textContent='完成 ✓';if(o)o.textContent='✓ 已读取　✓ 已整理'},1100);break
 case 'count':case 'stream':{
 clearInterval(timer);let n=0;const str='设计系统可以帮助团队复用一致的界面与交互。'
 if(label==='停止'){a.textContent='重新生成';break}
 if(a.dataset.act==='stream')a.textContent='停止'
 timer=setInterval(()=>{n++;o.textContent=a.dataset.act==='count'?(1250+n*26).toLocaleString():str.slice(0,n);if(n===str.length||!a.isConnected){clearInterval(timer);if(a.dataset.act==='stream')a.textContent='重新生成'}},on?85:5);break}
 case 'modal':{const d=document.createElement('dialog');if(on)d.style.cssText='margin-right:0;height:100%;max-height:none;border-radius:0';d.innerHTML='<h3>项目详情</h3><form method="dialog"><button class="secondary">关闭</button></form>';card.append(d);d.onclose=()=>d.remove();d.showModal();break}
 case 'command':o.textContent='已选择 · '+label;break
 case 'edit':i.readOnly=!i.readOnly;a.textContent=i.readOnly?'编辑':'保存';i.focus();break
 case 'secret':i.type=i.type==='password'?'text':'password';a.textContent=i.type==='password'?'显示':'隐藏';break
 case 'send':o.textContent=i.value?'已发送 · '+i.value:'请先输入内容';break
 case 'suggest':i.value=label;i.focus();if(label.startsWith('/'))a.parentElement.hidden=true;break
 case 'remove':a.remove();break
 case 'record':a.textContent='录音中…';setTimeout(()=>{if(a.isConnected){on=true;draw()}},1200);break
 case 'bold':case 'highlight':$('.selectable').style.cssText=a.dataset.act==='bold'?'font-weight:bold':'background:#ffdb75;color:#222';$('div').hidden=true
 }
 }
 draw()
}
function termDetail(term){
 const [a,b]=({'edge-fade':['硬裁切','边缘渐隐'],'modal-vs-drawer':['对话框','抽屉'],'easing':['线性','缓动'],'divider-vs-space':['分隔线','留白'],'tabs-vs-segmented':['标签页','分段'],'switch-vs-checkbox':['复选框','开关']})[term.id]||['对照',term.translation]
 const compare=!['voice-input','destructive-action','undo-toast','approval-gate','empty-state','step-indicator','response-versions'].includes(term.id)&&specimen(term,true)!==specimen(term,false)||['edge-fade','drag-lift','easing','spring','stagger','shared-element','origin-aware-motion','directional-motion','exit-motion','number-ticker','streaming-text'].includes(term.id)
 return `<div class="playground"><div class="mode-switch">${compare? `<button data-state="false">${a}</button><button data-state="true">${b}</button>`:'<button data-state="true">↻ 重置演示</button>'}</div><div class="live"></div><small>${term.id==='edge-fade'?'56px mask-image · 横向滚动查看效果':term.term+'　·　'+(compare?'切换查看效果':'操作上方示例')}</small></div>
 <div class="lex"><h2>${term.translation} <small>${safe(term.term)}</small></h2><p>${safe(term.summary)}</p><hr><div class="prompt-box-head"><span>给 AI 的提示词</span><button class="secondary" id="copy-term">${icon} 复制</button></div><p>${safe(term.prompt)}</p><button class="secondary" id="use-term">在 Agent 中使用 ↗</button></div>`
}export function vocabulary() {
  return '<div class="reference-toolbar vocab-toolbar"><div class="vocab-jump"><span class="jump-label">跳转到</span><div class="filter-track" id="term-categories" aria-label="词汇分类">' +
    termCategories.map((name,index) => '<button class="filter-chip' + (index === 0 ? ' active' : '') + '" data-term-category="' + safe(name) + '" aria-pressed="' + (index === 0) + '">' + safe(name) + '</button>').join('') +
    '</div></div><label class="catalog-search">' + '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="term-query" type="search" placeholder="过滤术语…" aria-label="搜索设计词汇"></label></div>' +
    '<div class="vocab-explorer"><aside class="term-index"><div class="term-index-header"><div class="term-columns"><span>英文术语</span><span>中文释义</span></div><small id="term-count">105 TERMS</small></div><div class="term-list" id="term-list"></div></aside><section id="term-detail" class="detail-panel vocab-detail"></section></div>';
}

export function bindVocabulary() {
  let category = '全部';
  let query = '';
  let selected = new URLSearchParams(location.hash.split('?')[1]).get('term') || 'edge-fade';
  function render() {
    const matching = designTerms.filter(term =>
      (category === '全部' || termGroup(term) === category) &&
      (term.term + ' ' + term.translation + ' ' + term.summary).toLowerCase().includes(query)
    );
    if (!matching.some(term => term.id === selected)) selected = matching[0]?.id || '';
    document.querySelectorAll('[data-term-category]').forEach(button => {
      const active = button.dataset.termCategory === category;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    document.querySelector('#term-count').textContent = matching.length + ' TERMS';
    document.querySelector('#term-list').innerHTML = matching.map(term => termItem(term,term.id === selected)).join('') || '<p class="empty-index">没有匹配的词汇。</p>';
    const term = designTerms.find(item => item.id === selected);
    if (term) {
      document.querySelector('#term-detail').innerHTML = termDetail(term);
      mount(term);
      history.replaceState(null,'','#vocabulary?term='+selected);
      const active=document.querySelector('.term-item.active'),list=active.parentElement;
      list.scrollTop=active.offsetTop-list.clientHeight/2+active.offsetHeight/2;
      list.scrollLeft=active.offsetLeft-list.clientWidth/2+active.offsetWidth/2;
      document.querySelector('#copy-term').onclick = async () => {
        try { await navigator.clipboard.writeText(term.prompt); document.querySelector('#copy-term').textContent = '已复制'; }
        catch { document.querySelector('#copy-term').textContent = '剪贴板不可用'; }
      };
      document.querySelector('#use-term').onclick = () => {
        sessionStorage.setItem('form-agent-prefill',term.prompt);
        location.hash = 'agent';
      };
    } else {
      document.querySelector('#term-detail').innerHTML = '<div class="empty-results">选择一个词汇查看说明和提示词。</div>';
    }
    document.querySelectorAll('[data-term]').forEach(button => button.onclick = () => { selected = button.dataset.term; render(); document.querySelector(".term-item.active")?.focus({preventScroll:true}); });
  }
  document.querySelectorAll('[data-term-category]').forEach(button => button.onclick = () => { category = button.dataset.termCategory; render(); });
  document.querySelector('#term-query').oninput = event => { query = event.target.value.trim().toLowerCase(); render(); };
  render();
}

const inspirationCategories = ['全部','内容与层级','设计到代码','响应式适配','真实上下文','AI 协作'];
const inspirationItems = [
  {
    id:'content-first',term:'内容先行',translation:'Content-first layout',category:'内容与层级',
    summary:'先把接近真实长度的标题、数据和说明放进界面，再安排留白、卡片尺寸与信息顺序。',
    scenarios:'数据概览、项目列表、商品详情、通知中心',
    points:['用真实文案长度验证换行与截断。','让最重要的数据先被看到。','用状态和操作说明内容，而不是增加装饰。'],
    prompt:'请先根据真实内容长度确定信息层级和组件尺寸。优先展示标题、关键数据与下一步操作，检查窄屏换行、长名称和空值状态；避免用占位文案决定布局。',
    caption:'真实内容决定布局密度与阅读顺序。'
  },
  {
    id:'token-loop',term:'令牌闭环',translation:'Design tokens in sync',category:'设计到代码',
    summary:'把颜色、间距、字号、圆角等视觉规则收敛到可复用令牌，让预览和组件沿用同一套变量。',
    scenarios:'多页面产品、主题切换、组件库、设计系统升级',
    points:['为语义命名：表面、正文、强调色、边框。','通过变量统一浅色与深色主题。','先改令牌，再检查所有引用它的组件。'],
    prompt:'请把当前界面使用的颜色、字体、间距和圆角整理为语义化设计令牌。组件引用同一组变量，提供浅色和深色值，并预览令牌变化对按钮、卡片与正文的影响。',
    caption:'切换主题，观察同一组件沿用令牌变化。'
  },
  {
    id:'responsive-variants',term:'响应式变体',translation:'Responsive variants',category:'响应式适配',
    summary:'在同一内容和组件基础上检查桌面、平板与手机形态，优先调整布局关系和信息密度。',
    scenarios:'仪表盘、导航、筛选栏、复杂表格、卡片列表',
    points:['先确认窄屏最重要的任务。','需要时把横向导航改为滚动条或菜单。','检查触控尺寸、文本换行与横向溢出。'],
    prompt:'请基于同一套组件生成桌面、平板和手机三种布局。保持核心内容与交互一致，按宽度调整排列、间距和导航方式；逐个检查文本换行、触控目标和横向溢出。',
    caption:'在不同视口间切换，保持内容与操作连贯。'
  },
  {
    id:'real-context',term:'真实上下文',translation:'Design with real context',category:'真实上下文',
    summary:'用实际数据、内容和使用状态验证界面，而不是只看静态的空白模板。',
    scenarios:'内容管理、分析看板、搜索结果、订单与任务流',
    points:['同时考虑有数据、空数据与加载状态。','使用接近生产环境的名称、数量和图片比例。','让反馈文案解释当前状态和可执行动作。'],
    prompt:'请使用贴近当前产品的真实数据和状态设计界面。补齐有内容、空状态和加载反馈，说明每种状态下用户能做什么，并检查长标题、异常数值与缺失图片时的布局。',
    caption:'对照有内容与空状态，检查信息是否仍然清楚。'
  },
  {
    id:'agent-variants',term:'重复工作交给 Agent',translation:'Delegate routine variants',category:'AI 协作',
    summary:'让 Agent 先生成重复的尺寸、主题和状态变体；设计者负责判断取舍、品牌语气和最终层级。',
    scenarios:'多尺寸页面、主题扩展、状态覆盖、批量组件整理',
    points:['给出已有组件和令牌作为边界。','一次指定需要的变体与验收条件。','审阅差异，再决定采纳或继续调整。'],
    prompt:'请使用现有组件和设计令牌生成桌面、移动端、浅色和深色变体。保留核心信息层级，列出每个变体的结构差异，并标出需要人工确认的视觉决策。',
    caption:'先批量生成常见变体，再逐项审阅差异。'
  },
  {
    id:'readable-layers',term:'可读的界面结构',translation:'Readable canvas layers',category:'设计到代码',
    summary:'按语义命名并分组界面区域，让团队和 Agent 都能定位要修改的组件及其关联状态。',
    scenarios:'大型页面、交接协作、复用组件、Agent 辅助修改',
    points:['按页面区域、内容和操作分组。','使用具体名称代替“矩形 12”等默认图层名。','修改局部后复查相邻组件与状态。'],
    prompt:'请把界面按语义区域命名和分组，例如顶部导航、主内容、统计卡片和操作栏。保持可复用组件边界清楚；修改目标区域时，检查相关状态和响应式布局。',
    caption:'选择一个语义图层，观察对应区域被定位。'
  }
];

function inspirationItem(item,selected) {
  return '<button class="term-item inspiration-item' + (selected ? ' active' : '') + '" data-inspiration="' + safe(item.id) + '" aria-pressed="' + String(selected) + '">' +
    '<span class="term-name">' + safe(item.term) + '</span><span class="term-translation">' + safe(item.category) + ' · ' + safe(item.translation) + '</span></button>';
}

function inspirationPreview(item) {
  switch(item.id) {
    case 'content-first': return '<div class="inspo-preview-card content-preview"><div class="inspo-card-top"><span class="inspo-avatar">N</span><span><b>Northstar Studio</b><small>工作区 · 今天更新</small></span><span class="inspo-live-dot">●</span></div><div class="content-stat"><small id="content-stat-label">本周完成的设计任务</small><strong id="content-stat-value">18 <i>项</i></strong><span id="content-stat-note">比上周多完成 4 项</span></div><div class="content-spark"><i style="height:28%"></i><i style="height:44%"></i><i style="height:37%"></i><i style="height:66%"></i><i style="height:56%"></i><i style="height:87%"></i><i style="height:72%"></i><i style="height:100%"></i></div><div class="inspo-card-bottom"><span>最近一次更新</span><b>首页改版 · 10:42</b></div></div><button class="secondary inspo-inline-action" data-content-toggle aria-pressed="false">切换占位文案</button>';
    case 'token-loop': return '<div class="token-preview" id="token-preview" data-theme="light"><div class="inspo-card-top"><span class="token-mark">F</span><span><b>设计系统</b><small>同一组件 · 双主题令牌</small></span><span class="token-status">● 已同步</span></div><div class="token-content"><small>本月活跃项目</small><strong>1,284</strong><p>所有页面共用 surface、text 和 accent 令牌。</p></div><div class="token-swatches"><i></i><i></i><i></i><span>Surface　Text　Accent</span></div><button class="token-cta">打开项目 <span>↗</span></button></div><div class="inspo-control-row"><button class="filter-chip active" data-token-mode="light" aria-pressed="true">浅色主题</button><button class="filter-chip" data-token-mode="dark" aria-pressed="false">深色主题</button></div>';
    case 'responsive-variants': return '<div class="responsive-frame" id="responsive-frame" data-size="desktop"><div class="responsive-app"><div class="responsive-nav"><b>Northstar</b><span>工作区</span><span>项目</span><span>团队</span><i>Lin</i></div><div class="responsive-body"><div><small>MONDAY, 14 DEC</small><h3>早上好，Lin</h3><p>这是你的团队本周概况。</p></div><button class="responsive-action">＋ 新建项目</button><div class="responsive-metrics"><div><small>活跃项目</small><b>12</b><span>↑ 2 本周新增</span></div><div><small>待处理任务</small><b>08</b><span>3 项今天到期</span></div><div><small>团队成员</small><b>06</b><span>最近活跃 4 人</span></div></div></div></div></div><div class="inspo-control-row"><button class="filter-chip active" data-inspo-size="desktop" aria-pressed="true">桌面</button><button class="filter-chip" data-inspo-size="tablet" aria-pressed="false">平板</button><button class="filter-chip" data-inspo-size="mobile" aria-pressed="false">手机</button></div>';
    case 'real-context': return '<div class="state-preview" id="state-preview" data-state="ready"><div class="inspo-card-top"><span class="inspo-avatar">C</span><span><b>内容库</b><small>更新于 10 分钟前</small></span><span class="state-badge">已同步</span></div><div class="state-ready-content"><div class="state-row"><span class="state-thumb thumb-blue">A</span><span><b>春季品牌手册</b><small>版本 4 · 由 Lin 更新</small></span><strong>12 页</strong></div><div class="state-row"><span class="state-thumb thumb-green">P</span><span><b>产品发布计划</b><small>版本 2 · 由 Mei 更新</small></span><strong>8 页</strong></div></div><div class="state-empty-content"><span class="empty-art">⌕</span><b>还没有匹配内容</b><small>调整筛选条件，或新建一个内容集合。</small><button>新建内容集合</button></div><div class="state-preview-foot">实际数据、空状态与下一步操作</div></div><div class="inspo-control-row"><button class="filter-chip active" data-state-preview="ready" aria-pressed="true">有内容</button><button class="filter-chip" data-state-preview="empty" aria-pressed="false">空状态</button></div>';
    case 'agent-variants': return '<div class="variant-preview"><div class="inspo-card-top"><span><b>界面变体任务</b><small>基于现有组件与令牌</small></span><span class="state-badge">待审阅</span></div><div class="variant-base"><span class="variant-icon">▦</span><span><b>团队数据面板</b><small>基础组件 · 浅色 · 桌面端</small></span><span>✓</span></div><div class="variant-results" data-variant-results hidden><div><b>手机端</b><small>侧栏折叠为底部导航</small></div><div><b>深色主题</b><small>使用现有暗色令牌</small></div><div><b>加载状态</b><small>添加统计卡骨架屏</small></div></div><button class="primary inspo-inline-action" data-variants-toggle aria-expanded="false">生成 3 个待审阅变体</button></div>';
    default: return '<div class="layers-preview"><div class="layers-tree"><small>页面结构</small><button class="active" data-layer-focus="hero"><span>⌄</span>主内容区</button><button data-layer-focus="stats"><span>▦</span>统计卡片</button><button data-layer-focus="list"><span>☷</span>最近项目</button></div><div class="layers-canvas" id="layers-canvas" data-focus="hero"><div class="layer-section" data-layer-section="hero"><small>WORKSPACE / OVERVIEW</small><b>Northstar Studio</b><span>本周项目与团队活动</span></div><div class="layer-section layer-stats" data-layer-section="stats"><i>活跃项目　<b>12</b></i><i>待处理　<b>08</b></i></div><div class="layer-section layer-list" data-layer-section="list"><span>最近项目</span><b>品牌系统更新　 ↗</b><b>移动端原型　 ↗</b></div></div></div>';
  }
}

function inspirationDetail(item) {
  return '<div class="playground inspo-playground"><div class="inspo-stage" id="inspo-stage">' + inspirationPreview(item) + '</div><small>' + safe(item.caption) + '</small></div>' +
    '<div class="lex inspo-lex"><h2>' + safe(item.term) + ' <small>' + safe(item.translation) + '</small></h2><p>' + safe(item.summary) + '</p>' +
    '<div class="inspo-notes"><div><span>适用场景</span><p>' + safe(item.scenarios) + '</p></div><div><span>实践要点</span><ul>' + item.points.map(point => '<li>' + safe(point) + '</li>').join('') + '</ul></div></div>' +
    '<hr><div class="prompt-box-head"><span>给 Agent 的实践提示词</span><button class="secondary" id="copy-inspiration">' + icon + ' 复制</button></div><p>' + safe(item.prompt) + '</p><button class="secondary" id="use-inspiration">在 Agent 中使用 ↗</button></div>';
}

export function inspiration() {
  return '<div class="reference-toolbar vocab-toolbar inspo-toolbar"><div class="vocab-jump"><span class="jump-label">分类</span><div class="filter-track" id="inspiration-categories" aria-label="灵感分类">' +
    inspirationCategories.map((name,index) => '<button class="filter-chip' + (index === 0 ? ' active' : '') + '" data-inspiration-category="' + safe(name) + '" aria-pressed="' + (index === 0) + '">' + safe(name) + '</button>').join('') +
    '</div></div><label class="catalog-search"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="inspiration-query" type="search" placeholder="筛选设计方法…" aria-label="搜索设计灵感"></label></div>' +
    '<div class="inspo-explorer"><aside class="term-index inspo-index"><div class="term-index-header"><div class="term-columns"><span>设计方法</span><span>类别</span></div><small id="inspiration-count">06 METHODS</small></div><div class="term-list" id="inspiration-list"></div></aside><section id="inspiration-detail" class="detail-panel inspo-detail"></section></div>';
}

export function bindInspiration() {
  let category = '全部';
  let query = '';
  let selected = new URLSearchParams(location.hash.split('?')[1]).get('tip') || 'content-first';
  function render() {
    const matching = inspirationItems.filter(item => (category === '全部' || item.category === category) &&
      (item.term + ' ' + item.translation + ' ' + item.category + ' ' + item.summary + ' ' + item.scenarios).toLowerCase().includes(query));
    if (!matching.some(item => item.id === selected)) selected = matching[0]?.id || '';
    document.querySelectorAll('[data-inspiration-category]').forEach(button => {
      const active = button.dataset.inspirationCategory === category;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    document.querySelector('#inspiration-count').textContent = String(matching.length).padStart(2,'0') + ' METHODS';
    document.querySelector('#inspiration-list').innerHTML = matching.map(item => inspirationItem(item,item.id === selected)).join('') || '<p class="empty-index">没有匹配的设计方法。</p>';
    const item = inspirationItems.find(entry => entry.id === selected);
    if (!item) { document.querySelector('#inspiration-detail').innerHTML = '<div class="empty-results">选择一个设计方法查看示例。</div>'; return; }
    document.querySelector('#inspiration-detail').innerHTML = inspirationDetail(item);
    history.replaceState(null,'','#inspiration?tip='+selected);
    document.querySelector('#copy-inspiration').onclick = async () => {
      try { await navigator.clipboard.writeText(item.prompt); document.querySelector('#copy-inspiration').textContent = '已复制'; }
      catch { document.querySelector('#copy-inspiration').textContent = '剪贴板不可用'; }
    };
    document.querySelector('#use-inspiration').onclick = () => { sessionStorage.setItem('form-agent-prefill',item.prompt); location.hash = 'agent'; };
    const demo = document.querySelector('#inspo-stage');
    demo.querySelector('[data-content-toggle]')?.addEventListener('click',event=>{
      const showingPlaceholder=event.currentTarget.getAttribute('aria-pressed')!=='true';
      event.currentTarget.setAttribute('aria-pressed',String(showingPlaceholder));
      event.currentTarget.textContent=showingPlaceholder?'恢复真实文案':'切换占位文案';
      demo.querySelector('#content-stat-label').textContent=showingPlaceholder?'本周指标':'本周完成的设计任务';
      demo.querySelector('#content-stat-value').innerHTML=showingPlaceholder?'00 <i>—</i>':'18 <i>项</i>';
      demo.querySelector('#content-stat-note').textContent=showingPlaceholder?'添加内容后显示趋势':'比上周多完成 4 项';
    });
    demo.querySelectorAll('[data-token-mode]').forEach(button=>button.onclick=()=>{
      demo.querySelector('#token-preview').dataset.theme=button.dataset.tokenMode;
      demo.querySelectorAll('[data-token-mode]').forEach(chip=>{const active=chip===button;chip.classList.toggle('active',active);chip.setAttribute('aria-pressed',String(active));});
    });
    demo.querySelectorAll('[data-inspo-size]').forEach(button=>button.onclick=()=>{
      demo.querySelector('#responsive-frame').dataset.size=button.dataset.inspoSize;
      demo.querySelectorAll('[data-inspo-size]').forEach(chip=>{const active=chip===button;chip.classList.toggle('active',active);chip.setAttribute('aria-pressed',String(active));});
    });
    demo.querySelectorAll('[data-state-preview]').forEach(button=>button.onclick=()=>{
      demo.querySelector('#state-preview').dataset.state=button.dataset.statePreview;
      demo.querySelectorAll('[data-state-preview]').forEach(chip=>{const active=chip===button;chip.classList.toggle('active',active);chip.setAttribute('aria-pressed',String(active));});
    });
    demo.querySelector('[data-variants-toggle]')?.addEventListener('click',event=>{
      const show=event.currentTarget.getAttribute('aria-expanded')!=='true';
      event.currentTarget.setAttribute('aria-expanded',String(show));
      event.currentTarget.textContent=show?'收起待审阅变体':'生成 3 个待审阅变体';
      demo.querySelector('[data-variant-results]').hidden=!show;
    });
    demo.querySelectorAll('[data-layer-focus]').forEach(button=>button.onclick=()=>{
      demo.querySelector('#layers-canvas').dataset.focus=button.dataset.layerFocus;
      demo.querySelectorAll('[data-layer-focus]').forEach(layer=>layer.classList.toggle('active',layer===button));
    });
    document.querySelectorAll('[data-inspiration]').forEach(button=>button.onclick=()=>{selected=button.dataset.inspiration;render();document.querySelector('.inspiration-item.active')?.focus({preventScroll:true});});
  }
  document.querySelectorAll('[data-inspiration-category]').forEach(button=>button.onclick=()=>{category=button.dataset.inspirationCategory;render();});
  document.querySelector('#inspiration-query').oninput=event=>{query=event.target.value.trim().toLowerCase();render();};
  render();
}
