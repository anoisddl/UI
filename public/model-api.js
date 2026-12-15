export function chatEndpoint(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('请输入不含账号、参数或片段的 HTTPS API 地址。');
  }
  const path = url.pathname.replace(/\/+$/, '');
  url.pathname = path.endsWith('/chat/completions') ? path : path + '/chat/completions';
  return url.href;
}

const htmlInstructions = '只返回完整的单页 HTML 文档，包含 <html>、<head> 和 <body>。将 CSS 内嵌在 style 标签中。用语义化 HTML 和 CSS 实现布局及原生交互，禁止 JavaScript、外部资源、表单提交和重定向。适配移动端。';
const previewPolicy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'">';

export async function generateHtml(config, instructions, content) {
  let response;
  try {
    response = await fetch(config.endpoint, {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + config.key},
      body: JSON.stringify({
        model: config.model,
        messages: [
          {role: 'system', content: htmlInstructions + '\n' + instructions},
          {role: 'user', content},
        ],
      }),
      signal: AbortSignal.timeout(90000),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('API 请求超时，请重试。');
    throw new Error('无法连接 API。请检查地址和网络，并确认服务商允许本站跨域请求（CORS）。');
  }

  if (response.status === 401 || response.status === 403) throw new Error('API 拒绝了请求，请检查密钥和模型权限。');
  if (response.status === 429) throw new Error('API 请求过于频繁或额度不足，请稍后重试。');
  if (!response.ok) throw new Error('API 请求失败（HTTP ' + response.status + '）。请检查地址、模型和输入。');

  const payload = await response.json().catch(() => null);
  const choice = payload?.choices?.[0];
  if (choice?.finish_reason === 'length') throw new Error('生成的 HTML 被截断，请缩小需求后重试。');
  const message = choice?.message?.content;
  const html = typeof message === 'string'
    ? message.trim().replace(/^```(?:html)?\s*/i, '').replace(/\s*```$/, '').trim()
    : '';
  const head = /^(?:<!doctype html>\s*)?<html(?:\s[^>]*)?>\s*<head\s*>/i;
  if (!head.test(html) || !/<\/html>$/i.test(html)) throw new Error('模型未返回完整的 HTML，请重试。');
  return html.replace(head, opening => opening + '<meta charset="utf-8">' + previewPolicy);
}

export async function classifyMaterial(config, {title = '', sourceUrl = '', imageData = ''} = {}) {
  if (!config) throw new Error('请先在右上角 API 设置中配置支持视觉输入的模型。');
  const content = [{type:'text',text:`素材标题：${title || '未命名'}\n来源网址：${sourceUrl || '无'}\n请判断素材最适合归入哪个分类，并返回 JSON：{"category":"inspiration|motion|styles","tags":["标签"],"summary":"一句话说明"}。分类含义：inspiration=设计灵感/参考，motion=交互动效/转场，styles=UI风格/配色/界面设计。只返回 JSON。`}];
  if (imageData) content.push({type:'image_url',image_url:{url:imageData,detail:'low'}});
  let response;
  try {
    response = await fetch(config.endpoint, {
      method:'POST', credentials:'omit', redirect:'error',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+config.key},
      body:JSON.stringify({model:config.model,messages:[
        {role:'system',content:'你是视觉素材管理员。根据图片和标题归类素材，输出符合要求的 JSON，不要猜测图片中不存在的内容。'},
        {role:'user',content}
      ]}),
      signal:AbortSignal.timeout(45000)
    });
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('视觉分类请求超时。');
    throw new Error('无法连接当前 API；也可以使用关键词推荐或手动选择分类。');
  }
  if (!response.ok) throw new Error(`视觉分类 API 请求失败（HTTP ${response.status}）。`);
  const payload = await response.json().catch(() => null);
  const message = payload?.choices?.[0]?.message?.content;
  const text = typeof message === 'string' ? message : Array.isArray(message) ? message.map(part => part.text || '').join('') : '';
  const json = text.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error('模型没有返回有效的分类结果。');
  const result = JSON.parse(json);
  const categories = new Set(['inspiration','motion','styles']);
  if (!categories.has(result.category)) throw new Error('模型返回了未知分类。');
  return {
    category:result.category,
    tags:Array.isArray(result.tags) ? result.tags.map(tag => String(tag).trim().slice(0,32)).filter(Boolean).slice(0,8) : [],
    summary:String(result.summary || '').trim().slice(0,300)
  };
}
