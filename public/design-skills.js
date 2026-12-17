const categories = [
  { id: 'all', label: '全部' },
  { id: 'UI', label: '界面与网页' },
  { id: '动效', label: '动效与 3D' },
  { id: '视频', label: '视频' },
  { id: '平面', label: '平面与 PPT' }
];

const uiSubcategories = [
  { id: 'all', label: '全部 UI' },
  { id: 'mobile', label: '手机 App' },
  { id: 'product', label: '产品与后台' },
  { id: 'brand', label: '品牌官网' }
];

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

function skillCard(skill, previews) {
  const preview = previews.get(skill.slug) ?? 0;
  const repoUrl = safeUrl(`https://github.com/${skill.repo}`);
  const reportUrl = safeUrl(skill.report_url);
  return `<article class="skill-card" data-skill-card="${escape(skill.slug)}">
    <div class="skill-card-preview">
      <button type="button" class="skill-preview-open" data-skill-detail="${escape(skill.slug)}" aria-label="查看 ${escape(skill.name)} 的演示详情">${previewMarkup(skill, preview)}</button>
      ${previewButtons(skill, preview, '第 ')}
    </div>
    <div class="skill-card-body">
      <div class="skill-card-title-row">
        <button type="button" class="skill-name-button" data-skill-detail="${escape(skill.slug)}"><h3>${escape(skill.name)}</h3></button>
        <span class="skill-stars">★ <b>${escape(stars(skill.stars))}</b></span>
      </div>
      <div class="skill-card-meta"><span>${escape(skill.badge || '开源 Skill')}</span><a href="${escape(repoUrl)}" target="_blank" rel="noopener noreferrer">${escape(skill.repo)} ↗</a></div>
      <p class="skill-card-description">${escape(skill.verdict || skill.title)}</p>
      <div class="skill-card-bottom">
        <span class="skill-sample-title">${escape(skill.title)}</span>
        <div class="skill-card-actions">
          <button type="button" class="skill-compare" data-skill-compare="${escape(skill.slug)}">▣ 看对比</button>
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
  return `<section class="skill-library" aria-label="设计 Skill 库">
    <div class="skill-library-heading">
      <div><h2>设计 Skill 库</h2><p>实测好用的开源设计 Skill，挑中直接发给 AI 用 · <a href="https://github.com/komako-workshop/awesome-tested-design-skills" target="_blank" rel="noopener noreferrer">GitHub 每日实测榜单 ↗</a></p></div>
      <div class="skill-heading-actions"><a class="skill-connect-link" href="https://github.com/komako-workshop/stringers" target="_blank" rel="noopener noreferrer">把 Skill 库接进你的 AI <span>↗</span></a><a class="skill-github-link" href="https://github.com/komako-workshop/stringers" target="_blank" rel="noopener noreferrer">◉ GitHub <b>★ Star 1.1k</b></a></div>
    </div>
    <div class="skill-catalog-dock">
      <div class="skill-category-tabs" id="skill-categories" aria-label="分类"></div>
      <div class="skill-search-row">
        <label class="skill-search"><span aria-hidden="true">⌕</span><input id="skill-query" type="search" placeholder="搜索或描述需求" autocomplete="off"><kbd>/</kbd></label>
        <div class="skill-filter-wrap"><button type="button" class="skill-filter-toggle" id="skill-filter-toggle" aria-expanded="false">☷ 筛选</button><div class="skill-filter-popover" id="skill-filter-popover" hidden></div></div>
      </div>
    </div>
    <div class="skill-subcategory-tabs" id="skill-subcategories" aria-label="界面与网页子分类"></div>
    <div class="skill-results-bar"><strong id="skill-result-count">正在载入…</strong><span id="skill-result-hint"></span></div>
    <div class="skill-grid" id="skill-grid" aria-live="polite"></div>
    <div class="skill-load-more-wrap"><button type="button" class="skill-load-more" id="skill-load-more" hidden>继续看</button></div>
    <p class="skill-feed-error" id="skill-feed-error" hidden>技能列表暂时无法载入。<button type="button" id="skill-retry">重试</button></p>
    <p class="skill-source-note">演示样本和评测详情可在各项目报告中查看。</p>
    ${dialogMarkup()}
  </section>`;
}

function getCategoryFromHash() {
  const match = location.hash.match(/[?&]cat=([^&]+)/i) || location.hash.match(/#cat=([^&]+)/i);
  if (!match) return 'UI';
  const value = decodeURIComponent(match[1]).toLowerCase();
  if (value === 'ui' || value === '界面与网页') return 'UI';
  if (value.includes('motion') || value.includes('动效')) return '动效';
  if (value.includes('video') || value.includes('视频')) return '视频';
  if (value.includes('graphic') || value.includes('flat') || value.includes('平面')) return '平面';
  return 'all';
}

const isProductUi = skill => /(后台|仪表盘|看板|管理|dashboard|admin|saas|控制台|数据面板|产品界面|工具型)/i.test(`${skill.name} ${skill.title} ${skill.verdict} ${(skill.best_for || []).join(' ')}`);
const isBrandUi = skill => /(官网|品牌|落地页|marketing|landing|brand site|website|店铺主页)/i.test(`${skill.name} ${skill.title} ${skill.verdict} ${(skill.best_for || []).join(' ')}`);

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
  let category = getCategoryFromHash();
  let subcategory = 'all';
  let badgeFilter = 'all';
  let query = '';
  let limit = 30;
  const previews = new Map();

  function renderCategoryTabs() {
    categoryBar.innerHTML = categories.map(item => {
      const amount = item.id === 'all' ? skills.length : skills.filter(skill => skill.cat === item.id).length;
      return `<button type="button" class="skill-category-tab ${category === item.id ? 'active' : ''}" data-skill-category="${escape(item.id)}" aria-pressed="${category === item.id}">${escape(item.label)} <small>${formatNumber(amount)}</small></button>`;
    }).join('');
    const base = skills.filter(skill => category === 'all' || skill.cat === category);
    subcategoryBar.hidden = category !== 'UI';
    if (category === 'UI') {
      const ui = skills.filter(skill => skill.cat === 'UI');
      const counts = {
        all: ui.length,
        mobile: ui.filter(skill => skill.medium?.includes('mobile')).length,
        product: ui.filter(isProductUi).length,
        brand: ui.filter(isBrandUi).length
      };
      subcategoryBar.innerHTML = uiSubcategories.map(item => `<button type="button" class="skill-subcategory-tab ${subcategory === item.id ? 'active' : ''}" data-skill-subcategory="${item.id}" aria-pressed="${subcategory === item.id}">${escape(item.label)} <small>${formatNumber(counts[item.id])}</small></button>`).join('');
    } else subcategoryBar.innerHTML = '';
  }

  function matchesSubcategory(skill) {
    if (category !== 'UI' || subcategory === 'all') return true;
    if (subcategory === 'mobile') return !!skill.medium?.includes('mobile');
    if (subcategory === 'product') return isProductUi(skill);
    if (subcategory === 'brand') return isBrandUi(skill);
    return true;
  }

  function filteredSkills() {
    return skills.filter(skill => {
      if (category !== 'all' && skill.cat !== category) return false;
      if (!matchesSubcategory(skill)) return false;
      if (badgeFilter !== 'all' && skill.badge !== badgeFilter) return false;
      const text = [skill.name, skill.repo, skill.title, skill.verdict, ...(skill.best_for || []), ...(skill.visual_vibe || [])].join(' ').toLowerCase();
      return text.includes(query);
    });
  }

  function render() {
    renderCategoryTabs();
    const matching = filteredSkills();
    const shown = matching.slice(0, limit);
    grid.innerHTML = shown.map(skill => skillCard(skill, previews)).join('');
    resultCount.textContent = `${formatNumber(matching.length)} 个 Skill`;
    resultHint.textContent = query ? `匹配「${queryInput.value.trim()}」` : category === 'UI' ? '实测推荐与演示样本' : '开源设计 Skill 与实测演示';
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
    const install = skill.install_cmd || `https://github.com/${skill.repo}`;
    const repoUrl = safeUrl(`https://github.com/${skill.repo}`);
    const reportUrl = safeUrl(skill.report_url);
    dialogContent.innerHTML = `<div class="skill-dialog-heading"><div><span class="skill-dialog-category">${escape(skill.cat)} · ${escape(skill.badge || '开源 Skill')}</span><h2 id="skill-dialog-title">${escape(skill.name)}</h2><p>${escape(skill.title)}</p></div><span class="skill-dialog-stars">★ ${escape(stars(skill.stars))}</span></div>
      <p class="skill-dialog-verdict">${escape(skill.verdict || '')}</p>
      <div class="skill-dialog-columns"><section><h3>适用场景</h3><ul>${(skill.best_for || []).map(item => `<li>${escape(item)}</li>`).join('') || '<li>查看实测报告了解适用场景。</li>'}</ul></section><section><h3>使用前留意</h3><ul>${(skill.avoid_when || []).map(item => `<li>${escape(item)}</li>`).join('') || '<li>请在项目中核对技术栈与依赖。</li>'}</ul></section></div>
      <section class="skill-install"><div class="skill-section-heading"><h3>安装方式</h3><button type="button" data-skill-copy="${escape(slug)}">复制命令</button></div><code>${escape(install)}</code></section>
      <section class="skill-demo-section"><div class="skill-section-heading"><h3>${compare ? '同题演示样本' : '演示效果'}</h3><span>${(skill.preview_urls || []).length} 个样本</span></div><div class="skill-dialog-gallery">${images || '<p>该条目暂无演示图片。</p>'}</div></section>
      <div class="skill-dialog-actions">${repoUrl ? `<a href="${escape(repoUrl)}" target="_blank" rel="noopener noreferrer">打开 GitHub ↗</a>` : ''}${reportUrl ? `<a href="${escape(reportUrl)}" target="_blank" rel="noopener noreferrer">查看完整实测报告 ↗</a>` : ''}</div>`;
    dialog.showModal();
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
    category = button.dataset.skillCategory;
    subcategory = 'all'; limit = 30; render();
  });
  subcategoryBar.addEventListener('click', event => {
    const button = event.target.closest('[data-skill-subcategory]');
    if (!button) return;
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
      try { await navigator.clipboard.writeText(skill?.install_cmd || `https://github.com/${skill?.repo || ''}`); copyButton.textContent = '已复制'; }
      catch { copyButton.textContent = '复制失败'; }
    }
  });
  more.addEventListener('click', () => { limit += 30; render(); });
  dialog.addEventListener('click', async event => {
    if (event.target === dialog || event.target.closest('[data-skill-close]')) { dialog.close(); return; }
    const button = event.target.closest('[data-skill-copy]');
    if (!button) return;
    const skill = skills.find(item => item.slug === button.dataset.skillCopy);
    try { await navigator.clipboard.writeText(skill?.install_cmd || `https://github.com/${skill?.repo || ''}`); button.textContent = '已复制'; }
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
      const response = await fetch(endpoint, {cache:'no-store'});
      const payload = await response.json();
      if (!response.ok || !Array.isArray(payload.skills)) throw new Error(payload.error || 'Skill 列表暂不可用');
      skills = payload.skills.slice().sort((a, b) => {
        const aRank = a.cat === 'UI' ? featuredUiRank.get(a.slug) : undefined;
        const bRank = b.cat === 'UI' ? featuredUiRank.get(b.slug) : undefined;
        if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
        if (aRank !== undefined) return -1;
        if (bRank !== undefined) return 1;
        return 0;
      });
      renderFilters(); render();
    } catch {
      skills = [];
      error.hidden = false;
      resultCount.textContent = '无法载入 Skill 列表';
    }
  }
  renderFilters();
  load();
}
