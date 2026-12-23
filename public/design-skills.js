import {guideSkills,guideCover,mountGuide} from './design-guides.js';
const motionRoot='./skills/frontend-motion-ui/';
const motionSkill={
 slug:'frontend-motion-ui',name:'20 Frontend Motion UI',original:true,local:true,cat:'动效',groups:['UI','动效'],tags:['动画与动效','微交互','界面与网页设计'],
 title:'20 个深色微交互动效 · 截图复刻版',author:'冻冻梨 UI',repo:'冻冻梨 UI',badge:'本站制作',rights:'截图复刻版',
 url:new URL(motionRoot+'demo.html',location.href).href,
 verdict:'从磁吸工具栏到流体光球，点击重播任意一项。根据参考截图重新设计，部分被遮挡的细节为推定实现。',
 best_for:['深色仪表盘、按钮反馈、数据动效','下载 SKILL.md，放入技能目录的 frontend-motion-ui 文件夹，或作为附件发给 AI。'],
 platforms:['Codex','Claude Code'],search:'20 frontend motion ui muse dark 3d 深色 高级 动效 微交互 磁吸 动画 界面与网页 codex claude code magnetic dock 磁吸工具栏 liquid morph toggle 液态开关 border beam cta 流光边框 hold-to-confirm 长按确认 tactile split pill 分段胶囊 3d holo tilt card 全息卡片 bento metrics 指标卡组 volumetric bloom 体积辉光 glass weather prism 玻璃天气 morphing audio bar 音频胶囊 elastic sliding tabs 弹性标签 dynamic island 灵动岛 command palette 命令面板 stacked toast cascade 堆叠通知 orbital radial menu 环形菜单 rolling slot counter 滚动计数 kinetic scramble 乱码解码 live sparkline 实时折线 rubber scrub slider 弹性进度条 ai fluid orb 流体光球'
};
import { groups, mergeSkills } from './skill-index.js';
const featuredUiOrder = [
  'stringers', 'anthropic-frontend-design', 'skullet', 'claude-skill', 'hue',
  'ai-website-cloner-template', 'awesome-design-skills', 'ibelick-ui-skills',
  'design-extract', 'hallmark', 'awesome-ios-design-md', 'next-shadcn-admin-dashboard',
  'dashboard-design-skill', 'huashu-design', 'impeccable', 'moe-ui-skill',
  'shadcn-ui-ui', 'coss-ui', 'chunui', 'endfield-ui-skill', 'kokonutui',
  'tweakcn', 'appllama-skills', 'boardui', 'taste-skill', 'stark',
  'edisonmbli-refactoring-ui-skill', 'google-design-md', 'apple-hig-designer', 'astryx'
];
const featuredUiRank = new Map(featuredUiOrder.map((slug, index) => [slug, index]));

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const safeUrl = value => {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
  catch { return ''; }
};
const stars = value => {
  const number = Number(value) || 0;
  return number >= 1000 ? `${(number / 1000).toFixed(number >= 100000 ? 1 : 1).replace(/\.0$/, '')}k` : String(number);
};
const formatNumber = value => new Intl.NumberFormat('zh-CN').format(value);

function previewMarkup(skill, index, classes = '') {
  const url = safeUrl(skill.preview_urls?.[index]);
  if (!url) return `<div class="skill-preview-placeholder ${classes}"><span>暂无演示画面</span></div>`;
  if (/\.mp4(?:\?|$)/i.test(url) || /\.webm(?:\?|$)/i.test(url)) {
    return `<video class="${classes}" src="${escape(url)}" autoplay muted loop playsinline preload="none" aria-label="${escape(skill.name)} 演示效果"></video>`;
  }
  return `<img class="${classes}" src="${escape(url)}" alt="${escape(skill.name)} 演示效果" loading="lazy" referrerpolicy="no-referrer">`;
}

