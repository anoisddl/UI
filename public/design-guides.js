const guides=[
 [
  "apple-hig",
  "Apple HIG",
  "人机界面指南 · 安全区域",
  "苹果 iOS 移动端",
  "模拟顶部安全区",
  [
   0,
   20,
   44,
   59
  ],
  "pt",
  "让背景延伸到屏幕边缘，把标题、输入和主要操作放在安全区内。",
  "读取系统提供的 safeAreaInsets，网页用 env(safe-area-inset-top) 等环境变量，不把模拟值写死。横屏、键盘弹出和字体放大时重新检查可用区域。",
  "为 iOS 详情页调整顶部标题和底部操作栏，标出设备安全区与内容边距。",
  "https://developer.apple.com/design/human-interface-guidelines/layout"
 ],
 [
  "material-layout",
  "Google Material Design 3",
  "自适应窗口布局",
  "谷歌 Android 响应式",
  "可用窗口宽度",
  [
   360,
   599,
   600,
   768,
   840,
   1024,
   1280
  ],
  "dp",
  "根据当前窗口宽度调整导航和内容分栏，支持分屏与窗口缩放。",
  "以 600dp、840dp 作为示例的两处分界。紧凑窗口保留一个主任务，中等窗口可用侧导航，展开窗口可并列列表和详情。更大窗口继续约束正文宽度。保留选择和滚动位置。",
  "为邮件页面设计手机、平板、桌面三档布局，并说明窗口跨断点时如何保留已选邮件。",
  "https://m3.material.io/foundations/layout/applying-layout"
 ],
 [
  "fluent-spacing",
  "Microsoft Fluent 2",
  "4px 间距体系",
  "微软 工具栏",
  "图标与文字间距",
  [
   4,
   8,
   12,
   16,
   20,
   24
  ],
  "px",
  "用 4px 为基础单位，区分同组图标、标签与相邻操作。",
  "优先使用 Fluent 的 spacing token。紧密关联的图文使用小间距，分组使用更大的间距。2px 等细节按组件规范处理，不能为对齐网格压缩可点击面积。",
  "检查工具栏内图标与文字、按钮与按钮之间的距离，给出对应的 Fluent 间距变量。",
  "https://fluent2.microsoft.design/layout"
 ],
 [
  "carbon-spacing",
  "IBM Carbon",
  "组件间距与层级",
  "企业后台 组件",
  "区块间距",
  [
   2,
   4,
   8,
   12,
   16,
   24,
   32,
   40,
   48,
   64
  ],
  "px",
  "切换 Carbon 间距刻度，比较紧凑信息与分组留白。",
  "按顺序将 2、4、8、12、16、24、32、40、48、64px 对应到 $spacing-01 至 $spacing-10。先区分组内和组间关系，优先引用现有变量。此处只展示前十档。",
  "为后台筛选表单分配标签、字段、分组的 Carbon 间距变量，并解释层级。",
  "https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview"
 ],
 [
  "atlassian-space",
  "Atlassian Design",
  "项目级间距令牌",
  "设计系统 Jira Token",
  "卡片内边距",
  [
   4,
   8,
   12,
   16,
   20,
   24,
   32,
   40
  ],
  "px",
  "用统一的 space 令牌管理项目间距，让相同层级共享同一尺度。",
  "以 8px 为基础，space.050、space.100、space.150、space.200 分别对应 4、8、12、16px。通过 token API 使用项目定义，区分组件内部 padding 与兄弟项 gap，避免重复叠加。",
  "将项目列表和卡片里的零散间距映射到 Atlassian space 令牌，列出替换前后的数值。",
  "https://atlassian.design/foundations/spacing/"
 ],
 [
  "ant-grid",
  "Ant Design",
  "24 栅格布局",
  "蚂蚁设计 响应式 表单",
  "每项占用列数",
  [
   4,
   6,
   8,
   12,
   24
  ],
  "列",
  "在同一行里分配 24 个栅格，观察列宽变化和自动换行。",
  "使用 Row 与 Col，将 span 设置为总计 24 的组合。示例 xs=24、md=12、lg=8。用 gutter 统一行列间距，验证窄屏长标签、换行和表单错误提示。",
  "把管理后台的六张指标卡改成响应式 24 栅格，小屏一列，中屏两列，大屏三列。",
  "https://ant.design/docs/spec/layout-cn"
 ]
];
export const guideSkills=guides.map(([slug,name,title,keywords,label,steps,unit,verdict,rule,task,url],index)=>({
  slug,name,title,label,steps,unit,verdict,rule,task,url,index,guide:true,original:true,cat:'UI',groups:['UI'],
  tags:['设计规范',index===0?'手机 App':index===1||index===5?'响应式布局':'间距体系'],
  best_for:[keywords,task],avoid_when:[rule],badge:'设计规范',author:'冻冻梨 UI',repo:'官方文档',rights:'本站整理',platforms:['Codex','Claude Code'],
  search:[name,slug,title,keywords,verdict,rule,task,'设计规范 界面与网页 layout spacing codex claude code muse'].join(' ').toLowerCase()
}));

