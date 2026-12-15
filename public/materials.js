import { classifyMaterial } from './model-api.js';

const categories = [
  {id:'inspiration',name:'设计灵感',icon:'✦'},
  {id:'motion',name:'交互动效',icon:'⌁'},
  {id:'styles',name:'UI 风格',icon:'▦'}
];
const categoryById = id => categories.find(category => category.id === id) || categories[0];
const dbName = 'form-ui-materials-v1';
const storeName = 'assets';
const tokenKey = 'form-materials-admin-token';
const allowedTypes = new Set(['image/svg+xml','image/png','image/jpeg','image/webp','image/gif','image/avif']);
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

function openDatabase() {
  return new Promise((resolve,reject) => {
    const request = indexedDB.open(dbName,1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName,{keyPath:'id'});
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('无法打开本机素材库。'));
  });
}

async function localAssets() {
  const db = await openDatabase();
  return new Promise((resolve,reject) => {
    const request = db.transaction(storeName,'readonly').objectStore(storeName).getAll();
    request.onerror = () => reject(request.error || new Error('无法读取本机素材库。'));
    request.onsuccess = event => { resolve(event.target.result.sort((a,b) => b.createdAt.localeCompare(a.createdAt))); db.close(); };
  });
}

async function putLocal(asset) {
  const db = await openDatabase();
  return new Promise((resolve,reject) => {
    const request = db.transaction(storeName,'readwrite').objectStore(storeName).put(asset);
    request.onsuccess = () => { db.close(); resolve(); };
    request.onerror = () => { db.close(); reject(request.error || new Error('本机保存失败。')); };
  });
}

async function deleteLocal(id) {
  const db = await openDatabase();
  return new Promise((resolve,reject) => {
    const request = db.transaction(storeName,'readwrite').objectStore(storeName).delete(id);
    request.onsuccess = () => { db.close(); resolve(); };
    request.onerror = () => { db.close(); reject(request.error || new Error('删除失败。')); };
  });
}

function readFile(file) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('读取图片失败。'));
    reader.readAsDataURL(file);
  });
}

