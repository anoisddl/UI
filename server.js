import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { compose, renderUpload } from './public/library.js';
import { handleRpc } from './mcp.js';

const maxUpload = 8 * 1024 * 1024;
const demos = new URL('./data/', import.meta.url);
const publicFiles = new Map([
  ['/', ['index.html','text/html']], ['/style.css',['style.css','text/css']],
  ['/stringer.css',['stringer.css','text/css']], ['/style-catalog.js',['style-catalog.js','text/javascript']],
  ['/motion-library.css',['motion-library.css','text/css']], ['/creative-studio.css',['creative-studio.css','text/css']],
  ['/skills/frontend-motion-ui/demo.html',['skills/frontend-motion-ui/demo.html','text/html']],
  ['/skills/frontend-motion-ui/SKILL.md',['skills/frontend-motion-ui/SKILL.md','text/markdown']],
  ['/design-guides.js',['design-guides.js','text/javascript']], ['/iw.json',['iw.json','application/json']],
  ['/skill-index.js',['skill-index.js','text/javascript']], ['/iw.json',['iw.json','application/json']],
  ['/design-skills.css',['design-skills.css','text/css']], ['/design-skills.js',['design-skills.js','text/javascript']],
  ['/app.js',['app.js','text/javascript']], ['/model-api.js',['model-api.js','text/javascript']],
  ['/motion-library.js',['motion-library.js','text/javascript']], ['/creative-studio.js',['creative-studio.js','text/javascript']], ['/library.js',['library.js','text/javascript']],
  ['/reference-content.js',['reference-content.js','text/javascript']], ['/reference-pages.js',['reference-pages.js','text/javascript']],
  ['/assets/inspiration/light-glow-01.png',['assets/inspiration/light-glow-01.png','image/png']],
  ['/assets/inspiration/light-glow-02.png',['assets/inspiration/light-glow-02.png','image/png']],
  ['/assets/inspiration/light-glow-03.png',['assets/inspiration/light-glow-03.png','image/png']]
]);

function json(response, status, value) {
  response.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
  response.end(JSON.stringify(value));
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
    const url = new URL(request.url,'http://localhost');
    const path = url.pathname;
    if ((request.method === 'GET' || request.method === 'HEAD') && /^\/inspiration\/?$/.test(path)) {
      response.writeHead(302,{Location:'/#inspiration?section=aesthetic'}).end();
      return;
    }
    if ((request.method === 'GET' || request.method === 'HEAD') && /^\/skills\/?$/.test(path)) {
      response.writeHead(302,{Location:'/#skills?cat=ui'}).end();
      return;
    }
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
      response.writeHead(200,{'Content-Type':mime + (mime.startsWith('image/') ? '' : '; charset=utf-8'),'Cache-Control':mime.startsWith('text/')||mime==='application/javascript'?'no-cache':'public, max-age=300','X-Content-Type-Options':'nosniff'});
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
