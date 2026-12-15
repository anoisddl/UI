const ASSETS = /*__ASSETS__*/;
/*__LIBRARY__*/

const MAX_UPLOAD = 8 * 1024 * 1024;
const toolList = [
  {name:'list_library',description:'List FORM components, motion curves and light/dark palettes.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'compose_ui',description:'Compose a standalone HTML demo from FORM components for the requested scenario.',inputSchema:{type:'object',properties:{requirements:{type:'string',minLength:1}},required:['requirements'],additionalProperties:false}}
];

function json(value,status=200,headers={}) {
  return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff',...headers}});
}

async function readJson(request,limit) {
  const length=Number(request.headers.get('content-length')||0);
  if(length>limit) throw Object.assign(new Error('请求内容超过大小限制'),{status:413});
  const bytes=await request.arrayBuffer();
  if(bytes.byteLength>limit) throw Object.assign(new Error('请求内容超过大小限制'),{status:413});
  try { return JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw Object.assign(new Error('请求格式无效'),{status:400}); }
}

function uploadHtml(input) {
  const match=/^data:(image\/(?:svg\+xml|png|jpeg|webp|gif|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(input?.data??'');
  if(!match) return null;
  const [,mime,encoded]=match;
  if(encoded.length>Math.ceil(MAX_UPLOAD*4/3)+8) return null;
  let bytes;
  try { const binary=atob(encoded); if(binary.length>MAX_UPLOAD||!binary.length) return null; bytes=Uint8Array.from(binary,char=>char.charCodeAt(0)); }
  catch { return null; }
  const ascii=(start,end)=>String.fromCharCode(...bytes.subarray(start,end));
  const signatures={
    'image/png':bytes.length>=8&&ascii(0,8)==='\x89PNG\r\n\x1a\n',
    'image/jpeg':bytes.length>=3&&ascii(0,3)==='\xff\xd8\xff',
    'image/webp':bytes.length>=12&&ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP',
    'image/gif':bytes.length>=6&&['GIF87a','GIF89a'].includes(ascii(0,6)),
    'image/avif':bytes.length>=12&&ascii(4,8)==='ftyp'&&['avif','avis'].includes(ascii(8,12))
  };
  const valid=mime==='image/svg+xml'
    ? /^\uFEFF?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(new TextDecoder().decode(bytes))
    : signatures[mime];
  if(!valid) return null;
  return renderUpload(String(input.title||'设计稿预览').slice(0,100),mime,encoded);
}

function rpcError(id,code,message) { return {jsonrpc:'2.0',id,error:{code,message}}; }

function handleRpc(message) {
  const id=message?.id??null;
  if(!message||message.jsonrpc!=='2.0'||typeof message.method!=='string') return rpcError(id,-32600,'Invalid Request');
  if(!Object.hasOwn(message,'id')) return null;
  let result;
  switch(message.method) {
    case 'server/discover':
      result={supportedVersions:['2026-07-28'],capabilities:{tools:{}}};
      break;
    case 'initialize':
      result={protocolVersion:'2026-07-28',capabilities:{tools:{}},serverInfo:{name:'form-ui-studio',version:'1.0.0'}};
      break;
    case 'ping':
      result={};
      break;
    case 'tools/list':
      result={tools:toolList};
      break;
    case 'tools/call': {
      const {name,arguments:args}=message.params??{};
      if(name==='compose_ui'&&(typeof args?.requirements!=='string'||!args.requirements.trim())) return rpcError(id,-32602,'requirements is required');
      if(!toolList.some(tool=>tool.name===name)) return rpcError(id,-32602,'Unknown tool');
      const value=name==='list_library'?{components,curves,palettes}:compose(args.requirements);
      const failed=name==='compose_ui'&&!value.html;
      result={content:[{type:'text',text:failed?'请指定库中可组合的场景，如登录、数据概览、待办任务或偏好设置。':JSON.stringify(value)}],...(failed?{isError:true}:{})};
      break;
    }
    default:
      return rpcError(id,-32601,'Method not found');
  }
  return {jsonrpc:'2.0',id,result};
}

async function route(request,env) {
  const url=new URL(request.url);
  const path=url.pathname;
  if(path==='/mcp') {
    if(request.method==='GET') return new Response(null,{status:405,headers:{Allow:'POST'}});
    if(request.method!=='POST') return new Response(null,{status:405,headers:{Allow:'POST'}});
    try {
      const message=await readJson(request,128*1024);
      const reply=handleRpc(message);
      return reply?json(reply):new Response(null,{status:202});
    } catch(error) {
      return json({jsonrpc:'2.0',id:null,error:{code:error.status===400?-32700:-32600,message:error.status===400?'Parse error':error.message}},error.status||400);
    }
  }
  if(path==='/api/compose'&&request.method==='POST') {
    try {
      const input=await readJson(request,16*1024);
      if(typeof input?.requirements!=='string'||!input.requirements.trim()) return json({error:'请输入需求'},400);
      return json(compose(input.requirements));
    } catch(error) { return json({error:error.message},error.status||400); }
  }
  if(path==='/api/images'&&request.method==='POST') {
    const apiKey=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'').trim();
    if(!apiKey.startsWith('sk-')||apiKey.length>512)return json({error:{message:'请提供有效的 OpenAI API Key。'}},401,{'Cache-Control':'no-store'});
    try {
      const input=await readJson(request,16*1024);
      const sizes=['1024x1024','1536x1024','1024x1536'];
      const qualities=['low','medium','high'];
      if(typeof input?.prompt!=='string'||!input.prompt.trim()||input.prompt.length>3000)return json({error:{message:'请填写不超过 3000 字的图像描述。'}},400,{'Cache-Control':'no-store'});
      if(!sizes.includes(input.size)||!qualities.includes(input.quality))return json({error:{message:'图像尺寸或质量选项无效。'}},400,{'Cache-Control':'no-store'});
      const upstream=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-1',prompt:input.prompt,size:input.size,quality:input.quality,n:1})});
      return new Response(upstream.body,{status:upstream.status,headers:{'Content-Type':upstream.headers.get('content-type')||'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    } catch(error) { return json({error:{message:error.message||'图像生成请求失败。'}},error.status||502,{'Cache-Control':'no-store'}); }
  }
  if(path==='/api/demos'&&request.method==='POST') {
    try {
      const input=await readJson(request,Math.ceil(MAX_UPLOAD*4/3)+4096);
      const html=uploadHtml(input);
      if(!html) return json({error:'文件格式无效。请选择 8 MB 以内的 SVG、PNG、JPEG、WebP、GIF 或 AVIF。'},400);
      if(!env.BUCKET) return json({error:'Demo 存储暂不可用'},503);
      const random=new Uint8Array(8);
      crypto.getRandomValues(random);
      const id=btoa(String.fromCharCode(...random)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
      await env.BUCKET.put(id+'.html',html,{httpMetadata:{contentType:'text/html; charset=utf-8',cacheControl:'public, max-age=31536000, immutable'}});
      return json({path:'/d/'+id},201);
    } catch(error) { return json({error:error.message||'Demo 保存失败'},error.status||500); }
  }
  const demo=/^\/d\/([\w-]{11})$/.exec(path);
  if(demo&&request.method==='GET') {
    if(!env.BUCKET) return json({error:'Demo 存储暂不可用'},503);
    const object=await env.BUCKET.get(demo[1]+'.html');
    if(!object) return json({error:'Demo 不存在'},404);
    return new Response(object.body,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",'X-Content-Type-Options':'nosniff'}});
  }
  if((request.method==='GET'||request.method==='HEAD')&&Object.hasOwn(ASSETS,path)) {
    const [contentType,content]=ASSETS[path];
    return new Response(request.method==='HEAD'?null:content,{status:200,headers:{'Content-Type':contentType+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':path==='/'?'no-cache':'public, max-age=300'}});
  }
  return json({error:'页面不存在'},404);
}

export default {fetch(request,env) { return route(request,env); }};