async function previewForModel(file) {
  if (!file || !globalThis.createImageBitmap) return '';
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { return ''; }
  const scale = Math.min(1,768 / Math.max(bitmap.width,bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1,Math.round(bitmap.width * scale));
  canvas.height = Math.max(1,Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close();
  const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/jpeg',.72));
  return blob ? readFile(blob) : '';
}

function safeHttpUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return ['http:','https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

function ruleSuggestion(title,sourceUrl) {
  const text = `${title} ${sourceUrl}`.toLowerCase();
  const terms = {
    inspiration:['灵感','参考','inspiration','moodboard','mood board','concept','idea','创意','视觉参考'],
    motion:['动效','交互','动画','motion','animation','transition','gesture','microinteraction','转场','手势'],
    styles:['风格','界面','配色','ui','style','theme','palette','screen','design system','视觉规范']
  };
  const score = Object.fromEntries(Object.entries(terms).map(([category,words]) => [category,words.reduce((sum,word) => sum + (text.includes(word) ? Math.max(1,word.length / 3) : 0),0)]));
  const category = Object.entries(score).sort((a,b) => b[1]-a[1])[0];
  return {category:category[1] ? category[0] : 'inspiration',tags:category[1] ? [categoryById(category[0]).name] : ['待补充标签'],summary:''};
}

function endpoint(path) {
  const base = String(window.FORM_MATERIALS_API_BASE || '').trim().replace(/\/+$/,'');
  return base ? new URL('/api/assets' + path,base).href : '/api/assets' + path;
}

async function responseJson(response) {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `请求失败（HTTP ${response.status}）`);
  return result;
}

export function materials() {
  return `<section class="materials-library">
    <div class="materials-toolbar">
      <div class="materials-storage"><span class="materials-storage-dot"></span><div><b id="materials-storage-label">正在读取素材库</b><small id="materials-storage-note">新素材会在打开网站时加载</small></div></div>
      <div class="materials-toolbar-actions"><label class="materials-search"><span aria-hidden="true">⌕</span><input id="materials-query" type="search" placeholder="搜索名称、网址或标签" aria-label="搜索我的素材"></label><button type="button" class="secondary" id="materials-admin">管理权限</button><button type="button" class="primary" id="materials-add">＋ 添加素材</button></div>
    </div>
    <div class="materials-filters" role="group" aria-label="按素材分类"><button type="button" class="active" data-material-filter="all" aria-pressed="true">全部 <small id="materials-all-count">0</small></button>${categories.map(category => `<button type="button" data-material-filter="${category.id}" aria-pressed="false">${category.icon} ${category.name} <small data-material-count="${category.id}">0</small></button>`).join('')}</div>
    <p id="materials-message" class="materials-message" role="status"></p>
    <div id="materials-grid" class="materials-grid"></div>
    <p id="materials-empty" class="materials-empty" hidden>还没有素材。上传图片或粘贴网址开始整理。</p>
    <dialog id="material-editor" class="material-dialog"><form id="material-form" class="material-form">
      <div class="material-dialog-head"><div><span class="eyebrow">ADD TO YOUR LIBRARY</span><h2 id="material-editor-title">添加素材</h2></div><button type="button" class="material-close" data-material-close aria-label="关闭">×</button></div>
      <label>素材名称<input id="material-title" maxlength="140" placeholder="例如：玻璃拟态仪表盘" required></label>
      <label>分类<select id="material-category">${categories.map(category => `<option value="${category.id}">${category.name}</option>`).join('')}</select></label>
      <div class="material-classify-row"><button type="button" class="secondary" id="material-suggest">自动推荐分类</button><small>视觉分类会把缩略图发送给你配置的 API；否则按名称和网址推荐。</small></div>
      <label>图片<input id="material-file" type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp,image/gif,image/avif"><small>SVG、PNG、JPEG、WebP、GIF 或 AVIF，最大 8 MB。网址素材可以不附图片。</small></label>
      <div id="material-image-preview" class="material-image-preview" hidden></div>
      <label>来源网址<input id="material-url" type="url" placeholder="https://…"></label>
      <label>标签<input id="material-tags" maxlength="240" placeholder="玻璃、暗色、金融"></label>
      <label>备注<textarea id="material-summary" maxlength="500" rows="3" placeholder="记录你想保留的设计特点"></textarea></label>
      <div id="material-form-message" class="material-form-message" role="status"></div>
      <div class="material-dialog-actions"><button type="button" class="secondary" data-material-close>取消</button><button type="submit" class="primary">保存素材</button></div>
    </form></dialog>
    <dialog id="material-admin-dialog" class="material-dialog"><form id="material-admin-form" class="material-form">
      <div class="material-dialog-head"><div><span class="eyebrow">CLOUD LIBRARY</span><h2>素材库管理</h2></div><button type="button" class="material-close" data-admin-close aria-label="关闭">×</button></div>
      <p>云端素材对访客公开浏览；管理口令只用于验证新增、修改和删除权限，不会写进素材或网址。</p>
      <label>管理员口令<input id="material-admin-token" type="password" autocomplete="current-password" required></label>
      <div id="material-admin-message" class="material-form-message" role="status"></div>
      <div class="material-dialog-actions"><button type="button" class="secondary" data-admin-close>取消</button><button type="submit" class="primary">验证并继续</button></div>
    </form></dialog>
  </section>`;
}

export function bindMaterials({getModelApiConfig = () => null} = {}) {
  const root = document.querySelector('.materials-library');
  const grid = root.querySelector('#materials-grid');
  const editor = root.querySelector('#material-editor');
  const form = root.querySelector('#material-form');
  const adminDialog = root.querySelector('#material-admin-dialog');
  const adminForm = root.querySelector('#material-admin-form');
  const message = root.querySelector('#materials-message');
  const formMessage = root.querySelector('#material-form-message');
  let items = [];
  let selectedFilter = 'all';
  let query = '';
  let remote = false;
  let remoteExpected = false;
  let adminKey = sessionStorage.getItem(tokenKey) || '';
  let isAdmin = false;
  let pendingAdd = false;
  let editingId = '';
  let previewUrl = '';

  const isStaticPages = document.documentElement.dataset.hosting === 'static';
  const configuredApiBase = String(window.FORM_MATERIALS_API_BASE || '').trim();
  const localServer = !configuredApiBase && !isStaticPages && ['localhost','127.0.0.1','::1'].includes(location.hostname);
  remoteExpected = Boolean(configuredApiBase) || !isStaticPages;

  function request(path,options = {},token = adminKey) {
    const headers = new Headers(options.headers || {});
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
    if (token) headers.set('Authorization','Bearer ' + token);
    return fetch(endpoint(path),{...options,headers,credentials:'omit',redirect:'error',cache:'no-store'});
  }

  async function verifyAdmin(token) {
    await responseJson(await request('/session',{method:'GET'},token));
    adminKey = token;
    isAdmin = true;
    sessionStorage.setItem(tokenKey,token);
  }

  async function load() {
    root.querySelector('.materials-storage').dataset.state = 'loading';
    root.querySelector('#materials-storage-label').textContent = '正在读取素材库';
    root.querySelector('#materials-storage-note').textContent = '新素材会在打开网站时加载';
    if (remoteExpected) {
      try {
        const result = await responseJson(await request('',{method:'GET'},''));
        remote = true;
        root.querySelector('.materials-storage').dataset.state = 'online';
        items = Array.isArray(result.items) ? result.items : [];
        if (adminKey) {
          try { await verifyAdmin(adminKey); }
          catch { adminKey='';isAdmin=false;sessionStorage.removeItem(tokenKey); }
        }
        if (localServer && !adminKey) {
          try { await verifyAdmin(''); } catch { /* A configured local token still requires sign-in. */ }
        }
        root.querySelector('#materials-storage-label').textContent = '在线素材库';
        root.querySelector('#materials-storage-note').textContent = '保存后立即同步，访客打开网站时会读取最新内容';
        render();
        return;
      } catch (error) {
        remote = false;
        message.textContent = '云端素材库暂不可用；本次内容只保存在当前浏览器。' + (window.FORM_MATERIALS_API_BASE ? ` ${error.message}` : '');
      }
    }
    try {
      items = await localAssets();
      root.querySelector('.materials-storage').dataset.state = remoteExpected ? 'offline' : 'local';
      root.querySelector('#materials-storage-label').textContent = '当前浏览器素材库';
      root.querySelector('#materials-storage-note').textContent = '使用 IndexedDB 保存，刷新或下次打开仍可见；不会自动同步到其他设备或访客';
    } catch (error) {
      items = [];
      root.querySelector('.materials-storage').dataset.state = 'error';
      message.textContent = error.message;
      root.querySelector('#materials-storage-label').textContent = '本机存储不可用';
    }
    render();
  }

  function imageSource(item) {
    if (item.dataUrl) return item.dataUrl;
    if (!item.imageUrl) return '';
    try {
      const url = new URL(item.imageUrl,window.FORM_MATERIALS_API_BASE || location.origin);
      return ['http:','https:'].includes(url.protocol) ? url.href : '';
    }
    catch { return ''; }
  }

  function visibleItems() {
    return items.filter(item => (selectedFilter === 'all' || item.category === selectedFilter) && (!query || `${item.title} ${item.sourceUrl} ${(item.tags || []).join(' ')} ${item.summary || ''}`.toLowerCase().includes(query)));
  }

  function render() {
    const counts = Object.fromEntries(categories.map(category => [category.id,items.filter(item => item.category === category.id).length]));
    root.querySelector('#materials-all-count').textContent = items.length;
    categories.forEach(category => { root.querySelector(`[data-material-count="${category.id}"]`).textContent = counts[category.id]; });
    root.querySelectorAll('[data-material-filter]').forEach(button => {
      const active = button.dataset.materialFilter === selectedFilter;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    root.querySelector('#materials-admin').textContent = remote ? (isAdmin ? '退出管理' : '管理登录') : '本机管理';
    root.querySelector('#materials-add').disabled = remote && !isAdmin;
    const visible = visibleItems();
    grid.innerHTML = visible.map(item => {
      const category = categoryById(item.category);
      const image = imageSource(item);
      const link = safeHttpUrl(item.sourceUrl);
      const tagList = Array.isArray(item.tags) ? item.tags : [];
      return `<article class="material-card" data-material-id="${esc(item.id)}">
        <div class="material-art">${image ? `<img src="${esc(image)}" alt="${esc(item.title)}" loading="lazy" decoding="async">` : `<div class="material-placeholder"><span>${category.icon}</span><b>${link ? '网页收藏' : category.name}</b></div>`}<span class="material-category">${category.icon} ${category.name}</span></div>
        <div class="material-card-content"><div class="material-card-top"><h2>${esc(item.title)}</h2>${remote && isAdmin ? `<div class="material-card-tools"><button type="button" data-material-edit="${esc(item.id)}" aria-label="编辑 ${esc(item.title)}">编辑</button><button type="button" data-material-delete="${esc(item.id)}" aria-label="删除 ${esc(item.title)}">删除</button></div>` : ''}</div>
          ${item.summary ? `<p>${esc(item.summary)}</p>` : ''}<div class="material-tags">${tagList.map(tag => `<span>${esc(tag)}</span>`).join('')}</div>
          <div class="material-card-footer"><small>${new Date(item.createdAt).toLocaleDateString('zh-CN')}</small>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">打开来源 ↗</a>` : ''}${!remote && !isStaticPages ? `<div class="material-card-tools"><button type="button" data-material-edit="${esc(item.id)}">编辑</button><button type="button" data-material-delete="${esc(item.id)}">删除</button></div>` : ''}${!remote && isStaticPages ? `<div class="material-card-tools"><button type="button" data-material-edit="${esc(item.id)}">编辑</button><button type="button" data-material-delete="${esc(item.id)}">删除</button></div>` : ''}</div>
        </div>
      </article>`;
    }).join('');
    root.querySelector('#materials-empty').hidden = visible.length > 0;
  }

  function requireAdmin() {
    if (!remote || isAdmin) return true;
    pendingAdd = true;
    adminForm.reset();
    root.querySelector('#material-admin-message').textContent = '请使用管理员口令验证后添加素材。';
    adminDialog.showModal();
    return false;
  }

  function openEditor(item = null) {
    if (!requireAdmin()) return;
    editingId = item?.id || '';
    form.reset();
    root.querySelector('#material-editor-title').textContent = item ? '编辑素材' : '添加素材';
    root.querySelector('#material-title').value = item?.title || '';
    root.querySelector('#material-category').value = item?.category || 'inspiration';
    root.querySelector('#material-url').value = item?.sourceUrl || '';
    root.querySelector('#material-tags').value = (item?.tags || []).join('、');
    root.querySelector('#material-summary').value = item?.summary || '';
    formMessage.textContent = item?.dataUrl || item?.imageUrl ? '已有图片会保留；选择新图片可替换。' : '';
    const preview = root.querySelector('#material-image-preview');
    const source = item && imageSource(item);
    preview.hidden = !source;
    preview.innerHTML = source ? `<img src="${esc(source)}" alt="${esc(item.title)}">` : '';
    editor.showModal();
  }

  function closeEditor() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = '';
    editor.close();
  }

  async function autoSuggest() {
    const file = root.querySelector('#material-file').files[0];
    const title = root.querySelector('#material-title').value.trim() || file?.name || '';
    const sourceUrl = root.querySelector('#material-url').value.trim();
    const button = root.querySelector('#material-suggest');
    button.disabled = true;
    button.textContent = '正在分析…';
    const config = getModelApiConfig();
    try {
      let suggestion;
      if (config) {
        const thumbnail = await previewForModel(file);
        suggestion = await classifyMaterial(config,{title,sourceUrl,imageData:thumbnail});
        formMessage.textContent = '视觉模型已推荐分类和标签，请确认后保存。图片缩略图已发送给当前 API 服务商。';
      } else {
        suggestion = ruleSuggestion(title,sourceUrl);
        formMessage.textContent = '已按名称和网址给出分类建议。配置视觉 API 后，可按图片内容分析。';
      }
      root.querySelector('#material-category').value = suggestion.category;
      if (suggestion.tags?.length) root.querySelector('#material-tags').value = suggestion.tags.join('、');
      if (suggestion.summary && !root.querySelector('#material-summary').value.trim()) root.querySelector('#material-summary').value = suggestion.summary;
    } catch (error) {
      const suggestion = ruleSuggestion(title,sourceUrl);
      root.querySelector('#material-category').value = suggestion.category;
      root.querySelector('#material-tags').value = suggestion.tags.join('、');
      formMessage.textContent = `${error.message} 已改用名称和网址关键词推荐分类。`;
    } finally {
      button.disabled = false;
      button.textContent = '自动推荐分类';
    }
  }

  async function save(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const file = root.querySelector('#material-file').files[0];
    const title = root.querySelector('#material-title').value.trim();
    const category = root.querySelector('#material-category').value;
    const sourceUrl = safeHttpUrl(root.querySelector('#material-url').value.trim());
    const tags = root.querySelector('#material-tags').value.split(/[，,、]/).map(tag => tag.trim()).filter(Boolean).slice(0,12);
    const summary = root.querySelector('#material-summary').value.trim();
    if (!title) { formMessage.textContent = '请填写素材名称。'; return; }
    if (root.querySelector('#material-url').value.trim() && !sourceUrl) { formMessage.textContent = '请输入有效的 HTTP 或 HTTPS 来源网址。'; return; }
    if (file && (!allowedTypes.has(file.type) || file.size > 8*1024*1024)) { formMessage.textContent = '图片格式不支持或超过 8 MB。'; return; }
    if (!file && !sourceUrl && !(editingId && (items.find(item => item.id === editingId)?.imageUrl || items.find(item => item.id === editingId)?.dataUrl))) { formMessage.textContent = '请上传图片或填写来源网址。'; return; }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    formMessage.textContent = '正在保存…';
    try {
      const prior = items.find(item => item.id === editingId);
      const data = file ? await readFile(file) : '';
      const asset = {
        id:editingId || crypto.randomUUID().replaceAll('-',''),title,category,sourceUrl,
        tags,summary,createdAt:prior?.createdAt || new Date().toISOString(),
        ...(data ? {dataUrl:data,mime:file.type,size:file.size} : {}),
        ...(prior?.dataUrl && !data ? {dataUrl:prior.dataUrl,mime:prior.mime,size:prior.size} : {}),
        ...(prior?.imageUrl && !data ? {imageUrl:prior.imageUrl,mime:prior.mime,size:prior.size} : {})
      };
      if (remote) {
        const body = {title,category,sourceUrl,tags,summary,...(data ? {data} : {})};
        await responseJson(await request(editingId ? `/${encodeURIComponent(editingId)}` : '',{method:editingId ? 'PATCH' : 'POST',body:JSON.stringify(body)}));
        await load();
      } else {
        await putLocal(asset);
        items = await localAssets();
        render();
      }
      closeEditor();
    } catch (error) {
      formMessage.textContent = error.message;
    } finally { submit.disabled = false; }
  }

  root.querySelectorAll('[data-material-filter]').forEach(button => button.addEventListener('click',() => { selectedFilter=button.dataset.materialFilter;render(); }));
  root.querySelector('#materials-query').addEventListener('input',event => { query=event.target.value.trim().toLowerCase();render(); });
  root.querySelector('#materials-add').addEventListener('click',() => openEditor());
  root.querySelector('#materials-admin').addEventListener('click',() => {
    if (!remote) { message.textContent='当前使用本机 IndexedDB；素材仅在这个浏览器保存。'; return; }
    if (isAdmin) { sessionStorage.removeItem(tokenKey);adminKey='';isAdmin=false;render();return; }
    pendingAdd=false;adminForm.reset();root.querySelector('#material-admin-message').textContent='输入管理员口令以维护云端素材。';adminDialog.showModal();
  });
  root.querySelector('#material-suggest').addEventListener('click',autoSuggest);
  form.addEventListener('submit',save);
  root.querySelectorAll('[data-material-close]').forEach(button => button.addEventListener('click',closeEditor));
  root.querySelectorAll('[data-admin-close]').forEach(button => button.addEventListener('click',() => adminDialog.close()));
  root.querySelector('#material-file').addEventListener('change',event => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 8*1024*1024 || !allowedTypes.has(file.type)) { formMessage.textContent='图片格式不支持或超过 8 MB。';event.target.value='';return; }
    if (!root.querySelector('#material-title').value.trim()) root.querySelector('#material-title').value=file.name.replace(/\.[^.]+$/,'');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    const preview = root.querySelector('#material-image-preview');
    preview.innerHTML = `<img src="${previewUrl}" alt="${esc(file.name)}">`;
    preview.hidden = false;
  });
  root.querySelector('#material-url').addEventListener('change',event => {
    if (!root.querySelector('#material-title').value.trim()) {
      try { root.querySelector('#material-title').value = new URL(event.target.value).hostname.replace(/^www\./,''); }
      catch {}
    }
  });
  grid.addEventListener('click',async event => {
    const edit = event.target.closest('[data-material-edit]');
    const remove = event.target.closest('[data-material-delete]');
    if (edit) { openEditor(items.find(item => item.id === edit.dataset.materialEdit));return; }
    if (!remove) return;
    const item = items.find(entry => entry.id === remove.dataset.materialDelete);
    if (!item || !confirm(`删除“${item.title}”？`)) return;
    try {
      if (remote) await responseJson(await request(`/${encodeURIComponent(item.id)}`,{method:'DELETE'}));
      else await deleteLocal(item.id);
      await load();
    } catch (error) { message.textContent=error.message; }
  });
  adminForm.addEventListener('submit',async event => {
    event.preventDefault();
    const input=root.querySelector('#material-admin-token');
    const submit=adminForm.querySelector('[type="submit"]');
    submit.disabled=true;
    root.querySelector('#material-admin-message').textContent='正在验证…';
    try {
      await verifyAdmin(input.value);
      adminDialog.close();
      render();
      if (pendingAdd) { pendingAdd=false;openEditor(); }
    } catch (error) {
      root.querySelector('#material-admin-message').textContent=error.message;
      input.focus();
    } finally { submit.disabled=false; }
  });
  load();
}
