import { visualStyles, designTerms } from './reference-content.js';
import { stringersCategoryCounts, stringersStyles } from './style-catalog.js';
import { escapeHtml } from './library.js';

const categories = ['全部', ...Object.keys(stringersCategoryCounts)];
const termCategories = ['全部','间距布局','文字排版','色彩状态','组件细节','层次滚动','动效','交互模式','AI 交互'];
const termGroup = term=>term.group || termCategories[1+[10,22,30,42,51,64,89].filter(i=>term.index>i).length];
const vocabularyScenes = ['全部','网站','移动端 App','UI 组件','数据可视化','品牌与视觉','AI 产品'];
const defaultScenesByDomain = {
  '布局与排版':['网站','移动端 App','UI 组件','数据可视化','品牌与视觉'],
  '色彩与状态':['网站','移动端 App','UI 组件','数据可视化','品牌与视觉'],
  '组件与层次':['网站','移动端 App','UI 组件','数据可视化'],
  '动效':['网站','移动端 App','UI 组件'],
  '交互模式':['网站','移动端 App','UI 组件'],
  'AI 交互':['网站','移动端 App','UI 组件','AI 产品']
};
const extraScenesByTerm = {
  marquee:['网站','移动端 App'], 'text-scramble':['网站','移动端 App'], 'magnetic-button':['网站','UI 组件'],
  parallax:['网站','移动端 App'], 'sticky-scroll':['网站','移动端 App'], 'horizontal-scroll':['网站','移动端 App'],
  'text-reveal':['网站','移动端 App'], 'motion-rhythm':['网站','移动端 App'], 'motion-weight':['网站','移动端 App'],
  'follow-through':['网站','移动端 App'], 'immediate-feedback':['网站','移动端 App'], rebound:['网站','移动端 App'],
  'sparkline':['数据可视化'], 'segmented-bar':['数据可视化'], 'number-ticker':['数据可视化'],
  'tabular-numbers':['数据可视化'], 'digit-grouping':['数据可视化'], 'key-value-alignment':['数据可视化'],
  'semantic-color':['数据可视化'], 'status-dot':['数据可视化'], 'empty-state':['数据可视化'],
  hierarchy:['数据可视化','品牌与视觉'], 'font-weight':['品牌与视觉'], tracking:['品牌与视觉'],
  'text-balance':['品牌与视觉'], 'contrast':['品牌与视觉'], accent:['品牌与视觉'], 'tint-shade':['品牌与视觉'],
  'streaming-text':['AI 产品'], 'prompt-composer':['AI 产品'], 'thinking-disclosure':['AI 产品'],
  'citation-pill':['AI 产品'], 'slash-command':['AI 产品'], 'diff-view':['AI 产品'], 'tool-call-steps':['AI 产品'],
  'context-chips':['AI 产品'], 'approval-gate':['AI 产品'], 'structured-output':['AI 产品'], 'response-versions':['AI 产品']
};
const scenesForTerm = term => [...new Set([...(defaultScenesByDomain[term.category] || ['网站','移动端 App','UI 组件']), ...(extraScenesByTerm[term.id] || [])])];
const icon = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H4v12"/></svg>';
const safe = value => escapeHtml(String(value));
function readStyleFavorites() {
  try {
    const values = JSON.parse(localStorage.getItem('stringer-style-favorites') || '[]');
    return Array.isArray(values) ? values : [];
  } catch { return []; }
}
function saveStyleFavorites(values) {
  try { localStorage.setItem('stringer-style-favorites',JSON.stringify(values)); }
  catch { /* Favorites remain usable for the current page session. */ }
}
const swatches = colors => colors.map(color => '<i style="--chip:' + color + '" title="' + color + '"></i>').join('');
const modeChip = mode => mode === '浅色' ? 'LIGHT' : 'DARK';

function promptForStyle(item) {
  return `请为当前项目应用「${item.name}」视觉风格，并依据现有组件和设计令牌落地。\n\n风格说明：${item.summary}\n适用方向：${item.reskinFits || item.skeleton}\n视觉关键词：${item.mood}；材质 ${item.material}；字体 ${item.typeface}\n配色：${item.palette.join('、') || item.accent}\n\n请保持内容可读、交互完整，并适配${item.variants.includes('dark') ? '浅色与深色' : item.mode === 'dark' ? '深色' : '浅色'}主题。实现时参考该风格的公开屏幕示例和设计规范：${item.refUrl} ${item.specUrl}`;
}

function styleSwatches(colors) { return `<div class="stringer-swatches">${(colors.length ? colors : ['#f0f1f3']).map(color => `<button type="button" data-copy-color="${safe(color)}" style="--swatch:${safe(color)}" title="复制 ${safe(color)}" aria-label="复制颜色 ${safe(color)}"></button>`).join('')}</div>`; }
function styleImage(item, className = '') { return `<img class="${className}" src="${safe(item.refUrl)}" alt="${safe(item.name)} 四屏移动界面示例" loading="lazy" decoding="async">`; }
function styleMeta(item, index) { return `<div class="stringer-meta"><span>NO. ${String(index + 1).padStart(2, '0')}</span><span class="stringer-mode"><i></i>${item.mode === 'dark' ? '深色' : '浅色'}</span></div>`; }
function styleCard(item, index, featured = false) {
  const cats = item.categories.map(safe).join(' · ');
  return `<article class="stringer-card${featured ? ' stringer-featured' : ''}" data-style-id="${safe(item.id)}">
    <a class="stringer-art" href="#styles?style=${encodeURIComponent(item.id)}" data-style-detail="${safe(item.id)}" aria-label="查看 ${safe(item.name)} 详情">${styleImage(item)}</a>
    <div class="stringer-info">${styleMeta(item, index)}
      <div class="stringer-card-tools"><button class="icon-action" data-style-share="${safe(item.id)}" title="分享链接" aria-label="分享链接">↗</button><button class="icon-action" data-style-favorite="${safe(item.id)}" title="收藏" aria-label="收藏">☆</button></div>
      <h2>${safe(item.name)}</h2><p class="stringer-description">${safe(item.summary)}</p><p class="stringer-categories">${cats}</p>
      <div class="stringer-card-bottom">${styleSwatches(item.palette)}<div class="stringer-actions"><button class="primary" data-style-copy="${safe(item.id)}">${icon} 复制给 AI</button><button class="secondary" data-style-detail="${safe(item.id)}">查看详情 <span aria-hidden="true">→</span></button><button class="stringer-compare" data-style-compare="${safe(item.id)}" aria-pressed="false">对比</button></div></div>
    </div>
  </article>`;
}

export function styleLibrary() {
  const featured = stringersStyles.slice(0, 2);
  return `<section class="stringer-library">
    <header class="stringer-heading"><div><h1>UI 风格</h1><p>301 套高颜值 App 界面 · 挑一套交给 AI 照着做</p></div><a class="stringer-agent-link" href="#agent">▧　把 UI 风格接进你的 AI　<span>给 Agent 安装 ↗</span></a></header>
    <div class="stringer-toolbar"><div class="stringer-category-list" id="style-categories" aria-label="风格分类">${categories.map((name, index) => `<button class="stringer-category${index === 0 ? ' active' : ''}" data-style-category="${safe(name)}" aria-pressed="${index === 0}">${safe(name)} <small>${name === '全部' ? stringersStyles.length : stringersCategoryCounts[name]}</small></button>`).join('')}</div>
      <div class="stringer-filters"><div class="stringer-mode-switch" role="group" aria-label="配色模式">${['全部', '浅色', '深色'].map((label, index) => `<button class="${index === 0 ? 'active' : ''}" data-style-mode="${label}" aria-pressed="${index === 0}">${label === '全部' ? '◉ ' : label === '浅色' ? '○ ' : '● '}${label}</button>`).join('')}</div>
      <label class="stringer-search"><span aria-hidden="true">⌕</span><input id="style-query" type="search" placeholder="搜索风格或色值…" aria-label="搜索风格或色值"><kbd>/</kbd></label></div>
    </div>
    <div class="stringer-featured" id="style-featured">${featured.map((item, index) => styleCard(item, index, true)).join('')}</div>
    <div class="stringer-section-title"><h2>全部风格 <small id="style-count">301 套</small></h2><span id="style-range">03 – 301</span><i></i><p>主屏 + 第二屏并排，一眼看整套是否一致</p></div>
    <div class="stringer-grid" id="style-grid"></div>
    <div class="stringer-compare-dock" id="style-compare-dock" hidden><span><b id="compare-count">0</b> 个风格已选</span><div id="compare-names"></div><button class="secondary" id="compare-copy">复制对比提示词</button><button class="quiet" id="compare-clear" aria-label="清空对比">清空</button></div>
    <dialog class="stringer-detail-dialog" id="style-detail-modal"><button class="detail-close" data-detail-close aria-label="关闭">×</button><div id="style-detail-content"></div></dialog>
  </section>`;
}

