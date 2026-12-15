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
  ['/app.js',['app.js','text/javascript']], ['/model-api.js',['model-api.js','text/javascript']],
  ['/motion-library.js',['motion-library.js','text/javascript']], ['/creative-studio.js',['creative-studio.js','text/javascript']], ['/library.js',['library.js','text/javascript']],
  ['/reference-content.js',['reference-content.js','text/javascript']], ['/reference-pages.js',['reference-pages.js','text/javascript']]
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
    if (request.method === 'POST' && path === '/api/compose') {
      const {requirements} = await body(request,16 * 1024) ?? {};
      if (typeof requirements !== 'string' || !requirements.trim()) return json(response,400,{error:'请输入需求'});
      const result = compose(requirements);
      return json(response,200,result);
    }
    if (request.method === 'POST' && path === '/api/images') {
      const apiKey=(request.headers.authorization||'').replace(/^Bearer\s+/i,'').trim();
      if (!apiKey.startsWith('sk-') || apiKey.length>512) return json(response,401,{error:{message:'请提供有效的 OpenAI API Key。'}});
      const input=await body(request,16*1024);
      const sizes=new Set(['1024x1024','1536x1024','1024x1536']);
      const qualities=new Set(['low','medium','high']);
      if(typeof input?.prompt!=='string'||!input.prompt.trim()||input.prompt.length>3000)return json(response,400,{error:{message:'请填写不超过 3000 字的图像描述。'}});
      if(!sizes.has(input.size)||!qualities.has(input.quality))return json(response,400,{error:{message:'图像尺寸或质量选项无效。'}});
      try {
        const upstream=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-1',prompt:input.prompt,size:input.size,quality:input.quality,n:1})});
        const result=await upstream.text();
        response.writeHead(upstream.status,{'Content-Type':upstream.headers.get('content-type')||'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
        return response.end(result);
      } catch { return json(response,502,{error:{message:'无法连接 OpenAI Images API，请稍后重试。'}}); }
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