function sample(g,i){
 const v=g.steps[i];
 switch(g.index){
 case 0:return `<div class="dg-phone"><div style="height:${v}px;background:#d6e8ff"></div><b>‹　项目详情</b><p>今天的日程</p></div>`;
 case 1:return `<div class="dg-window" style="width:${Math.max(45,v/12.8)}%">${v>=600?'<b>☰</b>':''}<span>收件箱</span>${v>=840?'<span>邮件详情</span>':''}</div>`;
 case 2:return `<b class="dg-pill" style="gap:${v}px"><span>＋</span>新建项目</b>`;
 case 3:return `<div style="display:grid;gap:${v}px"><b>项目名称</b><span class="dg-box">Design Studio</span></div>`;
 case 4:return `<div class="dg-box" style="padding:${v}px"><b>工作空间</b><p>6 个项目</p></div>`;
 case 5:return `<div class="dg-cols" style="grid-template-columns:repeat(${24/v},1fr)">${('<span>'+v+'</span>').repeat(6)}</div>`;
 }
}
export function guideCover(g){
 return `<button class="dg-cover" data-skill-detail="${g.slug}"><small>0${g.index+1}　/　${g.title}</small><span class="dg-art">${sample(g,2)}</span></button>`;
}
export function mountGuide(root,g){
 const prompt=g.task+' 结合项目现有组件和设计变量，输出修改方案、可运行代码和边界情况。参考 '+g.url;
 root.querySelector('#skill-prompt').textContent=prompt;
 root.querySelector('.skill-install').outerHTML=`<section class="skill-install dg-control">
 <div class="skill-section-heading"><h3>${g.label}</h3><button data-download>下载 SKILL.md ↓</button></div>
 <div class="dg-art"></div><div class="dg-options">${g.steps.map((v,i)=>`<button data-step="${i}">${v} ${g.unit}</button>`).join('')}</div>
 <p aria-live="polite"></p><small>本站示意 · 数值用于比较，画面非真实设备比例。</small></section>`;
 root.querySelector('.skill-dialog-actions a').textContent='查看官方设计文档 ↗';
 const box=root.querySelector('.dg-control');
 function update(i){
   const v=g.steps[i];
   box.querySelector('.dg-art').innerHTML=sample(g,i);
   box.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.step)===i));
   box.querySelector('p[aria-live]').textContent=[
    '模拟顶部留白 '+v+' pt · 实际值由设备提供',
    v<600?'紧凑 · 单栏':v<840?'中等 · 侧导航':'展开 · 列表与详情并排',
    v/4+' × 4px',
    '$spacing-'+String(i+1).padStart(2,'0')+' = '+v+'px',
    'space.'+String(v*12.5).padStart(3,'0')+' = '+v+'px',
    '每行 '+24/v+' 项 · 每项占 '+v+'/24'
   ][g.index];
 }
 box.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>update(Number(b.dataset.step)));
 update(2);
 box.querySelector('[data-download]').onclick=()=>{
   const text=`---
name: ${g.slug}
description: 在设计、实现或审查${g.name}相关界面时使用，处理${g.title}。
---

# ${g.name} · ${g.title}

本站基于公开规范整理。官方文档 ${g.url}

1. 确认目标平台、现有组件、字号和可用宽度，阅读项目已有设计变量。
2. ${g.verdict}
3. ${g.rule}
4. 输出修改前后的布局值、对应的变量和实现代码。优先复用项目组件。分别在窄屏、宽屏、大字号和长文本下说明换行、溢出及焦点顺序。
5. 区分规范要求与项目选择。记录无法验证的部分。

## 示例任务
${prompt}
`;
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));
   a.download='SKILL.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 };
}
