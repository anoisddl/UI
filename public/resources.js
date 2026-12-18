const entries = [
  ['组件','DawnUI · 组件集','dawnuix.vercel.app/components/','浏览弹性、机制、仪器等六个合集，试用控件并查看单文件示例。源码限非商业用途。','交互'],
  ['应用界面','DawnUI · 应用','dawnuix.vercel.app/apps/','体验智能家居、AI 工作台、医疗监测、创作者平台、订阅分析与个人财务。','业务实例'],
  ['创意网站','THIRTY-THREE','dawnuix.vercel.app/creative/#thirty-three','拖动黑胶唱片，观察松手后转速如何衰减，再用方向键切换专辑。','DawnUI'],
  ['创意网站','VANTA','dawnuix.vercel.app/creative/#vanta','放大服装材质、旋转斜挎包，观察商品拆解如何呈现结构。','DawnUI'],
  ['工具','Corner Radii','corner-radii.xyz','输入外层圆角和间距，计算内层圆角。','布局'],
  ['组件','Microinteractions','microinteractions.dev','运行微交互示例，对照时长、无障碍说明与实现代码。','动效'],
  ['极简网站','Union','union.design','观察工作室主页如何用留白分隔项目。','作品集'],
  ['音效','Cuelume','cuelume.dev','用 Web Audio 实时合成操作反馈音。','交互'],
  ['数据可视化','dither-kit','www.tripwire.sh/dither-kit','用点阵和抖动纹理区分图表中的数据系列。','React'],
  ['技能','Impeccable','impeccable.style','用设计指令检查 AI 生成页面的常见问题。','AI'],
  ['文章','Invisible Details','rauno.me/craft/interaction-design','从交互细节理解操作为何显得自然。','交互'],
  ['视频','In Praise of Dark Mode','www.youtube.com/watch?v=cWggqwauYXQ','从 Attio 的案例了解深色模式中的亮度控制。','色彩'],
  ['社区','Design Engineering Club','designeng.club','认识同时做设计和开发的同行，了解社区活动。','交流'],
  ['工具','Design Tokens Generator','design.dev/ai/design-tokens-generator/','将品牌色或 Figma 变量转为明暗主题与 CSS 变量。','色彩'],
  ['工具','shadowLab','shadowlab.mocarski.design','调整阴影层次，预览 Web 与 React Native 效果。','阴影'],
  ['工具','OKLCH.fyi','oklch.fyi','转换色值，按明度与色度探索色阶。','色彩'],
  ['组件','useLayouts','uselayouts.com','预览带动画的 React 布局并复制代码。','React'],
  ['组件','Component Gallery','component.gallery','对照不同设计系统对同一组件的命名和用法。','设计系统'],
  ['组件','Beautiful UI','beautifului.dev','查看对话、思考状态和人工确认组件。','AI'],
  ['极简网站','Samuel Zhang','samuelzhang.ca','参考个人主页的信息密度和文字层级。','个人主页'],
  ['极简网站','Minnix','minnix.cv','观察简历如何组织时间、经历与链接。','简历'],
  ['极简网站','Other Place','otherplace.studio','参考工作室作品的展示节奏与页面留白。','作品集'],
  ['音效','soundcn','soundcn.xyz','按界面操作查找短促的提示与反馈音。','交互'],
  ['音效','@web-kits/audio','audio.raphaelsalaja.com','用声明式参数组合网页音效。','开发'],
  ['数据可视化','Liveline','github.com/benjitaylor/liveline','查看实时折线图如何平滑接入新数据。','React'],
  ['数据可视化','NumberFlow','number-flow.barvian.me','让指标卡上的数字随数值变化滚动。','动效'],
  ['技能','UI Skills','www.ui-skills.com','给编码助手添加界面细节优化规则。','AI'],
  ['技能','Emil Kowalski Skills','github.com/emilkowalski/skills','查看面向设计工程的 Agent 技能文件。','AI'],
  ['文章','Practical Typography','practicaltypography.com','查阅字体选择、行长与排版间距建议。','排版'],
  ['文章','You Don’t Need Animations','emilkowal.ski/ui/you-dont-need-animations','判断高频操作中哪些动画可以省略。','动效'],
  ['视频','Design Engineering with Maggie Appleton','www.youtube.com/watch?v=KZSzF0KEFRg','了解设计师如何通过代码探索产品想法。','设计工程'],
  ['社区','DesEngs','desengs.com','发现设计工程作者、社区和最新资源。','导航']
].map(([group,name,path,description,tag])=>({group,name,path,description,tag}));

