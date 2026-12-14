import { visualStyles, designTerms } from './reference-content.js';
import { escapeHtml } from './library.js';

const categories = ['全部', ...new Set(visualStyles.map(item => item.category))];
const termCategories = ['全部', ...new Set(designTerms.map(item => item.category))];
const icon = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H4v12"/></svg>';
const safe = value => escapeHtml(String(value));
const swatches = colors => colors.map(color => '<i style="--chip:' + color + '" title="' + color + '"></i>').join('');
const modeChip = mode => mode === '浅色' ? 'LIGHT' : 'DARK';

function promptForStyle(item) {
  return '请以「' + item.name + '」为视觉参考，为当前项目设计一个' + item.category + '风格的界面。' +
    item.summary + '配色可参考：' + item.palette.join('、') +
    '。结合项目现有组件与设计令牌实现，适配浅色和深色主题，并保证内容可读、交互完整。';
}

function styleCard(item) {
  const colors = item.palette;
  return '<article class="visual-card">' +
    '<div class="style-art" style="--art-bg:' + colors[0] + ';--art-card:' + colors[1] + ';--art-accent:' + colors[2] + ';--art-ink:' + colors[4] + '">' +
      '<div class="art-frame"><div class="art-top"><i></i><i></i><i></i><span>' + safe(item.name) + '</span></div>' +
      '<div class="art-content"><div class="art-sidebar"><i></i><i></i><i></i></div><div class="art-main"><div class="art-label"></div><div class="art-title"></div><div class="art-blocks"><i></i><i></i><i></i></div><div class="art-button"></div></div></div></div>' +
      '<span class="art-index">' + String(item.id.split('-')[0]).slice(0, 2).toUpperCase() + '</span>' +
    '</div>' +
    '<div class="visual-card-body"><div class="visual-card-heading"><div><span class="specimen-kicker">' + safe(item.category) + '</span><h3>' + safe(item.name) + '</h3></div><span class="mode-badge">' + modeChip(item.mode) + '</span></div>' +
      '<p>' + safe(item.summary) + '</p><div class="style-swatches">' + swatches(colors) + '</div>' +
      '<div class="visual-card-actions"><button class="secondary" data-style-copy="' + safe(item.id) + '">' + icon + ' 复制提示词</button><button class="primary" data-style-use="' + safe(item.id) + '">在 Agent 中使用 <span aria-hidden="true">↗</span></button></div>' +
    '</div></article>';
}

export function styleLibrary() {
  return '<div class="reference-toolbar"><div class="filter-track" id="style-categories" aria-label="风格分类">' +
    categories.map((name,index) => '<button class="filter-chip' + (index === 0 ? ' active' : '') + '" data-style-category="' + safe(name) + '" aria-pressed="' + (index === 0) + '">' + safe(name) + '</button>').join('') +
    '</div><div class="reference-controls"><div class="mode-switch" role="group" aria-label="主题模式"><button class="active" data-style-mode="全部" aria-pressed="true">全部</button><button data-style-mode="浅色" aria-pressed="false">浅色</button><button data-style-mode="深色" aria-pressed="false">深色</button></div>' +
    '<label class="catalog-search">' + '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="style-query" type="search" placeholder="搜索风格或场景" aria-label="搜索风格或场景"></label></div></div>' +
    '<div class="reference-summary"><span>精选视觉方向</span><span id="style-count">24 个条目</span></div><div class="style-grid" id="style-grid"></div>' +
    '<p class="source-credit">风格名称、类别与配色参考 <a href="https://stringers.io/styles/" target="_blank" rel="noopener">Stringers Styles</a> 的公开示例；中文说明由 FORM UI Studio 整理。</p>';
}

export function bindStyleLibrary() {
  let category = '全部';
  let mode = '全部';
  let query = '';
  function render() {
    const matching = visualStyles.filter(item =>
      (category === '全部' || item.category === category) &&
      (mode === '全部' || item.mode === mode) &&
      (item.name + ' ' + item.category + ' ' + item.summary).toLowerCase().includes(query)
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

function termDetail(term) {
  const isEdgeFade = term.id === 'edge-fade';
  const example = isEdgeFade
    ? '<div class="fade-demo"><div class="fade-chips"><span>全部</span><span>动效</span><span>内容设计</span><span>AI 交互</span><span>组件与布局</span><span>无障碍</span></div><span class="fade-hint">继续滚动</span></div>'
    : '<div class="term-example-card"><span>' + safe(term.category) + '</span><strong>' + safe(term.term) + '</strong><p>' + safe(term.summary) + '</p></div>';
  return '<div class="term-detail"><div class="specimen-head"><div><span class="specimen-kicker">DESIGN VOCABULARY / ' + String(term.index).padStart(3,'0') + '</span><h2>' + safe(term.term) + '</h2><p class="term-translation-large">' + safe(term.translation) + ' <span>·</span> ' + safe(term.category) + '</p></div><span class="state-pill">词汇条目 ' + String(term.index).padStart(2,'0') + '</span></div>' +
    '<section class="term-description"><span class="section-label">使用说明</span><p>' + safe(term.summary) + '</p></section>' +
    '<section class="term-preview"><div class="panel-head"><h3>界面示例</h3><small>DESIGN DETAIL</small></div>' + example + '</section>' +
    '<section class="prompt-box"><div class="prompt-box-head"><div><span class="section-label">可复制的 Agent 提示词</span><p>把这条设计原则应用到当前项目。</p></div><button class="secondary" id="copy-term">' + icon + ' 复制</button></div><blockquote>' + safe(term.prompt) + '</blockquote><button class="primary" id="use-term">在 Agent 中使用 <span aria-hidden="true">↗</span></button></section>' +
    '<div class="source-credit">词汇名称参考 <a href="https://topinspo.design/vocabulary?term=edge-fade" target="_blank" rel="noopener">Topinspo Design Vocabulary</a>；中文释义与实现提示由 FORM UI Studio 编写。</div></div>';
}

export function vocabulary() {
  return '<div class="reference-toolbar vocab-toolbar"><div class="filter-track" id="term-categories" aria-label="词汇分类">' +
    termCategories.map((name,index) => '<button class="filter-chip' + (index === 0 ? ' active' : '') + '" data-term-category="' + safe(name) + '" aria-pressed="' + (index === 0) + '">' + safe(name) + '</button>').join('') +
    '</div><label class="catalog-search">' + '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="term-query" type="search" placeholder="搜索英文术语或中文释义" aria-label="搜索设计词汇"></label></div>' +
    '<div class="vocab-explorer"><aside class="term-index"><div class="index-heading"><span>词汇索引</span><small id="term-count">105 TERMS</small></div><div class="term-list" id="term-list"></div></aside><section id="term-detail" class="detail-panel vocab-detail"></section></div>' +
    '<p class="source-credit vocab-credit">词汇名称参考 <a href="https://topinspo.design/vocabulary?term=edge-fade" target="_blank" rel="noopener">Topinspo Design Vocabulary</a>；中文说明和可复制提示词由 FORM UI Studio 整理。</p>';
}

export function bindVocabulary() {
  let category = '全部';
  let query = '';
  let selected = 'edge-fade';
  function render() {
    const matching = designTerms.filter(term =>
      (category === '全部' || term.category === category) &&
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
    document.querySelectorAll('[data-term]').forEach(button => button.onclick = () => { selected = button.dataset.term; render(); });
  }
  document.querySelectorAll('[data-term-category]').forEach(button => button.onclick = () => { category = button.dataset.termCategory; render(); });
  document.querySelector('#term-query').oninput = event => { query = event.target.value.trim().toLowerCase(); render(); };
  render();
}
