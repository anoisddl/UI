export const curves = [
  { name:'标准缓动', values:[.4,0,.2,1], use:'弹层、切换与常规状态过渡' },
  { name:'减速进入', values:[0,0,.2,1], use:'内容入场、菜单展开' },
  { name:'加速离开', values:[.4,0,1,1], use:'关闭提示、元素退出' },
  { name:'轻微回弹', values:[.34,1.56,.64,1], use:'成功反馈、收藏与点赞' }
];

export const palettes = [
  {id:'violet',name:'鸢尾紫',light:['#f6f3ff','#ffffff','#e9defc','#6745d1','#251b42'],dark:['#151221','#211a33','#372758','#b5a0ff','#f2eaff']},
  {id:'ocean',name:'深海蓝',light:['#edf6ff','#ffffff','#d9edff','#1562ab','#15304a'],dark:['#0d1727','#13233a','#203b58','#83c2ff','#e4f3ff']},
  {id:'forest',name:'松林绿',light:['#ecf8f0','#ffffff','#d4efe0','#26734d','#173b2b'],dark:['#101d17','#172b22','#254434','#8dddb0','#e9fff1']},
  {id:'coral',name:'珊瑚橙',light:['#fff4ec','#ffffff','#ffe2d3','#a33f21','#482718'],dark:['#211614','#301e19','#513025','#ffac8e','#fff0e9']},
  {id:'rose',name:'蔷薇粉',light:['#fff0f6','#ffffff','#f5dceb','#9c366e','#48213a'],dark:['#221424','#331c32','#50304e','#ffa7d4','#ffecfa']},
  {id:'slate',name:'石板灰',light:['#f2f4f7','#ffffff','#e3e7ed','#435469','#1e2834'],dark:['#14191f','#1e252e','#303c48','#a9bdd1','#edf4fc']}
];

export const components = [
  {id:'button',name:'按钮',kind:'基础组件',description:'用于提交表单与触发操作',html:'<button class="ui-button" type="button" data-action>确认操作</button>'},
  {id:'input',name:'输入框',kind:'基础组件',description:'接收文本与搜索条件',html:'<label class="ui-label">名称<input class="ui-input" placeholder="输入名称"></label>'},
  {id:'badge',name:'状态标签',kind:'基础组件',description:'呈现简短的业务状态',html:'<span class="ui-badge">● 进行中</span>'},
  {id:'switch',name:'开关',kind:'基础组件',description:'切换即时生效的设置',html:'<label class="ui-label"><input type="checkbox" checked> 接收通知</label>'},
  {id:'login',name:'登录表单',kind:'业务实例',description:'输入框与提交按钮组成的登录流程',html:'<form class="ui-card"><h2>登录</h2><label class="ui-label">邮箱<input class="ui-input" type="email" required placeholder="you@example.com"></label><label class="ui-label">密码<input class="ui-input" type="password" required placeholder="至少 8 个字符" minlength="8"></label><button class="ui-button">继续</button><output></output></form>'},
  {id:'dashboard',name:'数据概览',kind:'业务实例',description:'指标卡片与状态标签组成的运营概览',html:'<section class="ui-card"><span class="ui-badge">↑ 12.8%</span><h2>活跃用户</h2><strong class="ui-metric">24,816</strong><progress max="100" value="73" aria-label="目标进度"></progress></section>'},
  {id:'task',name:'任务列表',kind:'业务实例',description:'复选框、输入框与按钮组成的任务列表',html:'<section class="ui-card"><h2>今日任务</h2><ul class="ui-tasks"><li><label><input type="checkbox"> 检查设计稿</label></li></ul><form data-task><input class="ui-input" required aria-label="新任务" placeholder="添加任务"><button class="ui-button">添加</button></form></section>'},
  {id:'settings',name:'偏好设置',kind:'业务实例',description:'开关与操作按钮组成的设置表单',html:'<form class="ui-card"><h2>偏好设置</h2><label><input type="checkbox" checked> 邮件通知</label><label><input type="checkbox"> 产品更新</label><button class="ui-button">保存</button><output></output></form>'}
];

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