export function bindStyleLibrary() {
  let category = '全部', mode = '全部', query = '';
  const favorites = new Set(readStyleFavorites());
  const compared = new Set();
  const grid = document.querySelector('#style-grid');
  const modal = document.querySelector('#style-detail-modal');
  const itemById = id => stringersStyles.find(item => item.id === id);
  const copyText = async text => { await navigator.clipboard.writeText(text); };
  function showDetail(item) {
    if (!item) return;
    document.querySelector('#style-detail-content').innerHTML = `<div class="stringer-detail-image">${styleImage(item)}</div><div class="stringer-detail-info">${styleMeta(item, stringersStyles.indexOf(item))}<p class="stringer-categories">${item.categories.map(safe).join(' · ')}</p><h2>${safe(item.name)}</h2><p>${safe(item.summary)}</p><div class="stringer-detail-spec"><h3>适用场景</h3><p>${safe(item.reskinFits || item.skeleton)}</p><h3>视觉规范</h3><p>${safe(item.description)}</p><h3>配色</h3>${styleSwatches(item.palette)}</div><div class="stringer-actions"><button class="primary" data-style-copy="${safe(item.id)}">${icon} 复制给 AI</button><button class="secondary" data-style-use="${safe(item.id)}">在站内 Agent 中预览 ↗</button><a class="secondary" href="${safe(item.specUrl)}" target="_blank" rel="noopener">查看完整规范 ↗</a></div></div>`;
    modal.showModal();
  }
  function updateFavorites() {
    document.querySelectorAll('[data-style-favorite]').forEach(button => {
      const active = favorites.has(button.dataset.styleFavorite);
      button.classList.toggle('active', active); button.textContent = active ? '★' : '☆'; button.setAttribute('aria-pressed', String(active)); button.title = active ? '取消收藏' : '收藏';
    });
  }
  function updateCompare() {
    const dock = document.querySelector('#style-compare-dock');
    dock.hidden = compared.size === 0;
    document.querySelector('#compare-count').textContent = compared.size;
    document.querySelector('#compare-names').textContent = [...compared].map(id => itemById(id)?.name).filter(Boolean).join(' · ');
    document.querySelectorAll('[data-style-compare]').forEach(button => button.setAttribute('aria-pressed', String(compared.has(button.dataset.styleCompare))));
  }
  function render() {
    const matching = stringersStyles.filter(item => (category === '全部' || item.categories.includes(category)) && (mode === '全部' || item.mode === (mode === '深色' ? 'dark' : 'light')) && (item.name + ' ' + item.categories.join(' ') + ' ' + item.palette.join(' ') + ' ' + item.summary + ' ' + item.description + ' ' + item.mood).toLowerCase().includes(query));
    document.querySelectorAll('[data-style-category]').forEach(button => { const active = button.dataset.styleCategory === category; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
    document.querySelectorAll('[data-style-mode]').forEach(button => { const active = button.dataset.styleMode === mode; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
    const featuredIds = new Set(stringersStyles.slice(0, 2).map(item => item.id));
    const showFeatured = query.length === 0 && category === '全部' && mode === '全部';
    document.querySelector('#style-featured').hidden = !showFeatured;
    document.querySelector('#style-count').textContent = `${matching.length} 套`;
    document.querySelector('#style-range').textContent = matching.length > 2 ? `03 – ${String(matching.length).padStart(3, '0')}` : '';
    grid.innerHTML = (showFeatured ? matching.filter(item => !featuredIds.has(item.id)) : matching).map(item => styleCard(item, stringersStyles.indexOf(item))).join('') || (matching.length ? '' : '<div class="empty-results">没有匹配的风格，试试其他关键词。</div>');
    updateFavorites(); updateCompare();
  }
  document.querySelectorAll('[data-style-category]').forEach(button => button.onclick = () => { category = button.dataset.styleCategory; render(); });
  document.querySelectorAll('[data-style-mode]').forEach(button => button.onclick = () => { mode = button.dataset.styleMode; render(); });
  document.querySelector('#style-query').oninput = event => { query = event.target.value.trim().toLowerCase(); render(); };
  document.querySelector('#style-query').onkeydown = event => { if (event.key === 'Escape') { event.target.value = ''; query = ''; render(); } };
  document.addEventListener('keydown', event => { if (event.key === '/' && document.body.dataset.page === 'styles' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); document.querySelector('#style-query').focus(); } }, { once: true });
  document.querySelector('.stringer-library').onclick = async event => {
    const button = event.target.closest('button, a');
    if (!button) return;
    if (button.dataset.styleCopy) { const item = itemById(button.dataset.styleCopy); try { await copyText(promptForStyle(item)); button.textContent = '✓ 已复制'; } catch { button.textContent = '复制失败'; } }
    if (button.dataset.styleUse) { const item = itemById(button.dataset.styleUse); sessionStorage.setItem('form-agent-prefill', promptForStyle(item)); location.hash = 'agent'; }
    if (button.dataset.styleDetail) showDetail(itemById(button.dataset.styleDetail));
    if (button.dataset.styleFavorite) { const id = button.dataset.styleFavorite; favorites.has(id) ? favorites.delete(id) : favorites.add(id); saveStyleFavorites([...favorites]); updateFavorites(); }
    if (button.dataset.styleCompare) { const id = button.dataset.styleCompare; if (compared.has(id)) compared.delete(id); else if (compared.size < 4) compared.add(id); button.setAttribute('aria-pressed', String(compared.has(id))); updateCompare(); }
    if (button.dataset.styleShare) { const url = new URL(location.href); url.hash = `styles?style=${button.dataset.styleShare}`; try { await copyText(url.href); button.textContent = '✓'; } catch {} }
    if (button.dataset.copyColor) { try { await copyText(button.dataset.copyColor); button.title = '已复制'; } catch {} }
    if (button.id === 'compare-clear') { compared.clear(); render(); }
    if (button.id === 'compare-copy') { const items = [...compared].map(itemById); try { await copyText('请对比以下 UI 风格，并说明它们在布局、材质、色彩、字体与适用场景上的差异：\n' + items.map(item => `${item.name}：${item.summary} 参考：${item.specUrl}`).join('\n')); button.textContent = '已复制'; } catch {} }
    if (button.hasAttribute('data-detail-close')) modal.close();
  };
  modal.onclick = event => { if (event.target === modal) modal.close(); };
  render();
  const sharedStyle = new URLSearchParams(location.hash.split('?')[1] || '').get('style');
  if (sharedStyle) showDetail(itemById(sharedStyle));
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
 'Viewport Flip':box(btn('更多')+box('复制　收藏',`position:absolute;${v('top','bottom')}:40px;background:var(--soft);padding:10px`),'position:relative;margin-top:60px;height:46px;overflow:visible'),
 'Marquee':box(`<div class="term-marquee-track" style="animation-play-state:${v('running','paused')}"><span>DESIGN MOTION　✦　INTERACTION　✦　DESIGN MOTION　✦　INTERACTION　✦　</span></div>`,'width:100%;overflow:hidden;border:1px solid var(--line);border-radius:9px;padding:14px 0;white-space:nowrap')+btn(on?'暂停跑马灯':'播放跑马灯','toggle'),
 'Text Scramble':btn('运行乱码解密','scramble')+'<output>DESIGN IN MOTION</output>',
 'Magnetic Button':'<button class="magnetic-button">靠近光标体验磁吸</button>',
 'Parallax':btn('播放视差','move')+row([box('背景层','background:var(--soft);padding:18px 24px;border-radius:12px'),box('图片层','background:var(--panel);padding:16px 20px;border:1px solid var(--line);border-radius:12px'),box('前景文字','padding:12px;font-weight:600')].join(''),'justify-content:center;flex-wrap:wrap'),
 'Sticky Scroll':box(box('<b>章节视觉固定</b>',`position:${v('static','sticky')};top:0;background:var(--panel);padding:9px;border-bottom:1px solid var(--line)`)+['01　介绍','02　细节','03　结果','04　总结'].map(x=>box(x,'padding:9px;border-bottom:1px solid var(--line)')).join(''),'height:145px;overflow:auto;border:1px solid var(--line);border-radius:8px'),
 'Horizontal Scroll':'<p>继续横向浏览 →</p><div class="chip-scroll">'+chips.map(x=>btn(x,'chip')).join('')+'</div>',
 'Text Reveal':btn('逐字浮现','stream')+'<output></output>',
 'Motion Rhythm':btn('播放蓄力节奏','move')+row(['蓄力','主动作','落定'].map((x,i)=>box(x,`padding:10px;background:var(--soft);border-radius:8px;${i===1?'font-weight:700':''}`)).join('')),
 'Motion Weight':btn('对比动效轻重','move')+row(['轻','中','重'].map((x,i)=>box(x,`padding:${8+i*3}px ${9+i*3}px;background:var(--soft);border-radius:8px`)).join('')),
 'Follow Through':btn('播放跟随动作','move')+row(['主元素','跟随元素','状态标记'].map(x=>box(x,'padding:9px;background:var(--soft);border-radius:8px')).join('')),
 'Immediate Feedback':btn(on?'点击查看即时反馈':'已反馈 ✓','toggle'),
 'Rebound':btn('播放轻微回弹','move')+row(box('弹性落点','padding:12px 20px;background:var(--soft);border-radius:12px'))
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
 const magnetic=$('.magnetic-button')
 if(magnetic){
  magnetic.onpointermove=e=>{
   if(matchMedia('(prefers-reduced-motion: reduce)').matches||e.pointerType==='touch')return
   const rect=magnetic.getBoundingClientRect(),dx=(e.clientX-rect.left-rect.width/2)*.14,dy=(e.clientY-rect.top-rect.height/2)*.14
   magnetic.style.transform=`translate(${Math.max(-12,Math.min(12,dx))}px,${Math.max(-9,Math.min(9,dy))}px)`
  }
  magnetic.onpointerleave=()=>{magnetic.style.transform=''}
 }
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
 parallax:[{transform:'translateY(15px)',opacity:.7},{transform:'translateY(-9px)',opacity:1}],
 'motion-rhythm':[{transform:'scale(.9)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],
 'motion-weight':[{transform:'scale(.76)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],
 'follow-through':[{transform:'translateX(-16px)',opacity:.55},{transform:'translateX(9px)',opacity:.9},{transform:'translateX(0)',opacity:1}],
 rebound:[{transform:'translateY(13px)'},{transform:'translateY(-5px)'},{transform:'translateY(0)'}],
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
 case 'scramble':{
  const target='DESIGN IN MOTION',alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';let tick=0
  clearInterval(timer);a.disabled=true
  timer=setInterval(()=>{tick++;const fixed=Math.floor(tick/3);o.textContent=[...target].map((char,index)=>char===' '||index<fixed?char:alphabet[Math.floor(Math.random()*alphabet.length)]).join('');if(fixed>=target.length){clearInterval(timer);o.textContent=target;a.disabled=false}},38)
  break}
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
  return '<div class="catalog-category-grid vocab-scene-grid" id="term-scenes" aria-label="设计场景">' +
    vocabularyScenes.map(name => '<button class="catalog-category vocab-scene-tab" data-term-scene="' + safe(name) + '" aria-pressed="false"><strong>' + safe(name) + '</strong><span><small data-scene-count="' + safe(name) + '"></small><b aria-hidden="true">→</b></span></button>').join('') +
    '<span class="catalog-category-spacer" aria-hidden="true"></span><span class="catalog-category-spacer" aria-hidden="true"></span></div><div class="reference-toolbar vocab-toolbar"><div class="vocab-jump"><span class="jump-label">词汇类别</span><div class="filter-track" id="term-categories" aria-label="词汇类别">' +
    termCategories.map((name,index) => '<button class="filter-chip' + (index === 0 ? ' active' : '') + '" data-term-category="' + safe(name) + '" aria-pressed="' + (index === 0) + '">' + safe(name) + '</button>').join('') +
    '</div></div><label class="catalog-search">' + '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="term-query" type="search" placeholder="过滤术语…" aria-label="搜索设计词汇"></label></div>' +
    '<div class="vocab-explorer"><aside class="term-index"><div class="term-index-header"><div class="term-columns"><span>英文术语</span><span>中文释义</span></div><small id="term-count">105 TERMS</small></div><div class="term-list" id="term-list"></div></aside><section id="term-detail" class="detail-panel vocab-detail"></section></div>';
}

export function bindVocabulary() {
  let scene = '全部';
  let category = '全部';
  let query = '';
  let selected = new URLSearchParams(location.hash.split('?')[1]).get('term') || 'edge-fade';
  function render() {
    const matching = designTerms.filter(term =>
      (scene === '全部' || scenesForTerm(term).includes(scene)) &&
      (category === '全部' || termGroup(term) === category) &&
      (term.term + ' ' + term.translation + ' ' + term.summary).toLowerCase().includes(query)
    );
    if (!matching.some(term => term.id === selected)) selected = matching[0]?.id || '';
    document.querySelectorAll('[data-term-category]').forEach(button => {
      const active = button.dataset.termCategory === category;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    document.querySelectorAll('[data-term-scene]').forEach(button => {
      const active = button.dataset.termScene === scene;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    document.querySelectorAll('[data-scene-count]').forEach(count => {
      const name = count.dataset.sceneCount;
      count.textContent = name === '全部' ? designTerms.length : designTerms.filter(term => scenesForTerm(term).includes(name)).length;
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
  document.querySelectorAll('[data-term-scene]').forEach(button => button.onclick = () => { scene = button.dataset.termScene; category = '全部'; render(); });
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
  },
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

const aestheticImages = [
  {id:'light-glow-01',number:'01',category:'光效',title:'高级设计分享 · 光效篇',description:'深色卡片、局部紫蓝光与柔和渐变材质。',scenarios:'产品介绍卡片、文件上传进度、品牌与产品展示。',focus:'让不同光色承担明确的视觉角色；把高亮集中在关键操作和主体物件周围，文字区域保持清楚。',prompt:'请为深色产品界面加入克制的局部光效：以近黑或深蓝为底，用紫蓝渐变点亮主视觉和关键操作；保留清晰的文字对比，避免整张卡片均匀泛光。',src:'./assets/inspiration/light-glow-01.png',alt:'高级设计分享光效篇：深色界面中的紫蓝光效作品集'},
  {id:'light-glow-02',number:'02',category:'光效',title:'光 · 聚光与方向',description:'用暖色光束突出运动数据与导航方向。',scenarios:'运动数据卡片、地图导航、进度与方向提示。',focus:'先确定一个视觉焦点，再让光束顺着阅读和移动方向延展；主数字清楚，背景亮度逐渐衰减。',prompt:'请用局部暖橙聚光强调界面中的一个重点，例如步数或导航方向。让光源从焦点附近向外衰减，保持暗色区域承载文字，并避免光束遮住数据。',src:'./assets/inspiration/light-glow-02.png',alt:'光效灵感：运动数据与导航界面中的橙色聚光'},
  {id:'light-glow-03',number:'03',category:'光效',title:'光 · 冷暖数据层级',description:'以冷暖光色区分数据角色与阅读重点。',scenarios:'增长与转化指标、数据概览、图表趋势卡片。',focus:'暖色用于需要关注的变化，冷色用于稳定趋势；让亮度集中在关键数字、曲线节点和当前状态。',prompt:'请在深色数据面板中用暖橙强调增长指标，用冷蓝表达稳定趋势。渐变只出现在卡片局部与图表焦点，正文和小字号保持高对比。',src:'./assets/inspiration/light-glow-03.png',alt:'光效灵感：蓝色与橙色数据卡片的光效对比'},
  {id:'ning-huang-25',number:'04',category:'灵感网站',title:'NING HUANG ’25 · 银幕聚光',description:'银灰颗粒、巨幅字标与中心悬浮物件组成作品集首屏。',scenarios:'设计师个人主页、视觉作品集封面、品牌活动开场页。',focus:'以宽幅径向聚光制造空间感，再叠加细颗粒噪点；标题贴近画布边缘，中央物件刻意缩小，底部说明保持轻量。',prompt:'创建一个单屏个人设计师作品集首屏：全屏银灰到近黑的放射聚光背景叠加细颗粒噪点；顶部用超大无衬线与斜体衬线混排展示姓名和年份；中央放一枚缓慢旋转、可随指针改变角度的微型 3D 作品方体；底部以小号等宽字体放置简短身份介绍。保持大量留白、单色高反差和克制动效，并支持窄屏与减少动态效果设置。',kind:'ning-hero',alt:'NING HUANG 2025 作品集首屏：颗粒银灰聚光、超大字标和中央悬浮 3D 方体'},
  {id:'somoday',number:'05',category:'灵感网站',title:'Somoday · 网站演示',description:'短视频播放一次后停在尾帧，避免循环接缝跳动。',scenarios:'网页作品集、品牌网站、动效与版式参考。',focus:'观察网页首屏结构、字体层级、页面留白与滚动中的视觉节奏。',prompt:'参考 Somoday 网站的版式和动效节奏，为一个网页作品集设计轻盈、清晰的首屏；保留足够留白和明确的内容层级，适配桌面与移动屏幕。',kind:'site-demo',src:'./assets/inspiration/somoday-demo.mp4?v=2',poster:'./assets/inspiration/somoday-poster.webp',websiteUrl:'https://www.somoday.com/',alt:'Somoday 网站的简短页面演示视频'},
  {id:'lando-norris',number:'06',category:'灵感网站',title:'Lando Norris · 赛车个人网站',description:'循环预览首页肖像、头盔视觉、荧光签名页和赛事作品廊。',scenarios:'运动员个人品牌、赛事专题、沉浸式官网。',focus:'观察页面如何在品牌首屏、人物动态视觉与赛事故事之间切换，并以荧光绿串起整个体验。',prompt:'为一位赛车手设计沉浸式个人网站：用清晰的姓名标识和一处鲜明的荧光强调色建立品牌识别；把人物主视觉、动态细节、签名文案与赛事故事编排成连贯的浏览体验，同时让每段内容都易于阅读。',kind:'site-demo',src:'./assets/inspiration/lando-norris-demo.mp4',poster:'./assets/inspiration/lando-norris-poster.webp',websiteUrl:'https://landonorris.com/',alt:'Lando Norris 网站首页、头盔视觉、签名页与赛事作品廊的循环预览视频'},
  {id:'dawn-thirty-three',number:'07',category:'灵感网站',title:'THIRTY-THREE',description:'独立唱片厂牌官网，以黑胶唱片互动和红黑视觉呈现音乐目录。',scenarios:'音乐厂牌官网、艺人作品展示、沉浸式品牌首页。',focus:'观察超大标题、黑胶主视觉与唱片转速交互如何共同建立品牌气质，以及导航如何承载发行、艺人和周边内容。',prompt:'参考 THIRTY-THREE 唱片厂牌网站的黑胶主视觉、红黑配色和唱片转速交互，为音乐品牌设计沉浸式首页；保证主要导航、音乐信息和操作入口清楚可用。',kind:'dawn-creative',src:'./dawn/web/shots/thirty-three.jpg',websiteUrl:'https://dawnuix.vercel.app/creative/#thirty-three',localPreviewUrl:'./dawn/creative/#thirty-three',nonCommercial:true,alt:'THIRTY-THREE 独立唱片厂牌网站封面，黑胶唱片与红黑视觉'},
  {id:'dawn-vanta',number:'08',category:'灵感网站',title:'VANTA',description:'机能服饰品牌官网，以荧光绿、暗调摄影和服饰细节交互呈现系列。',scenarios:'服饰品牌官网、产品发布页、机能风格作品集。',focus:'观察荧光绿如何标出关键操作，暗调摄影如何突出服饰材质，以及商品拆解交互如何解释结构细节。',prompt:'参考 VANTA 机能服饰网站的荧光绿强调色、暗调摄影和商品细节交互，为服饰系列设计高辨识度官网；让产品材质和关键购买入口清楚呈现。',kind:'dawn-creative',src:'./dawn/web/shots/vanta.jpg',websiteUrl:'https://dawnuix.vercel.app/creative/#vanta',localPreviewUrl:'./dawn/creative/#vanta',nonCommercial:true,alt:'VANTA 机能服饰网站封面，暗调服饰摄影与荧光绿标题'},
  {id:'superopc-tools',number:'07',category:'设计资源',title:'SuperOPC · 工具',description:'工具入口与功能组织方式参考。',scenarios:'在线工具导航、效率工具合集、设计工作流入口。',focus:'观察工具如何分组、命名与呈现核心用途，让用户快速找到适合当前任务的入口。',prompt:'设计一个清晰的在线工具目录：按照用户任务分组，使用简短明确的名称和用途说明；把常用工具放在首屏，并保持搜索与分类入口容易发现。',kind:'superopc',superopcType:'tools',previewTitle:'工具',previewKicker:'TOOLS / ONLINE UTILITIES',previewSummary:'按任务整理的在线工具入口',websiteUrl:'https://superopc.app/',alt:'SuperOPC 工具分类参考卡'},
  {id:'superopc-portfolio',number:'08',category:'设计资源',title:'SuperOPC · 作品集',description:'作品展示与案例呈现方式参考。',scenarios:'个人主页、项目案例、作品集浏览体验。',focus:'观察作品如何建立层级、展示项目上下文，并让访客从浏览自然进入案例详情。',prompt:'设计一个易浏览的个人作品集：用统一的封面比例和清晰标题呈现项目，补充角色、目标与结果等上下文；让每个案例都能顺畅进入详情。',kind:'superopc',superopcType:'portfolio',previewTitle:'作品集',previewKicker:'PORTFOLIO / SELECTED WORK',previewSummary:'用案例呈现个人设计实践',websiteUrl:'https://superopc.app/',alt:'SuperOPC 作品集分类参考卡'},
  {id:'superopc-resources',number:'09',category:'设计资源',title:'SuperOPC · 资源',description:'资源集合与内容分类方式参考。',scenarios:'设计素材库、资源导航、精选内容集合。',focus:'观察资源分类和入口命名是否贴近使用场景，减少用户查找与筛选成本。',prompt:'设计一个实用的设计资源库：按用途和内容类型分组，提供简洁的资源简介与来源链接，并支持用户快速筛选和收藏。',kind:'superopc',superopcType:'resources',previewTitle:'资源',previewKicker:'RESOURCES / LIBRARY',previewSummary:'按内容类型整理的资源集合',websiteUrl:'https://superopc.app/',alt:'SuperOPC 设计资源分类参考卡'}
];

const motionReferenceSites = [
  {id:'motion',title:'Motion',url:'https://motion.dev',type:'REACT MOTION',intro:'Framer Motion（现 Motion）的 React 动效库，支持弹簧、布局共享、手势与滚动动画。'},
  {id:'aceternity-ui',title:'Aceternity UI',url:'https://ui.aceternity.com',type:'COMPONENT LIBRARY',intro:'Tailwind 与 Motion 驱动的高级 React 组件，涵盖聚光、星光、卡片与文字动效。'},
  {id:'animate-ui',title:'Animate UI',url:'https://animateui.dev',type:'ANIMATION COMPONENTS',intro:'轻量 CSS/JS 动画组件集合，提供 hover、入场和滚动效果，上手简单。'},
  {id:'21st-dev',title:'21st.dev',url:'https://21st.dev',type:'AI COMPONENT COMMUNITY',intro:'AI 驱动的 React 组件社区，聚合 shadcn 风格组件并提供 MCP 代码调用。'},
  {id:'motion-primitives',title:'Motion Primitives',url:'https://motion-primitives.com',type:'REACT MOTION',intro:'基于 Motion 的轻量组件，提供时间线、滚动视差与文字动效，便于二次修改。'},
  {id:'gsap-demos',title:'GSAP Demos',url:'https://gsap.com/demos',type:'ANIMATION DEMOS',intro:'GSAP 官方案例库，展示时间线、路径、SVG 等复杂序列动画。'},
  {id:'animista',title:'Animista',url:'https://animista.net',type:'CSS ANIMATION TOOL',intro:'可视化配置纯 CSS 动画并导出代码，涵盖入场、晃动与弹跳。'},
  {id:'react-bits',title:'React Bits',url:'https://reactbits.dev',type:'REACT EFFECTS',intro:'React 视觉动效组件库，包含 WebGL、流体、粒子与文字效果，并提供源码。'},
  {id:'magic-ui',title:'Magic UI',url:'https://magicui.design',type:'NEXT.JS COMPONENTS',intro:'面向 shadcn、Next.js 与 Tailwind 的动效组件，如滚动文字、光晕和渐变卡片。'},
  {id:'codrops',title:'Codrops',url:'https://codrops.com',type:'CREATIVE EXPERIMENTS',intro:'前端创意实验与教程，关注 WebGL、SVG、Shader 等前沿视觉效果。'},
  {id:'rive-community',title:'Rive Community',url:'https://rive.app/community',type:'INTERACTIVE ANIMATION',intro:'Rive 社区作品与交互动画，支持骨骼、状态机和网页嵌入。'},
  {id:'uiverse',title:'Uiverse',url:'https://uiverse.io',type:'OPEN SOURCE UI',intro:'社区开源 UI 元素库，提供可复制的按钮、卡片与加载动画，支持多种前端格式。'},
  {id:'unicorn-studio-inspiration',title:'Unicorn Studio Inspiration',url:'https://unicorn.studio/inspiration',type:'WEBSITE INSPIRATION',intro:'网页交互动效灵感画廊，汇集高质量的滚动与悬停案例。'},
  {id:'lottielab-templates',title:'Lottielab Templates',url:'https://lottielab.com/templates',type:'LOTTIE TEMPLATES',intro:'Lottie 矢量动画模板库，适合轻量加载图标和装饰动画。'},
  {id:'design-spells',title:'Design Spells',url:'https://designspells.com',type:'MICRO INTERACTIONS',intro:'聚焦 hover、点击和过渡等微交互细节的灵感案例。'},
  {id:'transitions-dev',title:'Transitions.dev',url:'https://transitions.dev',type:'PAGE TRANSITIONS',intro:'汇集页面切换、路由过渡与网页转场动画的案例。'},
  {id:'originkit',title:'Originkit',url:'https://originkit.dev',type:'AI MOTION COMPONENTS',intro:'AI 友好的动效组件库，支持 MCP，提供可定制背景、文字和画廊动画。'},
  {id:'pixel-perfect-ui',title:'Pixel Perfect UI',url:'https://pixelperfectui.com',type:'UI COMPONENTS',intro:'强调像素级还原与细腻过渡动画的 UI 组件库。'},
  {id:'inspira-ui',title:'Inspira UI',url:'https://inspira-ui.com',type:'TAILWIND COMPONENTS',intro:'Tailwind CSS 组件库，提供平滑入场动效，适合现代产品与作品集页面。'},
  {id:'lightswind-ui',title:'Lightswind UI',url:'https://lightswindui.com',type:'TAILWIND COMPONENTS',intro:'轻量 Tailwind 组件与动效，关注低性能开销和移动端兼容。'},
  {id:'ui-beats',title:'UI Beats',url:'https://uibeats.com',type:'MICRO INTERACTIONS',intro:'微交互灵感合集，聚焦按钮、输入框与开关等元素的动态反馈。'},
  {id:'vanta-js',title:'Vanta.js',url:'https://www.vantajs.com',type:'WEBGL BACKGROUNDS',intro:'一行代码添加粒子、云海、波浪和鸟群等 WebGL 动态背景。'},
  {id:'ldrs',title:'LDRS',url:'https://uiball.com/ldrs',type:'LOADING ANIMATIONS',intro:'开源 SVG、HTML、CSS 加载动画集合，可直接复制多种 Spinner。'},
  {id:'threeui',title:'ThreeUI',url:'https://threeui.com',type:'THREE.JS COMPONENTS',intro:'封装 Three.js 的 3D 网页 UI 组件，帮助快速搭建模型与空间交互场景。'}
];

aestheticImages.push(...motionReferenceSites.map((site,index) => ({
  id:'motion-reference-' + site.id,
  number:String(index + 10).padStart(2,'0'),
  category:'灵感网站',
  title:site.title,
  description:site.intro,
  scenarios:'网页交互动效参考、组件实现与产品官网设计。',
  focus:site.intro,
  prompt:'请参考 ' + site.title + '（' + site.url + '）的动效方向：' + site.intro + ' 根据当前页面的内容与组件约束，设计一个轻量、可访问、适配移动端的交互动效，并支持 prefers-reduced-motion。',
  kind:'motion-reference',
  websiteUrl:site.url,
  referenceType:site.type,
  alt:site.title + ' 动效参考网站：' + site.intro
})));

const advertisingReferenceSites = [
  {id:'mjz',category:'广告公司 · 人物与故事',title:'MJZ',url:'https://www.mjz.com',type:'DIRECTOR-LED FILM PRODUCTION',description:'全球一线广告制作公司作品集，适合研究大牌广告中的人物表演、叙事调度和电影感画面。'},
  {id:'canada',category:'广告公司 · 人物与故事',title:'CANADA',url:'https://www.canadacanada.com',type:'CREATIVE COMMERCIALS',description:'以讲究的配色、布景和大胆脑洞见长，适合寻找视觉记忆点与反常规创意。'},
  {id:'division',category:'广告公司 · 人物与故事',title:'DIVISION',url:'https://www.division.global',type:'FASHION / MUSIC FILMS',description:'巴黎起家的导演与制作团队，作品覆盖奢侈品、时尚品牌和音乐影像，质感成熟克制。'},
  {id:'somesuch',category:'广告公司 · 人物与故事',title:'Somesuch',url:'https://www.somesuch.co',type:'STORY-LED FILMS',description:'从真实人物和情绪出发，用表演与叙事推动作品，适合研究不依赖炫技的品牌故事。'},
  {id:'biscuit-filmworks',category:'广告公司 · 人物与故事',title:'Biscuit Filmworks',url:'https://www.biscuitfilmworks.com',type:'COMEDY / COMMERCIALS',description:'擅长冷幽默和荒诞情节，镜头安排与剪辑节奏能把笑点落得很准。'},
  {id:'riff-raff-films',category:'广告公司 · 人物与故事',title:'Riff Raff Films',url:'https://www.riffrafffilms.tv',type:'NEW-WAVE FILM PRODUCTION',description:'新锐、反套路的商业影像，常把实拍、特效和奇思妙想放在同一个叙事里。'},
  {id:'smuggler',category:'广告公司 · 人物与故事',title:'SMUGGLER',url:'https://www.smugglersite.com',type:'GLOBAL FILM PRODUCTION',description:'覆盖多种题材的导演公司，可参考其电影级制作和完整品牌故事表达。'},
  {id:'iconoclast',category:'广告公司 · 人物与故事',title:'Iconoclast',url:'https://www.iconoclast.tv',type:'FASHION / CULTURE FILMS',description:'偏潮流、时尚与文化表达，适合观察视觉态度、造型和音乐如何塑造品牌气质。'},
  {id:'stink-films',category:'广告公司 · 人物与故事',title:'Stink Films',url:'https://stinkfilms.com',type:'LIVE ACTION + POST',description:'结合实拍创意与后期制作，适合寻找现实镜头和视觉特效之间的平衡。'},
  {id:'new-land',category:'广告公司 · 人物与故事',title:'New-Land',url:'https://newland.tv',type:'NORDIC FILM PRODUCTION',description:'北欧式的简洁、冷静表达，适合观察留白、色调和节奏如何服务叙事。'},

  {id:'manvsmachine',category:'广告公司 · 产品与动画',title:'ManvsMachine',url:'https://mvsm.com',type:'PRODUCT / MOTION DESIGN',description:'产品材质、动态与声音处理细致，适合研究高完成度的产品影像和三维视觉。'},
  {id:'future-deluxe',category:'广告公司 · 产品与动画',title:'FutureDeluxe',url:'https://futuredeluxe.com',type:'FUTURE-FACING DESIGN',description:'前沿设计与科技品牌内容的作品集，视觉实验鲜明又保持克制。'},
  {id:'buck',category:'广告公司 · 产品与动画',title:'Buck',url:'https://buck.co',type:'ANIMATION / MIXED MEDIA',description:'商业动画与混合媒介作品丰富，适合参考角色、图形、三维和实拍的组合方式。'},
  {id:'tendril',category:'广告公司 · 产品与动画',title:'Tendril',url:'https://tendril.studio',type:'TECH PRODUCT FILMS',description:'专注电子硬件、科技软件和产品影像，常以精细材质和结构展示产品特征。'},
  {id:'panoply',category:'广告公司 · 产品与动画',title:'Panoply',url:'https://panoply.co.uk',type:'CG / PRODUCT FILMS',description:'擅长精致小物件和产品的光影表达，适合研究微小细节的摄影与 CG 呈现。'},
  {id:'found-studio',category:'广告公司 · 产品与动画',title:'Found Studio',url:'https://www.found-studio.com',type:'LUXURY / PRODUCT CGI',description:'以精密硬件、奢侈品和物件质感为重点，适合拆解材质、灯光与镜头语言。'},
  {id:'builders-club',category:'广告公司 · 产品与动画',title:'Builders Club',url:'https://builders-club.com',type:'FASHION / EXPERIMENTAL FILM',description:'偏时尚、怪诞与实验表达，适合寻找非传统品牌片的视觉手法。'},
  {id:'ordinary-folk',category:'广告公司 · 产品与动画',title:'Ordinary Folk',url:'https://www.ordinaryfolk.co',type:'2D / MOTION DESIGN',description:'干净清爽的二维动画与图形叙事，适合参考产品说明和品牌动画广告。'},

  {id:'vimeo-staff-picks',category:'影片灵感库',title:'Vimeo Staff Picks',url:'https://vimeo.com/channels/staffpicks',type:'EDITOR’S VIDEO PICKS',description:'由编辑精选的导演作品、广告和短片，适合持续浏览高完成度影像。'},
  {id:'directors-library',category:'影片灵感库',title:'Directors’ Library',url:'https://directorslibrary.com',type:'COMMERCIAL / MUSIC / SHORT FILMS',description:'按导演和风格整理广告、MV 与短片，方便顺着创作者探索作品。'},
  {id:'nowness',category:'影片灵感库',title:'NOWNESS',url:'https://www.nowness.com',type:'ART / FASHION / CULTURE',description:'聚焦艺术、时尚和文化短片，适合拓展品牌影像之外的审美参考。'},
  {id:'nowness-cn',category:'影片灵感库',title:'NOWNESS 天才',url:'https://www.nowness.cn',type:'NOWNESS 中文站',description:'NOWNESS 中文内容入口，汇集艺术、时尚、设计与文化短片。'},
  {id:'booooooom-tv',category:'影片灵感库',title:'Booooooom TV',url:'https://tv.booooooom.com',type:'INDEPENDENT FILM / VIDEO',description:'年轻、独立且个性鲜明的短片与商业影像，适合寻找新锐作者表达。'},
  {id:'directors-notes',category:'影片灵感库',title:'Directors Notes',url:'https://directorsnotes.com',type:'DIRECTOR INTERVIEWS',description:'影片之外也收录导演的创作说明，适合了解点子如何发展成拍摄方案。'},
  {id:'motionographer',category:'影片灵感库',title:'Motionographer',url:'https://motionographer.com',type:'MOTION DESIGN / VFX',description:'动态设计、片头动画和特效广告精选，适合追踪动效与制作方向。'},

  {id:'d-and-ad',category:'获奖广告与行业资讯',title:'D&AD 获奖库',url:'https://www.dandad.org/awards/all/archives/',type:'CREATIVE AWARDS ARCHIVE',description:'浏览广告、设计、美术指导与制作工艺等获奖项目，适合拆解创意和执行标准。'},
  {id:'aicp-awards',category:'获奖广告与行业资讯',title:'AICP Awards Archive',url:'https://aicp.com/awards/aicp-awards-archive',type:'COMMERCIAL CRAFT ARCHIVE',description:'按年份查看美国商业广告制作奖项，重点关注拍摄、导演与制作工艺。'},
  {id:'berlin-commercial',category:'获奖广告与行业资讯',title:'Berlin Commercial',url:'https://www.berlincommercial.com/',type:'EUROPEAN COMMERCIAL AWARDS',description:'欧洲商业影像奖项与作品，适合观察较新的配色、剪辑和拍摄方式。'},
  {id:'clio',category:'获奖广告与行业资讯',title:'Clio Awards',url:'https://clios.com/',type:'GLOBAL CREATIVE AWARDS',description:'按行业和奖项浏览全球品牌广告与创意项目。'},
  {id:'ads-of-the-world',category:'获奖广告与行业资讯',title:'Ads of the World',url:'https://www.adsoftheworld.com/',type:'GLOBAL ADVERTISING ARCHIVE',description:'覆盖国家、行业和媒介的广告案例库，适合检索资料和横向比较创意。'},
  {id:'lbb-online',category:'获奖广告与行业资讯',title:'LBBOnline',url:'https://lbbonline.com/',type:'AD INDUSTRY / NEW RELEASES',description:'广告行业资讯与最新上线作品，适合追踪品牌和制作公司动态。'},

  {id:'acc-awards',category:'日本与国内广告',title:'ACC 东京广告奖',url:'https://www.acc-awards.com/',type:'JAPANESE ADVERTISING AWARDS',description:'日本广告奖项与案例，适合研究短时长里的创意、情绪和幽默表达。'},
  {id:'aoi-pro',category:'日本与国内广告',title:'AOI Pro.',url:'https://www.aoi-pro.com/en/work/',type:'JAPANESE PRODUCTION COMPANY',description:'日本头部制作公司作品页，可直接浏览一线广告片和品牌影像。'},
  {id:'taiyokikaku',category:'日本与国内广告',title:'太阳企画',url:'https://www.taiyokikaku.com/',type:'JAPANESE FILM PRODUCTION',description:'日本制作公司官网作品，适合观察本地广告的叙事节奏和视觉处理。'},
  {id:'tvcbook',category:'日本与国内广告',title:'TVCBOOK',url:'https://www.tvcbook.com/',type:'CHINA COMMERCIAL FILM LIBRARY',description:'国内商业广告片库，可按行业查找作品和制作信息。'},
  {id:'xinpianchang',category:'日本与国内广告',title:'新片场',url:'https://www.xinpianchang.com/',type:'CHINA CREATOR PORTFOLIOS',description:'国内拍摄与制作创作者的作品平台，可浏览商业片、宣传片和个人作品。'},
  {id:'digitaling',category:'日本与国内广告',title:'数英',url:'https://www.digitaling.com/',type:'CHINA BRAND CASES',description:'国内品牌营销案例与文案资料，适合了解市场语境和完整传播项目。'},
  {id:'topys',category:'日本与国内广告',title:'TOPYS',url:'https://www.topys.cn/',type:'GLOBAL CREATIVE / LIFESTYLE',description:'设计、生活方式与全球创意内容集合，可用于拓展跨领域灵感。'},

  {id:'eyecannndy',category:'运镜与画面参考',title:'Eyecannndy',url:'https://eyecannndy.com/',type:'CAMERA MOVES / TRANSITIONS',description:'按类别整理短动图，快速了解镜头运动和转场手法。'},
  {id:'shot-cafe',category:'运镜与画面参考',title:'Shot.Cafe',url:'https://shot.cafe/',type:'COLOR / FRAME SEARCH',description:'按色彩和画幅比例搜索电影与广告截图，适合寻找灯光和色调参考。'},
  {id:'film-grab',category:'运镜与画面参考',title:'Film-Grab',url:'https://film-grab.com/',type:'FILM STILL ARCHIVE',description:'电影静帧图库，可按影片查找构图、色彩与场景光线。'},
  {id:'frame-set',category:'运镜与画面参考',title:'Frame Set',url:'https://frameset.app/',type:'COMMERCIAL / MUSIC VIDEO FRAMES',description:'面向广告片和 MV 单个镜头画面的检索工具，适合收集精准参考帧。'}
];

const advertisingShortcuts = [
  {id:'daily-inspiration',title:'日常审美积累',description:'NOWNESS 天才 + Directors’ Library：从文化短片与导演作品中持续积累影像语言。',links:[['NOWNESS 天才','https://www.nowness.cn'],['Directors’ Library','https://directorslibrary.com']],type:'EDITORIAL FILM PICKS'},
  {id:'story-creative',title:'故事 / 创意广告',description:'CANADA：从布景、色彩和超现实创意开始寻找商业片点子。',links:[['CANADA','https://www.canadacanada.com']],type:'STORY / CREATIVE'},
  {id:'product-tech',title:'产品 / 科技 / 动画广告',description:'ManvsMachine：观察高质感产品影像中的材质、运动和声音。',links:[['ManvsMachine','https://mvsm.com']],type:'PRODUCT / CGI / MOTION'},
  {id:'domestic-market',title:'国内商业片行情',description:'TVCBOOK：按行业查看国内商业广告和制作信息。',links:[['TVCBOOK','https://www.tvcbook.com/']],type:'CHINA COMMERCIALS'},
  {id:'camera-motion',title:'运镜和转场',description:'Eyecannndy：快速浏览镜头运动与转场参考。',links:[['Eyecannndy','https://eyecannndy.com/']],type:'CAMERA / TRANSITIONS'}
];

aestheticImages.push(...advertisingReferenceSites.map((site,index) => ({
  id:'film-reference-' + site.id,
  number:String(index + 41).padStart(2,'0'),
  category:site.category,
  title:site.title,
  description:site.description,
  scenarios:'广告创意、导演作品、品牌影像和视觉制作参考。',
  focus:site.description,
  prompt:'请参考 ' + site.title + '（' + site.url + '）的作品方向：' + site.description + ' 从中提取适合当前品牌和受众的叙事、构图、色彩与制作方式，并整理成可以执行的影像方案。',
  kind:'film-reference',
  websiteUrl:site.url,
  referenceType:site.type,
  previewLabel:site.category.toUpperCase(),
  alt:site.title + '：' + site.description
})),...advertisingShortcuts.map((shortcut,index) => ({
  id:'film-shortcut-' + shortcut.id,
  number:String(index + 88).padStart(2,'0'),
  category:'快捷分类',
  title:shortcut.title,
  description:shortcut.description,
  scenarios:'按目标快速找到适合的广告和影像灵感来源。',
  focus:shortcut.description,
  prompt:'请从以下入口寻找参考：' + shortcut.links.map(([name,url])=>name+'（'+url+'）').join('、') + '。围绕当前项目提炼清晰的视觉与叙事方向。',
  kind:'film-reference',
  websiteUrl:shortcut.links[0][1],
  siteLinks:shortcut.links,
  referenceType:shortcut.type,
  previewLabel:'QUICK ROUTES / FILM',
  alt:shortcut.title + '：' + shortcut.description
})));

const githubResources = [
  {id:'reading-cockpit',title:'Baixiao Reading Cockpit · 阅读吸收驾驶舱',repo:'https://github.com/csuyincs-creator/Baixiao-Reading-Cockpit',type:'OBSIDIAN READING DASHBOARD',intro:'Obsidian 阅读看板：按阅读与吸收状态管理笔记，并汇总阅读队列、年度热力图和沉淀进度。',src:'./assets/inspiration/github-projects/reading-cockpit.gif',licenseNote:'MIT License · README 动图已下载自该仓库。',licenseUrl:'./assets/inspiration/licenses/LICENSE-MIT-reading-cockpit.txt'},
  {id:'fluidglass',title:'Fluid Glass UI · 流云粒子',repo:'https://github.com/csuyincs-creator/fluidglass-ui',type:'WEBGL FLUID GLASS',intro:'零依赖 WebGL 流体玻璃卡片，带指针扰动；支持 CSS 降级和多卡片配置。',src:'./assets/inspiration/github-projects/fluidglass-demo.gif',licenseNote:'Apache License 2.0 · 演示动图已下载自该仓库。',licenseUrl:'./assets/inspiration/licenses/LICENSE-APACHE-fluidglass.txt'},
  {id:'prism-glass',title:'Prism Glass · 棱镜玻璃',repo:'https://github.com/csuyincs-creator/prism-glass',type:'DARK GLASS DESIGN SYSTEM',intro:'深色玻璃 UI 设计系统，提供 16 套配色，并联动调整表面、氛围光和数据图表。',src:'./assets/inspiration/github-projects/prism-glass-demo.png',licenseNote:'Apache License 2.0 · 演示图与 NOTICE 已随本站提供。',licenseUrl:'./assets/inspiration/licenses/LICENSE-APACHE-prism-glass.txt',noticeUrl:'./assets/inspiration/licenses/NOTICE-prism-glass.txt'},
  {id:'3d-card-acrylic',title:'3D Card Acrylic · 亚克力环形卡片',repo:'https://github.com/csuyincs-creator/3D-card-acrylic',type:'3D ACRYLIC CARD TEMPLATE',intro:'单文件 3D 亚克力环形卡片母版，包含拖拽、吸附、巡航和呼吸动效。',licenseNote:'仓库未声明可复用许可；本站使用自制文字预览。'},
  {id:'tim-ai-assistant',title:'TIM AI Assistant · Agent 陪伴工作台',repo:'https://github.com/csuyincs-creator/tim-ai-assistant',type:'AGENT COMPANION WORKBENCH',intro:'独立 Agent Companion 工作台，用 TIM 六态角色与逐帧动画反馈助手任务进度。',licenseNote:'仓库未声明可复用许可；本站使用自制文字预览。'},
  {id:'pet-earth',title:'Pet Earth · 果冻小宠与点阵地球',repo:'https://github.com/csuyincs-creator/pet-earth',type:'INTERACTIVE MASCOT + GLOBE',intro:'果冻小宠、点阵地球和饼干横幅组成的互动舞台，宠物可戳揉，地球可拖动。',licenseNote:'MIT License · 本站卡片为自制文字预览。',licenseUrl:'./assets/inspiration/licenses/LICENSE-pet-earth.txt'},
  {id:'baixiao-earth',title:'baixiao-earth · 星空地球个人主页',repo:'https://github.com/csuyincs-creator/baixiao-earth',type:'SCROLL-DRIVEN THREE.JS SITE',intro:'六章节滚动个人主页：地球随章节切换状态，可横向拖拽并沉浸播放。',src:'./assets/inspiration/github-projects/baixiao-earth-hero.jpg',licenseNote:'GPL-2.0-or-later · 预览图已下载自该仓库。',licenseUrl:'./assets/inspiration/licenses/LICENSE-GPL-baixiao-earth.txt'}
];

aestheticImages.push(...githubResources.map((project,index) => ({
  id:'github-' + project.id,
  number:String(index + 34).padStart(2,'0'),
  category:'设计资源',
  title:project.title,
  description:project.intro,
  scenarios:'开源界面与交互实现参考、组件原型与视觉拆解。',
  focus:project.intro,
  prompt:'请参考开源项目 ' + project.title + '（' + project.repo + '）：' + project.intro + ' 提取适合当前产品的交互模式，并用现有设计令牌实现响应式版本。',
  kind:'github-resource',
  websiteUrl:project.repo,
  archiveUrl:project.repo + '/archive/refs/heads/main.zip',
  referenceType:project.type,
  src:project.src,
  licenseNote:project.licenseNote,
  licenseUrl:project.licenseUrl,
  noticeUrl:project.noticeUrl,
  alt:project.title + ' GitHub 项目预览：' + project.intro
})));

function ningHeroPreview(size) {
  return '<div class="ning-art ning-art--' + size + '" data-ning-art role="img" aria-label="' + safe(aestheticImages[3].alt) + '">' +
    '<div class="ning-wordmark"><span>NING</span><span>HUANG<em>’25</em></span></div>' +
    '<div class="ning-cube-stage" aria-hidden="true"><div class="ning-cube-shell"><div class="ning-cube">' +
    '<i class="ning-cube-face ning-cube-front"></i><i class="ning-cube-face ning-cube-back"></i><i class="ning-cube-face ning-cube-right"></i><i class="ning-cube-face ning-cube-left"></i><i class="ning-cube-face ning-cube-top"></i><i class="ning-cube-face ning-cube-bottom"></i>' +
    '</div></div></div><p class="ning-footer">I’M A DIGITAL DESIGNER BASED IN MELBOURNE, AU<br>FOCUSED ON WEB EXPERIENCE &amp; MOTION DESIGN.</p></div>';
}

function websiteDemoPreview(image, mode = 'tile') {
  const sourceAttribute = mode === 'tile' ? 'data-lazy-src' : 'src';
  const controls = mode === 'large' ? ' controls' : '';
  const loop = image.id === 'somoday' ? '' : ' loop';
  const preload = mode === 'large' ? 'metadata' : 'none';
  const className = mode === 'large' ? 'aesthetic-detail-video' : 'aesthetic-card-video';
  return '<video class="' + className + '" ' + sourceAttribute + '="' + safe(image.src) + '" poster="' + safe(image.poster) + '" muted playsinline' + loop + ' preload="' + preload + '" aria-label="' + safe(image.alt) + '"' + controls + '></video>';
}

function dawnCreativePreview(image, mode = 'tile') {
  const className = mode === 'tile' ? 'aesthetic-creative-preview' : 'aesthetic-creative-detail';
  const loading = mode === 'tile' ? ' loading="lazy"' : '';
  return '<img class="' + className + '" src="' + safe(image.src) + '" alt="' + safe(image.alt) + '" width="1280" height="896" decoding="async"' + loading + '>';
}

function superopcPreview(image) {
  return '<div class="superopc-preview superopc-preview--' + safe(image.superopcType) + '" role="img" aria-label="' + safe(image.alt) + '"><div class="superopc-preview-head"><span>SUPEROPC</span><span>↗</span></div><div class="superopc-preview-copy"><small>' + safe(image.previewKicker) + '</small><strong>' + safe(image.previewTitle) + '</strong><span>' + safe(image.previewSummary) + '</span></div><div class="superopc-preview-tags"><i>TOOLS</i><i>WORKS</i><i>RESOURCES</i></div></div>';
}

function motionReferencePreview(image,mode='tile') {
  const tone=(Number(image.number)-10)%5;
  const domain=new URL(image.websiteUrl).host;
  return '<div class="motion-reference-preview motion-reference-preview--' + tone + (mode==='large'?' motion-reference-preview--large':'') + '" role="img" aria-label="' + safe(image.alt) + '">' +
    '<div class="motion-reference-preview-head"><span>' + safe(image.previewLabel || 'MOTION REFERENCE / WEB') + '</span><span>' + safe(image.number) + '</span></div>' +
    '<div class="motion-reference-orbit" aria-hidden="true"><i></i><i></i><b></b></div>' +
    '<div class="motion-reference-preview-copy"><small>' + safe(image.referenceType) + '</small><strong>' + safe(image.title) + '</strong></div>' +
    '<div class="motion-reference-preview-foot"><span>' + safe(domain) + '</span><span>OPEN ↗</span></div></div>';
}

function githubResourcePreview(image,mode='tile') {
  const tone=(Number(image.number)-34)%5;
  const repoName=new URL(image.websiteUrl).pathname.split('/').filter(Boolean).pop();
  const media=image.src
    ? '<div class="github-resource-media"><img src="' + safe(image.src) + '" alt="' + safe(image.alt) + '" width="1080" height="620" loading="lazy" decoding="async"></div>'
    : '<div class="github-resource-art" aria-hidden="true"><span>GH</span><i></i><b></b></div>';
  return '<div class="github-resource-preview github-resource-preview--' + tone + (mode==='large'?' github-resource-preview--large':'') + '" role="img" aria-label="' + safe(image.alt) + '">' +
    '<div class="github-resource-preview-head"><span>OPEN SOURCE / PROJECT</span><span>' + safe(image.number) + '</span></div>' + media +
    '<div class="github-resource-preview-copy"><small>' + safe(image.referenceType) + '</small><strong>' + safe(image.title.split(' · ')[0]) + '</strong></div>' +
    '<div class="github-resource-preview-foot"><span>csuyincs-creator / ' + safe(repoName) + '</span><span>↗</span></div></div>';
}

import { related } from './resources.js?v=3';
import { restriction } from './dawn.js';
function resourceCategory(image) {
  if (image.kind === 'github-resource') return '开源项目';
  if (image.kind === 'superopc') return ({tools:'工具',portfolio:'作品集',resources:'资源导航'})[image.superopcType] || '资源导航';
  return '资源导航';
}

function galleryImages(section = 'aesthetic') {
  return aestheticImages.filter(image => (image.category === '设计资源') === (section === 'resources'));
}

function galleryCategory(image, section = 'aesthetic') {
  return section === 'resources' ? resourceCategory(image) : image.category;
}

function galleryCategories(section = 'aesthetic') {
  return ['全部', ...new Set(galleryImages(section).map(image => galleryCategory(image, section)))];
}

function categoryGridMarkup(categories, selected, attribute, label, countFor) {
  const fillers = (3 - (categories.length % 3)) % 3;
  return '<div class="catalog-category-grid inspiration-category-grid" aria-label="' + safe(label) + '">' +
    categories.map(category => '<button type="button" class="catalog-category' + (category === selected ? ' active' : '') + '" data-' + attribute + '="' + safe(category) + '" aria-pressed="' + (category === selected) + '"><strong>' + safe(category) + '</strong><span><small>' + safe(String(countFor(category))) + '</small><b aria-hidden="true">→</b></span></button>').join('') +
    Array.from({length:fillers},() => '<span class="catalog-category-spacer" aria-hidden="true"></span>').join('') + '</div>';
}

function aestheticGallery(section = 'aesthetic', selectedCategory = '全部') {
  const images = galleryImages(section);
  const visibleImages = selectedCategory === '全部' ? images : images.filter(image => galleryCategory(image, section) === selectedCategory);
  const categories = [...new Set(visibleImages.map(image => galleryCategory(image, section)))];
  return categories.map(category => {
    const items = visibleImages.filter(image => galleryCategory(image, section) === category);
    const countLabel = section === 'resources' ? 'RESOURCES' : items.some(image => image.websiteUrl) ? 'SITES' : 'STYLES';
    return '<section class="aesthetic-gallery-group"><header class="aesthetic-gallery-group-head"><h3>' + safe(category) + '</h3><span>' + String(items.length).padStart(2,'0') + ' ' + countLabel + '</span></header><div class="aesthetic-grid">' +
    items.map(image => {
      const artwork = image.kind === 'ning-hero' ? ningHeroPreview('tile') : image.kind === 'site-demo' ? websiteDemoPreview(image) : image.kind === 'dawn-creative' ? dawnCreativePreview(image) : image.kind === 'superopc' ? superopcPreview(image) : image.kind === 'motion-reference' || image.kind === 'film-reference' ? motionReferencePreview(image) : image.kind === 'github-resource' ? githubResourcePreview(image) : '<img src="' + safe(image.src) + '" alt="' + safe(image.alt) + '" width="1080" height="1440" loading="lazy" decoding="async">';
      const href = '#inspiration?section=' + section + '&image=' + encodeURIComponent(image.id);
      const imageClass = 'aesthetic-image-button' + (image.kind === 'dawn-creative' ? ' aesthetic-image-button--landscape' : '');
      return '<article class="aesthetic-card"><a class="' + imageClass + '" href="' + href + '" aria-label="查看详情：' + safe(image.title) + '">' + artwork + '</a>' +
        '<div class="aesthetic-card-copy"><span>' + safe(image.number) + '</span><div><h3>' + safe(image.title) + (image.nonCommercial ? ' ' + restriction : '') + '</h3><p>' + safe(image.description) + '</p></div><a class="aesthetic-zoom" href="' + href + '" aria-label="查看详情：' + safe(image.title) + '">↗</a></div></article>';
    }).join('') + '</div></section>';
  }).join('');
}

function aestheticDetail(image) {
  const artwork = image.kind === 'ning-hero' ? ningHeroPreview('large') : image.kind === 'site-demo' ? websiteDemoPreview(image,'large') : image.kind === 'dawn-creative' ? dawnCreativePreview(image,'large') : image.kind === 'superopc' ? superopcPreview(image) : image.kind === 'motion-reference' || image.kind === 'film-reference' ? motionReferencePreview(image,'large') : image.kind === 'github-resource' ? githubResourcePreview(image,'large') : '<img src="' + safe(image.src) + '" alt="' + safe(image.alt) + '" width="1080" height="1440">';
  const licenseTag = image.nonCommercial ? ' ' + restriction : '';
  const sourceLink = image.kind === 'film-reference'
    ? '<div class="aesthetic-website-actions">' + (image.siteLinks || [[image.title,image.websiteUrl]]).map(([label,url]) => '<a class="aesthetic-source-link" href="' + safe(url) + '" target="_blank" rel="noopener noreferrer">' + safe(label) + ' ↗</a>').join('') + '</div>'
    : image.kind === 'github-resource'
    ? '<div class="github-resource-actions"><a class="aesthetic-source-link" href="' + safe(image.websiteUrl) + '" target="_blank" rel="noopener noreferrer">' + safe(image.websiteUrl) + ' ↗</a><a class="aesthetic-source-link" href="' + safe(image.archiveUrl) + '" rel="noopener noreferrer">下载项目 ZIP ↓</a></div>'
    : image.kind === 'dawn-creative'
      ? '<div class="aesthetic-website-actions"><a class="aesthetic-source-link" href="' + safe(image.websiteUrl) + '" target="_blank" rel="noopener noreferrer">打开原网站 ↗</a><a class="aesthetic-source-link" href="' + safe(image.localPreviewUrl) + '" target="_blank" rel="noopener noreferrer">站内交互预览 ↗</a></div>'
    : image.kind === 'ning-hero' || image.kind === 'site-demo' || image.kind === 'site-link' || image.kind === 'superopc' || image.kind === 'motion-reference'
      ? '<a class="aesthetic-source-link" href="' + safe(image.websiteUrl || 'https://ning-h.com/') + '" target="_blank" rel="noopener noreferrer">' + (image.kind === 'motion-reference' ? safe(image.websiteUrl) : '打开参考网站 ↗') + '</a>'
      : '';
  const resourceLicense = image.kind === 'github-resource'
    ? '<div class="github-resource-license"><span>' + safe(image.licenseNote) + '</span>' + (image.licenseUrl ? '<a href="' + safe(image.licenseUrl) + '" target="_blank" rel="noopener noreferrer">许可文本 ↗</a>' : '') + (image.noticeUrl ? '<a href="' + safe(image.noticeUrl) + '" target="_blank" rel="noopener noreferrer">NOTICE ↗</a>' : '') + '</div>'
    : image.nonCommercial
      ? '<div class="aesthetic-license-note"><span>DawnUI 示例 · 仅限非商业使用</span><a href="./dawn/LICENSE.md" target="_blank" rel="noopener noreferrer">查看许可 ↗</a></div>'
    : '';
  const parentSection = image.category === '设计资源' ? 'resources' : 'aesthetic';
  const parentLabel = parentSection === 'resources' ? '设计资源' : '审美灵感';
  return '<div class="aesthetic-detail"><a class="aesthetic-detail-back" href="#inspiration?section=' + parentSection + '">返回' + parentLabel + '</a>' +
    '<div class="aesthetic-detail-layout"><figure class="aesthetic-detail-art">' + artwork + '<figcaption>' + safe(image.number) + ' / ' + safe(image.category) + '</figcaption></figure>' +
    '<section class="aesthetic-detail-copy"><span class="aesthetic-detail-kicker">' + parentLabel + ' · ' + safe(image.category) + '</span><h2>' + safe(image.title) + licenseTag + '</h2><p class="aesthetic-detail-description">' + safe(image.description) + '</p>' + sourceLink + resourceLicense +
    '<div class="aesthetic-detail-note"><span>适用场景</span><p>' + safe(image.scenarios) + '</p></div><div class="aesthetic-detail-note"><span>观察重点</span><p>' + safe(image.focus) + '</p></div>' +
    '<div class="aesthetic-detail-prompt"><div class="aesthetic-detail-prompt-head"><span>给 Agent 的灵感提示</span><button type="button" class="secondary" data-aesthetic-copy>复制</button></div><p>' + safe(image.prompt) + '</p><button type="button" class="primary" data-aesthetic-use>在 Agent 中使用</button></div></section></div></div>';
}

export function inspiration() {
  return '<nav class="inspo-section-tabs" aria-label="设计灵感板块">' +
    '<button type="button" class="inspo-section-tab active" data-inspo-section="aesthetic" aria-pressed="true">审美灵感</button>' +
    '<button type="button" class="inspo-section-tab" data-inspo-section="resources" aria-pressed="false">设计资源</button>' +
    '<button type="button" class="inspo-section-tab" data-inspo-section="methods" aria-pressed="false">设计方法</button></nav>' +
    '<section class="aesthetic-section" id="aesthetic-section"><header class="aesthetic-heading"><div><span class="aesthetic-eyebrow">AESTHETIC INSPIRATION</span><h2>审美灵感</h2></div><p>从完整页面与视觉作品中提取风格语言，并通过预览观察版式、材质和动效的组合。</p></header><div id="aesthetic-category-grid"></div><div id="aesthetic-content"></div></section>' +
    '<section class="resources-section" id="resources-section" hidden><header class="aesthetic-heading"><div><span class="aesthetic-eyebrow">DESIGN RESOURCES</span><h2>设计资源</h2></div><p>浏览精选设计工具、作品集与开源资源，查看案例说明并访问原始网站。</p></header><div id="resource-category-grid"></div><div id="design-resources-content"></div></section>' +
    '<section class="methods-section" id="methods-section" hidden><div id="inspiration-categories">' +
    categoryGridMarkup(inspirationCategories, '全部', 'inspiration-category', '设计方法分类', name => name === '全部' ? inspirationItems.length : inspirationItems.filter(item => item.category === name).length) +
    '</div><div class="reference-toolbar vocab-toolbar inspo-toolbar"><label class="catalog-search"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="inspiration-query" type="search" placeholder="筛选设计方法…" aria-label="搜索设计方法"></label></div>' +
    '<div class="inspo-explorer"><aside class="term-index inspo-index"><div class="term-index-header"><div class="term-columns"><span>设计方法</span><span>类别</span></div><small id="inspiration-count">06 METHODS</small></div><div class="term-list" id="inspiration-list"></div></aside><section id="inspiration-detail" class="detail-panel inspo-detail"></section></div></section>';
}

export function bindInspiration() {
  let category = '全部';
  let aestheticCategory = '全部';
  let resourcesCategory = '全部';
  let query = '';
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  let section = ['methods','resources'].includes(params.get('section')) ? params.get('section') : 'aesthetic';
  let selected = params.get('tip') || 'content-first';
  let selectedImage = params.get('image') || '';
  if (section === 'aesthetic' && aestheticImages.some(image => image.id === selectedImage && image.category === '设计资源')) section = 'resources';
  const aestheticContent = document.querySelector('#aesthetic-content');
  const resourceContent = document.querySelector('#design-resources-content');
  const aestheticCategoryGrid = document.querySelector('#aesthetic-category-grid');
  const resourceCategoryGrid = document.querySelector('#resource-category-grid');
  let videoObserver = null;
  function bindWebsitePreviewVideos(content) {
    const videos = content.querySelectorAll('video[data-lazy-src]');
    if (!videos.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    videoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      const video = entry.target;
      if (entry.isIntersecting) {
        if (!video.src) { video.src = video.dataset.lazySrc; video.load(); }
        video.play().catch(() => {});
      } else video.pause();
    }), {rootMargin:'120px 0px'});
    videos.forEach(video => videoObserver.observe(video));
  }
  function updateHash() {
    const detail = (section === 'aesthetic' && aestheticImages.some(image => image.id === selectedImage && image.category !== '设计资源')) ||
      (section === 'resources' && aestheticImages.some(image => image.id === selectedImage && image.category === '设计资源'));
    const query = section === 'methods' && selected ? '&tip=' + encodeURIComponent(selected) : detail ? '&image=' + encodeURIComponent(selectedImage) : '';
    history.replaceState(null,'','#inspiration?section=' + section + query);
  }
  function renderAesthetic() {
    videoObserver?.disconnect();
    videoObserver = null;
    aestheticContent.querySelectorAll('video').forEach(video => video.pause());
    resourceContent.querySelectorAll('video').forEach(video => video.pause());
    if (section === 'methods') return;
    const content = section === 'resources' ? resourceContent : aestheticContent;
    const categoryGrid = section === 'resources' ? resourceCategoryGrid : aestheticCategoryGrid;
    const selectedCategory = section === 'resources' ? resourcesCategory : aestheticCategory;
    const image = aestheticImages.find(entry => entry.id === selectedImage && (entry.category === '设计资源') === (section === 'resources'));
    categoryGrid.hidden = Boolean(image);
    if (!image) {
      const filters = galleryCategories(section);
      categoryGrid.innerHTML = categoryGridMarkup(filters, selectedCategory,
        section === 'resources' ? 'resource-category' : 'aesthetic-category',
        section === 'resources' ? '设计资源分类' : '审美灵感分类',
        name => name === '全部' ? galleryImages(section).length : galleryImages(section).filter(entry => galleryCategory(entry, section) === name).length);
      categoryGrid.querySelectorAll('[data-aesthetic-category]').forEach(button => button.onclick = () => { aestheticCategory = button.dataset.aestheticCategory; renderAesthetic(); });
      categoryGrid.querySelectorAll('[data-resource-category]').forEach(button => button.onclick = () => { resourcesCategory = button.dataset.resourceCategory; renderAesthetic(); });
      content.innerHTML = aestheticGallery(section, selectedCategory) +
        (selectedCategory === '全部' ? (section === 'aesthetic' ? related('极简网站') : '<p><a href="#resources">浏览设计工程资源导航 →</a></p>') : '');
      bindWebsitePreviewVideos(content);
      return;
    }
    content.innerHTML = aestheticDetail(image);
    content.querySelector('[data-aesthetic-copy]').onclick = async event => {
      const button = event.currentTarget;
      try { await navigator.clipboard.writeText(image.prompt); button.textContent = '已复制'; }
      catch { button.textContent = '剪贴板不可用'; }
    };
    content.querySelector('[data-aesthetic-use]').onclick = () => {
      sessionStorage.setItem('form-agent-prefill', image.prompt);
      location.hash = 'agent';
    };
    const art = content.querySelector('.ning-art--large');
    art?.addEventListener('pointermove', event => {
      const bounds = art.getBoundingClientRect();
      const x = Math.max(0,Math.min(100,((event.clientX - bounds.left) / bounds.width) * 100));
      const y = Math.max(0,Math.min(100,((event.clientY - bounds.top) / bounds.height) * 100));
      art.style.setProperty('--spot-x',x + '%');
      art.style.setProperty('--spot-y',y + '%');
      art.style.setProperty('--cube-rx',((50 - y) * .28) + 'deg');
      art.style.setProperty('--cube-ry',((x - 50) * .36) + 'deg');
    });
    art?.addEventListener('pointerleave',() => {
      ['--spot-x','--spot-y','--cube-rx','--cube-ry'].forEach(property => art.style.removeProperty(property));
    });
  }
  function setSection(next, resetImage = true) {
    section = next;
    if (resetImage) selectedImage = '';
    document.querySelector('#aesthetic-section').hidden = section !== 'aesthetic';
    document.querySelector('#resources-section').hidden = section !== 'resources';
    document.querySelector('#methods-section').hidden = section !== 'methods';
    document.querySelectorAll('[data-inspo-section]').forEach(button => {
      const active = button.dataset.inspoSection === section;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    updateHash();
    renderAesthetic();
  }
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
    updateHash();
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
  document.querySelectorAll('[data-inspo-section]').forEach(button=>button.onclick=()=>setSection(button.dataset.inspoSection));
  document.querySelectorAll('[data-inspiration-category]').forEach(button=>button.onclick=()=>{category=button.dataset.inspirationCategory;render();});
  document.querySelector('#inspiration-query').oninput=event=>{query=event.target.value.trim().toLowerCase();render();};
  setSection(section, false);
  render();
}
