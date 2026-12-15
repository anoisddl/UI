import { createServer } from 'node:http';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { compose, renderUpload } from './public/library.js';
import { handleRpc } from './mcp.js';

const maxUpload = 8 * 1024 * 1024;
const demos = new URL('./data/', import.meta.url);
const materialRoot = new URL('./data/materials/', import.meta.url);
const materialMeta = new URL('meta/', materialRoot);
const materialImages = new URL('images/', materialRoot);
const materialTypes = new Map([['image/svg+xml','svg'],['image/png','png'],['image/jpeg','jpg'],['image/webp','webp'],['image/gif','gif'],['image/avif','avif']]);
const materialCategories = new Set(['inspiration','motion','styles']);
const publicFiles = new Map([
  ['/', ['index.html','text/html']], ['/style.css',['style.css','text/css']],
  ['/stringer.css',['stringer.css','text/css']], ['/style-catalog.js',['style-catalog.js','text/javascript']],
  ['/motion-library.css',['motion-library.css','text/css']], ['/creative-studio.css',['creative-studio.css','text/css']],
  ['/design-skills.css',['design-skills.css','text/css']], ['/design-skills.js',['design-skills.js','text/javascript']],
  ['/materials.css',['materials.css','text/css']], ['/materials.js',['materials.js','text/javascript']], ['/materials-config.js',['materials-config.js','text/javascript']],
  ['/app.js',['app.js','text/javascript']], ['/model-api.js',['model-api.js','text/javascript']],
  ['/motion-library.js',['motion-library.js','text/javascript']], ['/creative-studio.js',['creative-studio.js','text/javascript']], ['/library.js',['library.js','text/javascript']],
  ['/reference-content.js',['reference-content.js','text/javascript']], ['/reference-pages.js',['reference-pages.js','text/javascript']]
]);

function json(response, status, value) {
  response.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
  response.end(JSON.stringify(value));
}

function materialAdmin(request) {
  const expected = process.env.ASSET_ADMIN_TOKEN;
  const host = String(request.headers.host || '').replace(/^\[|\]$/g,'').split(':')[0];
  if (!expected && ['localhost','127.0.0.1'].includes(host)) return true;
  if (!expected) return false;
  const supplied = String(request.headers.authorization || '').replace(/^Bearer\s+/i,'');
  const left = Buffer.from(supplied);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index=0; index<left.length; index++) mismatch |= left[index] ^ right[index];
  return mismatch === 0;
}