export function tokens(palette, mode) {
  const colors = (palettes.find(item => item.id === palette) ?? palettes[0])[mode === 'light' ? 'light' : 'dark'];
  return ['surface','card','border','primary','text'].map((name,index) => '--form-' + name + ': ' + colors[index] + ';').join('\n');
}

export const componentCss = `
.ui-card{display:grid;gap:12px;background:var(--form-card,var(--panel));border:1px solid var(--form-border,var(--line));border-radius:14px;padding:20px;min-width:0}.ui-card h2{margin:0;font-size:17px}.ui-label{display:grid;gap:6px;color:inherit;font-size:13px}.ui-input,.ui-button{font:inherit;border-radius:8px;padding:9px 12px}.ui-input{color:inherit;background:var(--form-surface,var(--well));border:1px solid var(--form-border,var(--line));width:100%}.ui-button{border:0;background:var(--form-primary,var(--accent));color:var(--form-on-primary,var(--accent-ink));font-weight:700;cursor:pointer}.ui-badge{justify-self:start;border-radius:20px;padding:5px 9px;background:var(--form-border,var(--soft));color:var(--form-primary,var(--accent));font-size:12px}.ui-metric{font-size:32px}.ui-tasks{list-style:none;padding:0;margin:0}.ui-card progress{width:100%;accent-color:var(--form-primary,var(--accent))}.ui-card input[type=checkbox]{accent-color:var(--form-primary,var(--accent))}.ui-card output:empty{display:none}.ui-card form{display:flex;gap:8px}.ui-card form .ui-button{white-space:nowrap}
`;

export function compose(requirements) {
  const text = String(requirements).trim();
  const matches = [
    [/登录|登陆|注册|login|sign.?in|auth/i,'login'],
    [/数据|统计|指标|运营|dashboard|analytics/i,'dashboard'],
    [/待办|任务|todo|task/i,'task'],
    [/设置|偏好|通知|settings|preferences/i,'settings'],
    [/按钮|button/i,'button'],[/输入框|搜索框|input/i,'input'],
    [/标签|badge/i,'badge'],[/开关|switch|toggle/i,'switch']
  ];
  const ids = matches.filter(([pattern]) => pattern.test(text)).map(([,id]) => id);
  const chosen = components.filter(item => ids.includes(item.id));
  const palette = palettes.find(item => text.includes(item.name.slice(-1)) || text.toLowerCase().includes(item.id))?.id ?? 'violet';
  const mode = /浅色|明亮|亮色|light/i.test(text) ? 'light' : 'dark';
  const title = chosen.length ? chosen.map(item => item.name).join(' · ') : '';
  return {title,palette,mode,components:chosen.map(item=>item.id),html:chosen.length ? renderDemo(title,chosen,palette,mode) : null};
}

function renderDemo(title, chosen, palette, mode) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>
:root{${tokens(palette,mode)}--form-on-primary:${mode==='light'?'white':'#171026'};color-scheme:${mode}}*{box-sizing:border-box}body{margin:0;padding:clamp(16px,5vw,60px);font:15px system-ui,sans-serif;background:var(--form-surface);color:var(--form-text)}main{max-width:960px;margin:auto}h1{font-size:clamp(25px,5vw,44px)}.layout{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,255px),1fr));align-items:start}${componentCss}</style>
<main><h1>${escapeHtml(title)}</h1><div class="layout">${chosen.map(item=>item.html).join('')}</div></main>
<script>
document.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  if(form.hasAttribute('data-task')){
    const item = document.createElement('li');
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    label.append(box, ' ' + form.querySelector('input').value);
    item.append(label);
    form.parentElement.querySelector('ul').append(item);
    form.reset();
  } else {
    const output = form.querySelector('output');
    if(output) output.textContent = form.querySelector('[type=password]') ? '表单验证通过' : '设置已保存';
  }
});
document.addEventListener('click', event => {
  if(event.target.matches('[data-action]')) event.target.textContent = '已确认';
});
</script></html>`;
}

export function renderUpload(title, mime, base64) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2f2f4}img{display:block;max-width:100%;height:auto}</style><img alt="${escapeHtml(title)}" src="data:${mime};base64,${base64}"></html>`;
}