function previewButtons(skill, current, prefix = '') {
  if ((skill.preview_urls?.length ?? 0) < 2) return '';
  return `<div class="skill-preview-switch" aria-label="切换成品">${skill.preview_urls.map((_, index) => `<button type="button" data-skill-preview="${escape(skill.slug)}" data-preview-index="${index}" class="${index === current ? 'active' : ''}" aria-pressed="${index === current}">${prefix}${index + 1}${prefix ? ' 件' : ''}</button>`).join('')}</div>`;
}

function skillCard(skill, previews, favorites) {
  const preview = previews.get(skill.slug) ?? 0;
  const repoUrl = safeUrl(skill.url);
  const reportUrl = safeUrl(skill.report_url);
  return `<article class="skill-card" data-skill-card="${escape(skill.slug)}">
    ${skill.guide?guideCover(skill):skill.local?`<button class="motion-cover" data-skill-detail="frontend-motion-ui" aria-label="打开 20 Frontend Motion UI"><iframe tabindex="-1" inert title="深色微交互" src="${motionRoot}demo.html#cover"></iframe></button>`:skill.preview_urls?.length?`<div class="skill-card-preview">
      <button type="button" class="skill-preview-open" data-skill-detail="${escape(skill.slug)}" aria-label="查看 ${escape(skill.name)} 的演示详情">${previewMarkup(skill, preview)}</button>
      ${previewButtons(skill, preview, '第 ')}
    </div>`:`<button class="ai-text" data-skill-detail="${escape(skill.slug)}"><small>${escape(groups[skill.cat])}　↗</small><strong>${escape(skill.tags.slice(0,2).join(" · "))}</strong><span>${escape(skill.author)}</span></button>`}
    <div class="skill-card-body">
      <div class="skill-card-title-row">
        <button type="button" class="skill-name-button" data-skill-detail="${escape(skill.slug)}"><h3>${escape(skill.name)}</h3></button>
        <span class="skill-stars">${skill.stars==null?'':'★ '+stars(skill.stars)}</span>
      </div>
      <div class="skill-card-meta"><span>${escape(skill.badge || '开源 Skill')}</span><a href="${escape(repoUrl)}" target="_blank" rel="noopener noreferrer">${escape(skill.repo||skill.author||"项目主页")} ↗</a></div>
      <p class="skill-card-description">${escape(skill.verdict || skill.title)}</p>
      <div class="skill-card-bottom">
        <span class="skill-sample-title">${escape(skill.license)} ${skill.rights}</span>
        <div class="skill-card-actions">
          <button data-fav="${escape(skill.slug)}" aria-pressed="${favorites.has(skill.slug)}">${favorites.has(skill.slug)?'★ 已收藏':'☆ 收藏'}</button>
          <button data-skill-detail="${escape(skill.slug)}">详情</button>
          ${skill.preview_urls?.length>1?`<button data-skill-compare="${escape(skill.slug)}">看对比</button>`:''}
          ${reportUrl ? `<a href="${escape(reportUrl)}" target="_blank" rel="noopener noreferrer">实测报告 ↗</a>` : ''}
        </div>
      </div>
    </div>
  </article>`;
}

function dialogMarkup() {
  return `<dialog class="skill-dialog" id="skill-dialog" aria-labelledby="skill-dialog-title"><button type="button" class="skill-dialog-close" data-skill-close aria-label="关闭">×</button><div id="skill-dialog-content"></div></dialog>`;
}