function parseMaterialImage(data) {
  if (!data) return null;
  const match = /^data:(image\/(?:svg\+xml|png|jpeg|webp|gif|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
  if (!match) return null;
  const [,mime,encoded] = match;
  const bytes = Buffer.from(encoded,'base64');
  if (!bytes.length || bytes.length > maxUpload) return null;
  const signatures = {
    'image/svg+xml': /^\uFEFF?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(bytes.toString('utf8')),
    'image/png': /^\x89PNG\r\n\x1a\n/.test(bytes.toString('latin1')),
    'image/jpeg': /^\xff\xd8\xff/.test(bytes.toString('latin1')),
    'image/webp': /^RIFF[\s\S]{4}WEBP/.test(bytes.toString('latin1')),
    'image/gif': /^GIF8[79]a/.test(bytes.toString('latin1')),
    'image/avif': /^[\s\S]{4}ftyp(?:avif|avis)/.test(bytes.toString('latin1'))
  };
  return signatures[mime] ? {mime,bytes,extension:materialTypes.get(mime)} : null;
}

function materialFields(input) {
  const title = String(input?.title || '').trim().slice(0,140);
  const category = String(input?.category || 'inspiration');
  const sourceUrl = String(input?.sourceUrl || '').trim();
  let safeUrl = '';
  if (sourceUrl) {
    try { const parsed = new URL(sourceUrl); if (!['http:','https:'].includes(parsed.protocol)) return null; safeUrl = parsed.href; }
    catch { return null; }
  }
  if (!title || !materialCategories.has(category)) return null;
  const tags = Array.isArray(input?.tags) ? input.tags.map(tag => String(tag).trim().slice(0,32)).filter(Boolean).slice(0,12) : [];
  const summary = String(input?.summary || '').trim().slice(0,500);
  return {title,category,sourceUrl:safeUrl,tags,summary};
}

async function readMaterial(id) {
  return JSON.parse(await readFile(new URL(id + '.json',materialMeta),'utf8'));
}

async function listMaterials() {
  await mkdir(materialMeta,{recursive:true});
  const names = await readdir(materialMeta);
  const records = await Promise.all(names.filter(name => /^[a-f0-9]{32}\.json$/i.test(name)).map(name => readFile(new URL(name,materialMeta),'utf8').then(JSON.parse).catch(() => null)));
  return records.filter(Boolean).map(({imageKey,...item}) => ({...item,imageUrl:imageKey ? `/api/assets/${item.id}/image` : ''})).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
}

async function assetsRoute(request,response,path) {
  if (request.method === 'GET' && path === '/api/assets/session') {
    if (!process.env.ASSET_ADMIN_TOKEN && !['localhost','127.0.0.1'].includes(String(request.headers.host || '').split(':')[0])) return json(response,503,{error:'云端素材库尚未配置管理员口令。'});
    return materialAdmin(request) ? json(response,200,{ok:true}) : json(response,401,{error:'管理员口令无效。'});
  }
  if (request.method === 'GET' && path === '/api/assets') return json(response,200,{items:await listMaterials()});
  const imageMatch = /^\/api\/assets\/([a-f0-9]{32})\/image$/i.exec(path);
  if (request.method === 'GET' && imageMatch) {
    const item = await readMaterial(imageMatch[1]);
    if (!item.imageKey) return json(response,404,{error:'图片不存在。'});
    const bytes = await readFile(new URL(item.imageKey,materialImages));
    response.writeHead(200,{'Content-Type':item.mime,'Cache-Control':'public, max-age=31536000, immutable','Content-Security-Policy':"default-src 'none'; script-src 'none'; object-src 'none'; base-uri 'none'",'X-Content-Type-Options':'nosniff'});
    return response.end(bytes);
  }
  const itemMatch = /^\/api\/assets\/([a-f0-9]{32})$/i.exec(path);
  if (!['POST','PATCH','DELETE'].includes(request.method)) return json(response,405,{error:'方法不支持。'});
  if (!materialAdmin(request)) return json(response,process.env.ASSET_ADMIN_TOKEN ? 401 : 503,{error:process.env.ASSET_ADMIN_TOKEN ? '管理员口令无效。' : '云端素材库尚未配置管理员口令。'});
  const upload = request.method === 'POST' && path === '/api/assets';
  if (!upload && !itemMatch) return json(response,404,{error:'素材不存在。'});
  if (request.method === 'DELETE') {
    const item = await readMaterial(itemMatch[1]);
    if (item.imageKey) await unlink(new URL(item.imageKey,materialImages)).catch(() => {});
    await unlink(new URL(item.id + '.json',materialMeta));
    return json(response,200,{ok:true});
  }
  const input = await body(request,Math.ceil(maxUpload * 4 / 3) + 65536);
  const fields = materialFields(input);
  const image = input?.data ? parseMaterialImage(input.data) : null;
  if (!fields || (input?.data && !image)) return json(response,400,{error:'素材信息或图片格式无效。图片需为 SVG、PNG、JPEG、WebP、GIF 或 AVIF，最大 8 MB。'});
  if (!image && !fields.sourceUrl && upload) return json(response,400,{error:'请上传图片或填写来源网址。'});
  const id = upload ? randomBytes(16).toString('hex') : itemMatch[1].toLowerCase();
  const prior = upload ? null : await readMaterial(id);
  let imageKey = prior?.imageKey || '';
  let mime = prior?.mime || '';
  let size = prior?.size || 0;
  if (image) {
    if (prior?.imageKey) await unlink(new URL(prior.imageKey,materialImages)).catch(() => {});
    imageKey = id + '.' + image.extension;
    mime = image.mime;
    size = image.bytes.length;
    await mkdir(materialImages,{recursive:true});
    await writeFile(new URL(imageKey,materialImages),image.bytes);
  }
  await mkdir(materialMeta,{recursive:true});
  const record = {id,...fields,mime,size,imageKey,createdAt:prior?.createdAt || new Date().toISOString(),updatedAt:new Date().toISOString()};
  await writeFile(new URL(id + '.json',materialMeta),JSON.stringify(record));
  const {imageKey:storedKey,...publicRecord} = record;
  return json(response,upload ? 201 : 200,{...publicRecord,imageUrl:storedKey ? `/api/assets/${id}/image` : ''});
}

async function body(request, limit) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length <= limit) chunks.push(chunk);
  }
  if (length > limit) throw Object.assign(new Error('上传内容超过大小限制'),{status:413});
  try { return JSON.parse(Buffer.concat(chunks)); }
  catch { throw Object.assign(new Error('请求格式无效'),{status:400}); }
}

