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