export function designSkillsPage() {
  return `<section class="skill-library" aria-label="AI Skill 库">
    <div class="skill-library-heading">
      <div><h2>AI Skill 库</h2><p>浏览设计实测与 <a href="https://inspirationworld.ai/zh-cn/skills" target="_blank" rel="noopener">AI 灵感世界 ↗</a> 精选，查找适合你的技能。</p></div>

    </div>
    <a class="guide-link" href="#skills/guidelines">设计规范 · 6 套交互示例 →</a>
    <div class="skill-category-tabs" id="skill-views"></div>
    <div id="skill-storage" hidden>浏览器存储不可用，收藏仅本次浏览有效。</div>
    <div class="skill-catalog-dock">
      <section class="catalog-categories" id="skill-categories" aria-label="Skill 分类"></section>
      <div class="catalog-toolbar"><div class="catalog-category-current"><span>当前分类</span><strong id="skill-current">全部 Skill</strong></div>
      <div class="skill-search-row"><button class="secondary" id="skill-mode">列表视图</button>
        <label class="skill-search"><span aria-hidden="true">⌕</span><input id="skill-query" type="search" placeholder="搜索或描述需求" autocomplete="off"><kbd>/</kbd></label>
        <div class="skill-filter-wrap"><button type="button" class="skill-filter-toggle" id="skill-filter-toggle" aria-expanded="false">☷ 筛选</button><div class="skill-filter-popover" id="skill-filter-popover" hidden></div></div>
      </div>
    </div>
    </div><div class="skill-subcategory-tabs" id="skill-subcategories" aria-label="用途"></div>
    <div class="ai-options">
      <select id="skill-platform" aria-label="平台"><option value="">全部平台</option>${['Codex','Claude Code','Cursor','Gemini CLI','OpenClaw','Copilot','Windsurf'].map(p=>'<option>'+p+'</option>').join('')}</select>
      <select id="skill-rights" aria-label="授权"><option value="">全部许可</option><option>可商用（按协议）</option><option>仅限非商业</option><option>授权待确认</option></select>
      <label><input type="checkbox" id="skill-media"> 仅有预览</label>
      <select id="skill-sort" aria-label="排序"><option value="default">默认排序</option><option value="hot">GitHub 星数</option><option value="new">最近收录</option><option value="name">名称排序</option></select>
    </div>
    <div class="skill-results-bar"><strong id="skill-result-count">正在载入…</strong><span id="skill-result-hint"></span></div>
    <div class="skill-grid" id="skill-grid" aria-live="polite"></div>
    <div class="skill-load-more-wrap"><button type="button" class="skill-load-more" id="skill-load-more" hidden>继续看</button></div>
    <p class="skill-feed-error" id="skill-feed-error" hidden>技能列表暂时无法载入。<button type="button" id="skill-retry">重试</button></p>
    <p class="skill-source-note">平台按条目描述匹配，许可参考 GitHub 仓库标注。星数与新收录顺序为收录时快照。</p>
    ${dialogMarkup()}
  </section>`;
}