function uploadHtml(input) {
  const match = /^data:(image\/(?:svg\+xml|png|jpeg|webp|gif|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(input?.data ?? '');
  if (!match) return null;
  const [,mime,encoded] = match;
  const bytes = Buffer.from(encoded,'base64');
  if (!bytes.length || bytes.length > maxUpload) return null;
  const headers = {
    'image/svg+xml': /^\uFEFF?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i,
    'image/png': /^\x89PNG\r\n\x1a\n/,
    'image/jpeg': /^\xff\xd8\xff/,
    'image/webp': /^RIFF[\s\S]{4}WEBP/,
    'image/gif': /^GIF8[79]a/,
    'image/avif': /^[\s\S]{4}ftyp(?:avif|avis)/
  };
  if (!headers[mime].test(bytes.toString(mime === 'image/svg+xml' ? 'utf8' : 'latin1'))) return null;
  return renderUpload(String(input.title || '设计稿预览').slice(0,100),mime,encoded);
}

export async function route(request,response) {
  try {
    const path = new URL(request.url,'http://localhost').pathname;
    if (request.method === 'POST' && path === '/mcp') {
      const reply = handleRpc(await body(request,128 * 1024));
      if (reply) return json(response,200,reply);
      response.writeHead(202).end();
      return;
    }
    if (request.method === 'GET' && path === '/mcp') {
      response.writeHead(405,{Allow:'POST'}).end();
      return;
    }
    if (path === '/api/assets' || path.startsWith('/api/assets/')) return await assetsRoute(request,response,path);
    if (request.method === 'POST' && path === '/api/compose') {
      const {requirements} = await body(request,16 * 1024) ?? {};
      if (typeof requirements !== 'string' || !requirements.trim()) return json(response,400,{error:'请输入需求'});
      const result = compose(requirements);
      return json(response,200,result);
    }
    if (request.method === 'GET' && path === '/api/skills') {
      const upstream = await fetch('https://stringers.io/skills/reports/cards.jsonl');
      if (!upstream.ok) return json(response,502,{error:'Skill 列表暂不可用'});
      const source = await upstream.text();
      const skills = source.split(/\r?\n/).filter(line => line.trim()).map(line => { try { return JSON.parse(line); } catch { return null; } }).filter(skill => skill && typeof skill.slug === 'string' && typeof skill.cat === 'string');
      response.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=900'});
      return response.end(JSON.stringify({skills}));
    }
    if (request.method === 'POST' && path === '/api/demos') {
      const input = await body(request,Math.ceil(maxUpload * 4 / 3) + 4096);
      const html = uploadHtml(input);
      if (!html) return json(response,400,{error:'文件格式无效。请选择 8 MB 以内的 SVG、PNG、JPEG、WebP、GIF 或 AVIF。'});
      const id = randomBytes(8).toString('base64url');
      await mkdir(demos,{recursive:true});
      await writeFile(new URL(id + '.html', demos),html,{flag:'wx'});
      return json(response,201,{path:'/d/' + id});
    }
    const demo = /^\/d\/([\w-]{11})$/.exec(path);
    if (request.method === 'GET' && demo) {
      const html = await readFile(new URL(demo[1] + '.html',demos));
      response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",'X-Content-Type-Options':'nosniff'});
      return response.end(html);
    }
    if (request.method === 'GET' && publicFiles.has(path)) {
      const [filename,mime] = publicFiles.get(path);
      const contents = await readFile(new URL('./public/' + filename,import.meta.url));
      response.writeHead(200,{'Content-Type':mime + '; charset=utf-8','X-Content-Type-Options':'nosniff'});
      return response.end(contents);
    }
    json(response,404,{error:'页面不存在'});
  } catch (error) {
    if (error.code === 'ENOENT') return json(response,404,{error:'Demo 不存在'});
    if (error.status) return json(response,error.status,{error:error.message});
    console.error(error);
    json(response,500,{error:'服务暂时不可用'});
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createServer(route);
  server.listen(Number(process.env.PORT || 3000),'0.0.0.0',() => console.log('FORM UI Studio listening on port',server.address().port));
}