function resourceUrl(path){
  return path.startsWith('dawnuix.vercel.app/')?path.replace('dawnuix.vercel.app/','./dawn/'):'https://'+path;
}
function card({group,name,path,description,tag}) {
  return `<a class="res-card" href="${resourceUrl(path)}" target="_blank" rel="noopener noreferrer">
    <small>${group} · ${tag}<span aria-hidden="true">↗</span></small>
    <strong>${name} ${path.startsWith('dawnuix.vercel.app/')?'<span class="nc-tag">仅限非商业</span>':''}</strong><p>${description}</p><code>${path.split('/')[0]}</code></a>`;
}

export function related(group) {
  const items=entries.filter(item=>item.group===group);
  return `<section class="res-related"><header><h3>${group}精选</h3><a href="#resources?group=${encodeURIComponent(group)}">设计工程资源导航 →</a></header>
    <div class="res-grid">${items.map(card).join('')}</div></section>`;
}

export function resources() {
  const groups=['全部',...new Set(entries.map(item=>item.group))];
  return `<section id="directory">
    <div class="res-bar"><input type="search" aria-label="搜索资源" placeholder="搜索名称、用途、标签或域名">
      <button class="primary" id="discover">随机发现 ↗</button></div>
    <div class="res-tabs">${groups.map(g=>`<button class="filter-chip" data-group="${g}">${g}</button>`).join('')}</div>
    <div class="res-meta"><span role="status"></span><a href="#inspiration?section=resources">设计资源案例 →</a></div>
    <div class="res-grid"></div></section>`;
}

export function bindResources(){
  const root=document.querySelector('#directory');
  const search=root.querySelector('input');
  const buttons=[...root.querySelectorAll('[data-group]')];
  const params=new URLSearchParams(location.hash.split('?')[1]);
  let group=buttons.find(b=>b.dataset.group===params.get('group'))?.dataset.group || '全部';
  const discover=root.querySelector('#discover');
  let previous;
  function update(){
    const words=search.value.trim().toLowerCase().split(/\s+/);
    const matches=entries.filter(item=>{
      const content=Object.values(item).join(' ').toLowerCase();
      return (group==='全部'||item.group===group)&&words.every(word=>content.includes(word));
    });
    buttons.forEach(b=>{
      const active=b.dataset.group===group;
      b.classList.toggle('active',active);
      b.setAttribute('aria-pressed',String(active));
    });
    root.querySelector('[role=status]').textContent=matches.length+' 项资源';
    root.querySelector('.res-grid').innerHTML=matches.map(card).join('') || '<p>没有找到资源，请更换关键词或分类。</p>';
    discover.disabled=!matches.length;
    discover.onclick=()=>{
      const pool=matches.length>1?matches.filter(item=>item!==previous):matches;
      previous=pool[Math.floor(Math.random()*pool.length)];
      window.open(resourceUrl(previous.path),'_blank','noopener,noreferrer');
    };
  }
  buttons.forEach(b=>b.onclick=()=>{
    group=b.dataset.group;
    history.replaceState(null,'',group==='全部'?'#resources':'#resources?group='+encodeURIComponent(group));
    update();
  });
  search.oninput=update;
  update();
}
