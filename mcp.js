import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import { components, compose, curves, palettes } from './public/library.js';

const toolList = [
  {name:'list_library',description:'List FORM components, motion curves and light/dark palettes.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'compose_ui',description:'Compose a standalone HTML demo from FORM components for the requested scenario.',inputSchema:{type:'object',properties:{requirements:{type:'string',minLength:1}},required:['requirements'],additionalProperties:false}}
];

export function handleRpc(message) {
  const id = message?.id ?? null;
  const error = (code,message) => ({jsonrpc:'2.0',id,error:{code,message}});
  if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') return error(-32600,'Invalid Request');
  if (!Object.hasOwn(message,'id')) return null;
  let result;
  switch (message.method) {
    case 'initialize': {
      const supported = ['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
      const requested = message.params?.protocolVersion;
      result = {protocolVersion:supported.includes(requested)?requested:supported[0],capabilities:{tools:{}},serverInfo:{name:'form-ui-studio',version:'1.0.0'}};
      break;
    }
    case 'ping': result = {}; break;
    case 'tools/list': result = {tools:toolList}; break;
    case 'tools/call': {
      const {name,arguments:args} = message.params ?? {};
      if (name === 'compose_ui' && (typeof args?.requirements !== 'string' || !args.requirements.trim())) return error(-32602,'requirements is required');
      if (!toolList.some(tool => tool.name === name)) return error(-32602,'Unknown tool');
      const value = name === 'list_library' ? {components,curves,palettes} : compose(args.requirements);
      const failed = name === 'compose_ui' && !value.html;
      result = {content:[{type:'text',text:failed?'请指定库中可组合的场景，如登录、数据概览、待办任务或偏好设置。':JSON.stringify(value)}],...(failed?{isError:true}:{})};
      break;
    }
    default: return error(-32601,'Method not found');
  }
  return {jsonrpc:'2.0',id,result};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const input = createInterface({input:process.stdin});
  for await (const line of input) {
    try {
      const reply = handleRpc(JSON.parse(line));
      if (reply) process.stdout.write(JSON.stringify(reply) + '\n');
    } catch {
      process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}) + '\n');
    }
  }
}