function getCategoryFromHash() {
  const match = location.hash.match(/[?&]cat=([^&]+)/i) || location.hash.match(/#cat=([^&]+)/i);
  if (!match) return 'all';
  const value = decodeURIComponent(match[1]).toLowerCase();
  if (value === 'ui' || value === '界面与网页') return 'UI';
  if (value.includes('motion') || value.includes('动效')) return '动效';
  if (value.includes('video') || value.includes('视频')) return '视频';
  if (value.includes('graphic') || value.includes('flat') || value.includes('平面')) return '平面';
  return 'all';
}

export function bindDesignSkills() {
  const grid = document.querySelector('#skill-grid');
  const queryInput = document.querySelector('#skill-query');
  const categoryBar = document.querySelector('#skill-categories');
  const subcategoryBar = document.querySelector('#skill-subcategories');
  const filterToggle = document.querySelector('#skill-filter-toggle');
  const filterPopover = document.querySelector('#skill-filter-popover');
  const resultCount = document.querySelector('#skill-result-count');
  const resultHint = document.querySelector('#skill-result-hint');
  const more = document.querySelector('#skill-load-more');
  const error = document.querySelector('#skill-feed-error');
  const dialog = document.querySelector('#skill-dialog');
  const dialogContent = document.querySelector('#skill-dialog-content');
  let skills = [];
  const guidesOnly=location.hash==='#skills/guidelines';
  let category = guidesOnly?'UI':getCategoryFromHash();
  let subcategory = guidesOnly?'设计规范':'all';
  let badgeFilter = 'all';
  let query = '';
  let limit = 30;
  const previews = new Map();


  const $=id=>document.getElementById('skill-'+id);
  let tab='全部 Skills',favorites=new Set();
  try{favorites=new Set(JSON.parse(localStorage.getItem('ddl-stars')||'[]'))}catch{}
  function tabs(id,items,active,data,cls){
    $(id).innerHTML=items.map(([key,label])=>`<button class="${cls} ${active===key?'active':''}" data-${data}="${escape(key)}" aria-pressed="${active===key}">${escape(label)}</button>`).join('');
  }
  function renderCategoryTabs(){
    tabs('views',['全部 Skills','设计精选','GitHub 热门','最近新增','我的收藏'].map(t=>[t,t]),tab,'view','skill-category-tab');
    const total=skills.length;
    categoryBar.innerHTML=`<header class="catalog-category-heading"><div><span>Skill 集合</span></div><button type="button" class="catalog-show-all" data-skill-category="all">查看全部 Skill →</button></header><div class="catalog-category-grid">${Object.entries(groups).map(([id,name])=>`<button class="catalog-category ${category===id?'active':''}" data-skill-category="${id}" aria-pressed="${category===id}"><strong>${name}</strong><span><small>${total?skills.filter(s=>s.groups.includes(id)).length:'…'}</small><b aria-hidden="true">→</b></span></button>`).join('')}<span class="catalog-category-spacer"></span><span class="catalog-category-spacer"></span></div>`;
    $('current').textContent=groups[category]||'全部 Skill';
    const tags=new Map();
    if(category!=='all')for(const s of skills)if(s.groups.includes(category))for(const t of s.tags)tags.set(t,(tags.get(t)||0)+1);
    subcategoryBar.hidden=!tags.size;
    tabs('subcategories',[['all','全部用途'],...[...tags].sort((a,b)=>b[1]-a[1]).map(([t,n])=>[t,t+' '+n])],subcategory,'skill-subcategory','skill-subcategory-tab');
  }
  function filteredSkills(){
    const terms=query.split(/\s+/);
    const out=skills.filter(s=>
      (tab!=='我的收藏'||favorites.has(s.slug))&&(tab!=='设计精选'||s.original)&&
      (tab!=='GitHub 热门'||s.stars>=1000)&&(tab!=='最近新增'||s.rank!=null)&&
      (category==='all'||s.groups.includes(category))&&(subcategory==='all'||s.tags.includes(subcategory))&&
      (badgeFilter==='all'||s.badge===badgeFilter)&&(!$('media').checked||s.guide||s.local||s.preview_urls?.length)&&
      (!$('platform').value||s.platforms.includes($('platform').value))&&(!$('rights').value||s.rights===$('rights').value)&&
      terms.every(t=>s.search.includes(t)));
    const sort=$('sort').value;
    if(sort==='hot')out.sort((a,b)=>(b.stars||0)-(a.stars||0));
    if(sort==='new')out.sort((a,b)=>(a.rank??Infinity)-(b.rank??Infinity));
    if(sort==='name')out.sort((a,b)=>a.name.localeCompare(b.name,'zh'));
    return out;
  }
  $('views').onclick=e=>{
    const b=e.target.closest('[data-view]');if(!b)return;
    if(guidesOnly)history.replaceState(null,'','#skills');
    tab=b.dataset.view;category=subcategory=badgeFilter='all';
    $('platform').value=$('rights').value=query=queryInput.value='';
    $('media').checked=false;
    $('sort').value=tab==='GitHub 热门'?'hot':tab==='最近新增'?'new':'default';
    limit=30;renderFilters();render();
  };
  for(const id of ['media','rights','platform','sort'])$(id).onchange=()=>{limit=30;render()};
  $('mode').onclick=()=>{
    const list=grid.classList.toggle('is-list');
    $('mode').textContent=list?'卡片视图':'列表视图';
  };
  grid.addEventListener('click',e=>{
    const b=e.target.closest('[data-fav]');if(!b)return;
    const key=b.dataset.fav;
    if(favorites.has(key))favorites.delete(key);else favorites.add(key);
    try{localStorage.setItem('ddl-stars',JSON.stringify([...favorites]))}catch{$('storage').hidden=false}
    if(tab==='我的收藏')render();
    else{b.textContent=favorites.has(key)?'★ 已收藏':'☆ 收藏';b.setAttribute('aria-pressed',favorites.has(key))}
  });

  function render() {
    renderCategoryTabs();
    const matching = filteredSkills();
    const shown = matching.slice(0, limit);
    grid.innerHTML = shown.map(skill => skillCard(skill, previews, favorites)).join('');
    resultCount.textContent = `${formatNumber(matching.length)} 个 Skill`;
    resultHint.textContent = !matching.length?'暂无结果，试试其他筛选条件':tab==='最近新增'?'按 AI 灵感世界收录顺序':'';
    more.hidden = matching.length <= limit;
    more.textContent = `继续看 · ${formatNumber(Math.min(limit, matching.length))} / ${formatNumber(matching.length)}`;
    error.hidden = skills.length > 0;
  }

  function mediaTile(skill, index) {
    return `<div class="skill-dialog-media">${previewMarkup(skill, index)}<span>样例 ${index + 1}</span></div>`;
  }

  function openSkill(slug, compare = false) {
    const skill = skills.find(item => item.slug === slug);
    if (!skill) return;
    const images = (skill.preview_urls || []).map((_, index) => mediaTile(skill, index)).join('');
    const install = skill.install_cmd || skill.url;
    const repoUrl = safeUrl(skill.url);
    const reportUrl = safeUrl(skill.report_url);
    dialogContent.innerHTML = `<div class="skill-dialog-heading"><div><span class="skill-dialog-category">${escape(groups[skill.cat])} · ${escape(skill.badge || '开源 Skill')}</span><h2 id="skill-dialog-title">${escape(skill.name)}</h2><p>${escape(skill.title)}</p></div><span class="skill-dialog-stars">${skill.stars==null?'':'★ '+stars(skill.stars)}</span></div>
      <p class="skill-dialog-verdict">${escape(skill.verdict || skill.extra || skill.author || '')}</p>
      <div class="skill-dialog-columns"><section><h3>适用场景</h3><ul>${(skill.best_for || []).map(item => `<li>${escape(item)}</li>`).join('') || '<li>查看项目主页了解具体用法。</li>'}</ul></section><section><h3>使用前留意</h3><ul>${(skill.avoid_when || []).map(item => `<li>${escape(item)}</li>`).join('') || '<li>请在项目中核对技术栈与依赖。</li>'}</ul></section></div>
      <section class="skill-install"><div class="skill-section-heading"><h3>${skill.install_cmd?'安装方式':'项目与使用说明'}</h3><button type="button" data-skill-copy="${escape(slug)}">${skill.install_cmd?'复制命令':'复制链接'}</button></div><code>${escape(install)}</code></section>
      <section class="skill-install"><div class="skill-section-heading"><h3>使用提示词</h3><button data-prompt>复制提示词</button></div><code id="skill-prompt">请使用 ${escape(skill.name)}，围绕「${escape(skill.tags[0])}」完成以下任务：[填写需求]。先确认必要输入与环境，再给出可用成果和检查步骤。参考 ${escape(repoUrl)}</code></section>
      <p class="ai-info">${escape(skill.author||skill.repo?.split('/')[0])} · ${escape(skill.license)} ${skill.rights} · ${escape(skill.platforms.join(' / ')||'适用平台请查看项目说明')}</p>
      ${images?`<section class="skill-demo-section"><h3>${compare?'同题演示样本':'演示效果'}</h3><div class="skill-dialog-gallery">${images}</div></section>`:''}
      <div class="ai-options">相关推荐 ${skills.filter(x=>x!==skill&&x.tags.some(t=>skill.tags.includes(t))).slice(0,3).map(x=>`<button data-related="${escape(x.slug)}">${escape(x.name)}</button>`).join('')}</div>
      ${skill.ref?`<a href="${escape(skill.ref)}" target="_blank" rel="noopener">AI 灵感世界 · 使用指南 ↗</a>`:''}
      <div class="skill-dialog-actions">${repoUrl ? `<a href="${escape(repoUrl)}" target="_blank" rel="noopener noreferrer">项目主页 ↗</a>` : ''}${reportUrl ? `<a href="${escape(reportUrl)}" target="_blank" rel="noopener noreferrer">查看完整实测报告 ↗</a>` : ''}</div>`;
    if(skill.guide)mountGuide(dialogContent,skill);
    if(skill.local){
      dialogContent.querySelector('.skill-install').outerHTML=`<section class="skill-install"><div class="skill-section-heading"><h3>交互预览</h3><a download="SKILL.md" href="${motionRoot}SKILL.md">下载 SKILL.md ↓</a></div><iframe class="motion-live" title="20 个深色微交互" src="${motionRoot}demo.html"></iframe><a download="frontend-motion-ui.html" href="${motionRoot}demo.html">下载独立 HTML ↓</a></section>`;
      $('prompt').textContent='请使用 frontend-motion-ui，为我的页面制作一套深色微交互。采用磁吸工具栏、长按确认和滚动数字，支持键盘与减少动态效果，输出可独立运行的 HTML。动效规范 '+new URL(motionRoot+'SKILL.md',location.href).href;
    }
    dialogContent.querySelector('[data-prompt]').onclick=async e=>{
      const b=e.currentTarget;
      try{await navigator.clipboard.writeText($('prompt').textContent);b.textContent='已复制'}catch{b.textContent='请手动复制'}
    };
    dialogContent.querySelectorAll('[data-related]').forEach(b=>b.onclick=()=>openSkill(b.dataset.related));
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }

  function renderFilters() {
    filterPopover.innerHTML = `<span class="skill-filter-title">实测结论</span>${[
      { id: 'all', label: '全部' },
      { id: '值得装', label: '值得装' },
      { id: '看场景备选', label: '看场景备选' }
    ].map(item => `<button type="button" data-skill-badge="${escape(item.id)}" class="${badgeFilter === item.id ? 'active' : ''}" aria-pressed="${badgeFilter === item.id}">${escape(item.label)}</button>`).join('')}`;
  }

  categoryBar.addEventListener('click', event => {
    const button = event.target.closest('[data-skill-category]');
    if (!button) return;
    if(button.dataset.skillCategory==='all'){$('views').firstElementChild.click();return}
    if(guidesOnly)history.replaceState(null,'','#skills');
    category = button.dataset.skillCategory;
    subcategory = 'all'; limit = 30; render();
  });
  subcategoryBar.addEventListener('click', event => {
    const button = event.target.closest('[data-skill-subcategory]');
    if (!button) return;
    if(guidesOnly)history.replaceState(null,'','#skills');
    subcategory = button.dataset.skillSubcategory; limit = 30; render();
  });
  queryInput.addEventListener('input', event => { query = event.target.value.trim().toLowerCase(); limit = 30; render(); });
  filterToggle.addEventListener('click', () => {
    filterPopover.hidden = !filterPopover.hidden;
    filterToggle.setAttribute('aria-expanded', String(!filterPopover.hidden));
  });
  filterPopover.addEventListener('click', event => {
    const button = event.target.closest('[data-skill-badge]');
    if (!button) return;
    badgeFilter = button.dataset.skillBadge;
    filterPopover.hidden = true;
    filterToggle.setAttribute('aria-expanded', 'false');
    renderFilters(); limit = 30; render();
  });
  grid.addEventListener('click', async event => {
    const previewButton = event.target.closest('[data-skill-preview]');
    if (previewButton) {
      event.preventDefault();
      const slug = previewButton.dataset.skillPreview;
      previews.set(slug, Number(previewButton.dataset.previewIndex));
      const skill = skills.find(item => item.slug === slug);
      if (skill) {
        const card = previewButton.closest('.skill-card-preview');
        const media = card?.querySelector('.skill-preview-open');
        if (media) media.innerHTML = previewMarkup(skill, previews.get(slug));
        card?.querySelectorAll('[data-skill-preview]').forEach(button => {
          const active = button === previewButton;
          button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
        });
        media?.querySelector('video')?.play().catch(() => {});
      }
      return;
    }
    const compareButton = event.target.closest('[data-skill-compare]');
    if (compareButton) { openSkill(compareButton.dataset.skillCompare, true); return; }
    const detailButton = event.target.closest('[data-skill-detail]');
    if (detailButton) { openSkill(detailButton.dataset.skillDetail); return; }
    const copyButton = event.target.closest('[data-skill-copy]');
    if (copyButton) {
      const skill = skills.find(item => item.slug === copyButton.dataset.skillCopy);
      try { await navigator.clipboard.writeText(skill?.install_cmd || skill?.url); copyButton.textContent = '已复制'; }
      catch { copyButton.textContent = '复制失败'; }
    }
  });
  more.addEventListener('click', () => { limit += 30; render(); });
  dialog.addEventListener('click', async event => {
    if (event.target === dialog || event.target.closest('[data-skill-close]')) { dialog.close(); return; }
    const button = event.target.closest('[data-skill-copy]');
    if (!button) return;
    const skill = skills.find(item => item.slug === button.dataset.skillCopy);
    try { await navigator.clipboard.writeText(skill?.install_cmd || skill?.url); button.textContent = '已复制'; }
    catch { button.textContent = '复制失败'; }
  });
  document.addEventListener('keydown', event => {
    if (document.body.dataset.page !== 'skills' || event.key !== '/' || ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    event.preventDefault(); document.querySelector('#skill-query')?.focus();
  });
  document.querySelector('#skill-retry').addEventListener('click', load);

  async function load() {
    error.hidden = true;
    resultCount.textContent = '正在载入…';
    try {
      const endpoint = document.documentElement.dataset.hosting === 'static'
        ? `./skills-feed.json?v=${Date.now()}`
        : '/api/skills';
      const [original,extra]=await Promise.allSettled([endpoint,'./iw.json'].map(async url=>{
        const r=await fetch(url);if(!r.ok)throw Error();return r.json();
      }));
      if(!grid.isConnected)return;
      const payload={skills:mergeSkills(original.value?.skills||[],extra.value)};
      
      if(!original.value||!extra.value){ $('storage').hidden=false; $('storage').textContent='部分来源暂未加载，刷新可重试。'; }
      skills = payload.skills.slice().sort((a, b) => {
        const aRank = a.cat === 'UI' ? featuredUiRank.get(a.slug) : undefined;
        const bRank = b.cat === 'UI' ? featuredUiRank.get(b.slug) : undefined;
        if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
        if (aRank !== undefined) return -1;
        if (bRank !== undefined) return 1;
        return 0;
      });
      skills.unshift(...guideSkills,motionSkill);
      renderFilters(); render();
      const guide=guideSkills.find(g=>location.hash==='#skills/'+g.slug);
      if(guide) openSkill(guide.slug);
      if(guidesOnly)grid.scrollIntoView({block:'start'});
      if(location.hash==='#skills/frontend-motion-ui')openSkill(motionSkill.slug);
    } catch {
      skills = [];
      error.hidden = false;
      resultCount.textContent = '无法载入 Skill 列表';
    }
  }
  renderFilters();
  load();
}
