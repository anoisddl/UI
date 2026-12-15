const ASSETS = /*__ASSETS__*/;
/*__LIBRARY__*/

const MAX_UPLOAD = 8 * 1024 * 1024;
const ASSET_PREFIX = 'materials/v1/';
const ASSET_CATEGORIES = new Set(['inspiration','motion','styles']);
const ASSET_EXTENSIONS = {'image/svg+xml':'svg','image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif'};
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

function assetCorsHeaders(request,env) {
  const origin=request.headers.get('Origin');
  if(!origin)return {};
  const allowed=(env.ASSET_ALLOWED_ORIGIN||'https://anoisddl.github.io').split(',').map(value=>value.trim()).filter(Boolean);
  if(!allowed.includes(origin))return null;
  return {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Max-Age':'86400','Vary':'Origin'};
}

function assetJson(request,env,value,status=200,headers={}) {
  const cors=assetCorsHeaders(request,env);
  if(cors===null)return json({error:'来源网址未获允许。'},403);
  return json(value,status,{...cors,...headers});
}

function tokenMatches(supplied,expected) {
  const left=new TextEncoder().encode(supplied);
  const right=new TextEncoder().encode(expected);
  if(left.length!==right.length)return false;
  let mismatch=0;
  for(let index=0;index<left.length;index++)mismatch|=left[index]^right[index];
  return mismatch===0;
}

function assetImage(data) {
  const match=/^data:(image\/(?:svg\+xml|png|jpeg|webp|gif|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(data||'');
  if(!match)return null;
  const [,mime,encoded]=match;
  if(encoded.length>Math.ceil(MAX_UPLOAD*4/3)+8)return null;
  let bytes;
  try {const binary=atob(encoded);if(!binary.length||binary.length>MAX_UPLOAD)return null;bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));}
  catch{return null;}
  const ascii=(start,end)=>String.fromCharCode(...bytes.subarray(start,end));
  const signatures={
    'image/png':bytes.length>=8&&ascii(0,8)==='\x89PNG\r\n\x1a\n',
    'image/jpeg':bytes.length>=3&&ascii(0,3)==='\xff\xd8\xff',
    'image/webp':bytes.length>=12&&ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP',
    'image/gif':bytes.length>=6&&['GIF87a','GIF89a'].includes(ascii(0,6)),
    'image/avif':bytes.length>=12&&ascii(4,8)==='ftyp'&&['avif','avis'].includes(ascii(8,12))
  };
  const valid=mime==='image/svg+xml'?/^\uFEFF?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(new TextDecoder().decode(bytes)):signatures[mime];
  return valid?{mime,bytes,extension:ASSET_EXTENSIONS[mime]}:null;
}

function assetFields(input) {
  const title=String(input?.title||'').trim().slice(0,140);
  const category=String(input?.category||'inspiration');
  const rawUrl=String(input?.sourceUrl||'').trim();
  let sourceUrl='';
  if(rawUrl) {
    try {const url=new URL(rawUrl);if(!['http:','https:'].includes(url.protocol))return null;sourceUrl=url.href;}
    catch{return null;}
  }
  if(!title||!ASSET_CATEGORIES.has(category))return null;
  const tags=Array.isArray(input?.tags)?input.tags.map(tag=>String(tag).trim().slice(0,32)).filter(Boolean).slice(0,12):[];
  return {title,category,sourceUrl,tags,summary:String(input?.summary||'').trim().slice(0,500)};
}

function assetId() {
  const bytes=new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}

async function assetRecord(env,id) {
  const object=await env.BUCKET.get(`${ASSET_PREFIX}meta/${id}.json`);
  return object?await object.json():null;
}

async function listAssets(env) {
  const items=[];
  let cursor;
  do {
    const page=await env.BUCKET.list({prefix:`${ASSET_PREFIX}meta/`,cursor});
    const values=await Promise.all(page.objects.map(async object=>{
      const record=await env.BUCKET.get(object.key);
      return record?record.json():null;
    }));
    for(const item of values)if(item) {
      const {imageKey,...publicItem}=item;
      items.push({...publicItem,imageUrl:imageKey?`/api/assets/${item.id}/image`:''});
    }
    cursor=page.truncated?page.cursor:undefined;
  } while(cursor);
  return items.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
}

async function assetsApi(request,env,url) {
  const path=url.pathname;
  const cors=assetCorsHeaders(request,env);
  if(cors===null)return json({error:'来源网址未获允许。'},403);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors||{}});
  if(!env.BUCKET)return assetJson(request,env,{error:'素材存储暂不可用。'},503);
  if(request.method==='GET'&&path==='/api/assets') {
    try {return assetJson(request,env,{items:await listAssets(env)},200,{'Cache-Control':'no-store'});}
    catch(error){return assetJson(request,env,{error:error.message||'读取素材失败。'},500);}
  }
  if(request.method==='GET'&&path==='/api/assets/session') {
    if(!env.ASSET_ADMIN_TOKEN)return assetJson(request,env,{error:'云端管理员口令尚未配置。'},503);
    const supplied=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
    return tokenMatches(supplied,env.ASSET_ADMIN_TOKEN)?assetJson(request,env,{ok:true}):assetJson(request,env,{error:'管理员口令无效。'},401);
  }
  const imageMatch=/^\/api\/assets\/([a-f0-9]{32})\/image$/i.exec(path);
  if(request.method==='GET'&&imageMatch) {
    const id=imageMatch[1].toLowerCase();
    const item=await assetRecord(env,id);
    if(!item?.imageKey)return assetJson(request,env,{error:'图片不存在。'},404);
    const object=await env.BUCKET.get(item.imageKey);
    if(!object)return assetJson(request,env,{error:'图片不存在。'},404);
    return new Response(object.body,{status:200,headers:{...cors,'Content-Type':item.mime,'Cache-Control':'public, max-age=31536000, immutable','Content-Security-Policy':"default-src 'none'; script-src 'none'; object-src 'none'; base-uri 'none'",'X-Content-Type-Options':'nosniff'}});
  }
  const itemMatch=/^\/api\/assets\/([a-f0-9]{32})$/i.exec(path);
  if(!['POST','PATCH','DELETE'].includes(request.method))return assetJson(request,env,{error:'方法不支持。'},405);
  if(!env.ASSET_ADMIN_TOKEN)return assetJson(request,env,{error:'云端管理员口令尚未配置。'},503);
  const supplied=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
  if(!tokenMatches(supplied,env.ASSET_ADMIN_TOKEN))return assetJson(request,env,{error:'管理员口令无效。'},401);
  const isCreate=request.method==='POST'&&path==='/api/assets';
  if(!isCreate&&!itemMatch)return assetJson(request,env,{error:'素材不存在。'},404);
  const id=isCreate?assetId():itemMatch[1].toLowerCase();
  const prior=isCreate?null:await assetRecord(env,id);
  if(!isCreate&&!prior)return assetJson(request,env,{error:'素材不存在。'},404);
  if(request.method==='DELETE') {
    if(prior.imageKey)await env.BUCKET.delete(prior.imageKey);
    await env.BUCKET.delete(`${ASSET_PREFIX}meta/${id}.json`);
    return assetJson(request,env,{ok:true});
  }
  try {
    const input=await readJson(request,Math.ceil(MAX_UPLOAD*4/3)+65536);
    const fields=assetFields(input);
    const image=input?.data?assetImage(input.data):null;
    if(!fields||(input?.data&&!image))return assetJson(request,env,{error:'素材信息或图片格式无效。图片需为 SVG、PNG、JPEG、WebP、GIF 或 AVIF，最大 8 MB。'},400);
    if(isCreate&&!image&&!fields.sourceUrl)return assetJson(request,env,{error:'请上传图片或填写来源网址。'},400);
    let imageKey=prior?.imageKey||'';
    let mime=prior?.mime||'';
    let size=prior?.size||0;
    if(image) {
      imageKey=`${ASSET_PREFIX}images/${id}.${image.extension}`;
      if(prior?.imageKey&&prior.imageKey!==imageKey)await env.BUCKET.delete(prior.imageKey);
      mime=image.mime;
      size=image.bytes.byteLength;
      await env.BUCKET.put(imageKey,image.bytes,{httpMetadata:{contentType:mime,cacheControl:'public, max-age=31536000, immutable'}});
    }
    const record={id,...fields,mime,size,imageKey,createdAt:prior?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
    await env.BUCKET.put(`${ASSET_PREFIX}meta/${id}.json`,JSON.stringify(record),{httpMetadata:{contentType:'application/json; charset=utf-8',cacheControl:'no-store'}});
    const {imageKey:storedKey,...publicRecord}=record;
    return assetJson(request,env,{...publicRecord,imageUrl:storedKey?`/api/assets/${id}/image`:''},isCreate?201:200,{'Cache-Control':'no-store'});
  } catch(error) {return assetJson(request,env,{error:error.message||'保存素材失败。'},error.status||500);}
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
  if(path==='/api/assets'||path.startsWith('/api/assets/'))return assetsApi(request,env,url);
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
  if(path==='/api/skills'&&request.method==='GET') {
    try {
      const upstream=await fetch('https://stringers.io/skills/reports/cards.jsonl',{cf:{cacheTtl:1800,cacheEverything:true}});
      if(!upstream.ok) return json({error:'Skill 列表暂不可用'},502,{'Cache-Control':'no-store'});
      const source=await upstream.text();
      const skills=source.split(/\r?\n/).filter(line=>line.trim()).map(line=>{try{return JSON.parse(line);}catch{return null;}}).filter(skill=>skill&&typeof skill.slug==='string'&&typeof skill.cat==='string');
      return json({skills},200,{'Cache-Control':'public, max-age=900'});
    } catch { return json({error:'Skill 列表暂不可用'},502,{'Cache-Control':'no-store'}); }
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
