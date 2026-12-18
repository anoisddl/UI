import { motionLinks } from './dawn.js';
const categories = [
  {
    id: 'touch',
    name: '触控反馈',
    description: '让每次点击都有明确、克制的触觉暗示。',
    items: [
      ['轻按回弹', '主按钮压下后带着柔和弹性回到原位'],
      ['轻触压缩', '次级操作以细微缩放确认触控'],
      ['长按蓄力', '按住卡片时逐步聚焦并抬升'],
      ['双击确认', '连续触控后以短促脉冲确认状态'],
      ['收藏弹起', '收藏图标放大后落入选中状态'],
      ['按钮涟漪', '触点向外扩散一圈轻量反馈'],
      ['高光扫过', '主要操作按钮掠过一道微光'],
      ['边缘拉伸', '按压时按钮横向张开再收回'],
      ['拖拽吸附', '拖动物件靠近目标后轻轻贴合'],
      ['撤销回弹', '撤销操作时内容回到上一稳定位置']
    ]
  },
  {
    id: 'navigation',
    name: '导航切换',
    description: '保持页面方位感，让层级切换更连续。',
    items: [
      ['指示线滑行', '选中页签的指示线平滑追随当前项'],
      ['图标状态切换', '导航图标从线框过渡到填充状态'],
      ['底栏轻抬', '底部导航选中项轻抬并突出显示'],
      ['标题收缩', '滚动内容时标题栏逐步收拢'],
      ['页签交叉淡入', '相邻内容在短暂重叠后完成交替'],
      ['返回手势跟随', '页面边缘拖动时上一页实时露出'],
      ['侧栏推入', '侧边导航随内容平滑展开'],
      ['分段控制滑块', '选中底色沿分段选项横向移动'],
      ['路径渐显', '多级路径中的当前层级逐步显现'],
      ['导航栏显隐', '向下浏览时导航收起，回滑时重新出现']
    ]
  },
  {
    id: 'sheets',
    name: '弹层与菜单',
    description: '用明确的方向和层级展示临时操作。',
    items: [
      ['底部抽屉上滑', '操作面板从屏幕底部进入并停靠'],
      ['半屏面板扩展', '短面板平滑扩展到完整内容高度'],
      ['操作菜单弹出', '菜单从触发按钮附近轻弹展开'],
      ['气泡锚定', '说明气泡围绕目标控件定位出现'],
      ['弹窗轻弹', '确认弹窗以柔和缩放建立视觉焦点'],
      ['背景渐虚', '弹层出现时背景逐步降低对比度'],
      ['键盘伴随上推', '输入面板随键盘出现调整可视区域'],
      ['菜单逐项入场', '菜单项按顺序短距离滑入'],
      ['遮罩渐隐', '关闭面板时背景遮罩平顺淡出'],
      ['下拉关闭', '拖动抽屉向下后回到页面']
    ]
  },
  {
    id: 'lists',
    name: '列表与卡片',
    description: '帮助用户理解内容的增删、移动和展开。',
    items: [
      ['列表项左滑', '列表项侧滑后显露次级操作'],
      ['卡片堆叠', '卡片按层次微移，提示可继续浏览'],
      ['插入位移', '新列表项进入时周围内容让出空间'],
      ['删除收拢', '移除一项后列表平稳填补空位'],
      ['拖动排序', '拖拽中的内容抬高并跟随手指移动'],
      ['吸顶过渡', '分组标题滚动到顶部时改变样式'],
      ['分组折叠', '分组内容收起后标题保持定位'],
      ['列表轻扫', '轻扫动作带动内容短距离位移'],
      ['刷新回弹', '下拉刷新完成后内容回弹归位'],
      ['卡片展开', '摘要卡片扩展为完整信息面板']
    ]
  },
  {
    id: 'forms',
    name: '表单与输入',
    description: '以轻量过渡说明焦点、选择和提交状态。',
    items: [
      ['输入框聚焦', '获得焦点时边框与提示同时变化'],
      ['占位标签上浮', '输入开始后标签移至输入框上沿'],
      ['密码显隐', '密码字符与可见文字平滑切换'],
      ['勾选描边', '复选框勾选时描边收束成对勾'],
      ['开关滑动', '开关圆钮滑动并切换底色'],
      ['步进器计数', '数量变化时数字轻微滚动'],
      ['选择项过渡', '选择结果在控件内平顺替换'],
      ['表单校验摇摆', '错误字段短暂摆动并显示原因'],
      ['输入成功勾', '通过校验后在字段末端画出确认符号'],
      ['提交加载', '提交按钮暂时切换为进度状态']
    ]
  },
  {
    id: 'gestures',
    name: '滑动与手势',
    description: '让手指动作和屏幕响应保持一致。',
    items: [
      ['滑块跟手', '滑块位置随拖动连续响应'],
      ['横向分页', '页面根据滑动方向切换到相邻内容'],
      ['下拉刷新', '拉动距离控制刷新提示的展开程度'],
      ['长按拖动', '长按内容后抬起并进入可排序状态'],
      ['双指缩放', '图片缩放后缓动到可读倍率'],
      ['卡片倾斜', '卡片根据手势方向出现轻微倾斜'],
      ['边缘返回', '从边缘开始的拖动拉出上一页'],
      ['圆环拖拽', '圆形控制点沿轨道跟随手指'],
      ['轮播吸附', '松手后卡片吸附到最近的分页位置'],
      ['摇一摇触发', '设备动作触发后显示短暂确认']
    ]
  },
  {
    id: 'loading',
    name: '加载与状态',
    description: '用清楚的状态变化反馈等待、完成和失败。',
    items: [
      ['骨架屏闪光', '占位内容以低对比度扫光提示加载'],
      ['按钮进度', '操作按钮显示向前推进的进度线'],
      ['环形加载', '圆环持续旋转提示进行中的任务'],
      ['点阵呼吸', '状态点依次明暗变化'],
      ['百分比计数', '进度数字平滑滚动到新数值'],
      ['进度条缓动', '完成比例平滑推进并保留方向'],
      ['成功勾绘制', '任务完成后逐步画出勾选标记'],
      ['错误轻晃', '失败状态短促横移并提示下一步'],
      ['空状态浮动', '空白插画以很小幅度上下浮动'],
      ['网络恢复闪现', '连接恢复时状态提示短暂高亮']
    ]
  },
  {
    id: 'media',
    name: '媒体与控制',
    description: '为播放、音量和媒体导航提供即时回应。',
    items: [
      ['播放按钮变形', '播放图标在播放与暂停形态间切换'],
      ['播放头推进', '时间轴指示点沿进度条移动'],
      ['音量滑块', '拖动音量时数值与填充同步变化'],
      ['封面缩放', '开始播放时封面轻轻放大'],
      ['歌词跟随', '当前歌词进入焦点并淡出旧行'],
      ['迷你播放器收起', '播放器缩为底部控制条'],
      ['音频波形', '短波形随播放状态轻微变化'],
      ['倍速提示', '切换倍速后在画面上短暂显示'],
      ['静音切换', '音量图标随静音状态淡入淡出'],
      ['媒体控件浮现', '轻点画面后控件渐显并自动收起']
    ]
  },
  {
    id: 'notices',
    name: '通知与反馈',
    description: '短暂提示不打断当前任务，也不丢失上下文。',
    items: [
      ['轻提示上浮', '轻提示从底部进入后停留片刻'],
      ['通知横幅滑入', '顶部消息横幅从边缘滑入'],
      ['成功消息收拢', '确认消息在操作完成后淡出'],
      ['错误提示抖动', '错误提示轻晃后保持可读'],
      ['徽标数字弹出', '未读数量变化时轻微弹起'],
      ['新消息点亮', '新内容指示点短暂亮起'],
      ['操作撤销条', '撤销入口滑入并保留操作上下文'],
      ['提醒震动反馈', '提醒到达时以微小节奏变化强调'],
      ['状态胶囊变色', '状态标签平滑转为新的语义颜色'],
      ['轻提示退场', '提示淡出并从布局中收回']
    ]
  },
  {
    id: 'transitions',
    name: '页面转场',
    description: '连接页面状态，避免突兀切断阅读节奏。',
    items: [
      ['页面淡入上移', '新页面短距离上移并逐渐清晰'],
      ['卡片共享过渡', '列表卡片扩展为详情视图'],
      ['图片推近', '选中的缩略图放大进入媒体视图'],
      ['列表到详情', '详情页从内容列表一侧滑入'],
      ['全屏展开', '面板扩展到完整屏幕尺寸'],
      ['交叉缩放', '前后页面交叉淡入并微微缩放'],
      ['页面滑入', '新内容沿固定方向进入视野'],
      ['背景色过渡', '页面切换时背景色平滑变化'],
      ['分步引导切换', '引导页按步骤切换并更新进度'],
      ['返回页面恢复', '返回时恢复列表的滚动位置和焦点']
    ]
  }
];

const effects = ['press','slide','fade','pop','shake','stretch','flip','shimmer','pulse','draw'];
const scenes = {
  touch: (item, index) => `<div class="micro-action"><span>${index % 2 ? '↗' : '✦'}</span><b data-idle="${item.focus.split('，')[0]}">${item.focus.split('，')[0]}</b></div><small>点击预览以继续</small>`,
  navigation: (item, index) => `<div class="micro-tabs"><span class="active">${['今天','概览','项目','动态','设置'][index % 5]}</span><span>${['动态','统计','保存','收藏','更多'][index % 5]}</span><i></i></div><div class="micro-lines"><b></b><b></b></div>`,
  sheets: (item, index) => `<div class="micro-sheet"><i></i><b>${['快速操作','选择方式','更多选项','确认更改'][index % 4]}</b><span></span><span></span><span></span></div>`,
  lists: (item, index) => `<div class="micro-row"><i>${String(index + 1).padStart(2,'0')}</i><span><b>${item.title}</b><small>刚刚更新 · 2 分钟</small></span><em>›</em></div><div class="micro-row muted"><i>＋</i><span><b>下一项</b><small>轻扫查看操作</small></span></div>`,
  forms: (item, index) => `<div class="micro-field"><small>${['电子邮箱','显示名称','提醒方式','快速搜索'][index % 4]}</small><b>${['hello@example.com','设计灵感','每天 09:00','输入关键词'][index % 4]}</b><i>✓</i></div><div class="micro-toggle"><span>记住我的选择</span><i></i></div>`,
  gestures: (item, index) => `<div class="micro-slider"><small>${['拖动控制点','滑动切换','下拉查看','长按排序'][index % 4]}</small><div><i></i></div><span>拖动以互动</span></div>`,
  loading: (item, index) => `<div class="micro-progress"><i></i><span><b></b><b></b><b></b></span><small data-idle="${['载入内容','正在同步','处理完成','连接恢复'][index % 4]}">${['载入内容','正在同步','处理完成','连接恢复'][index % 4]}</small></div>`,
  media: (item, index) => `<div class="micro-player"><i class="micro-play">▶</i><span><b>${['晨间漫步','稍后再听','Focus Mix','海边电台'][index % 4]}</b><i><em></em></i></span><small>02:18</small></div>`,
  notices: (item, index) => `<div class="micro-notice"><i>✓</i><span><b data-idle="${['已保存','连接成功','已加入列表','操作完成'][index % 4]}">${['已保存','连接成功','已加入列表','操作完成'][index % 4]}</b><small>你的更改已同步</small></span><em>×</em></div>`,
  transitions: (item, index) => `<div class="micro-page"><small>PROJECT / 0${index + 1}</small><b data-idle="${['灵感收集','今日计划','作品集','阅读列表'][index % 4]}">${['灵感收集','今日计划','作品集','阅读列表'][index % 4]}</b><span></span><div><i></i><i></i><i></i></div></div>`
};

export const motionItems = categories.flatMap((category, categoryIndex) => category.items.map(([title, focus], index) => ({
  id: category.id + '-' + (index + 1),
  number: categoryIndex * 10 + index + 1,
  category: category.name,
  categoryId: category.id,
  categoryIndex,
  platform: (index + categoryIndex) % 2 === 0 ? 'iOS 原生' : '双端',
  title,
  focus,
  description: `${category.name}场景中，${focus}。动效结束后回到稳定状态，避免视觉反馈妨碍后续操作。`,
  duration: 160 + ((index * 31 + categoryIndex * 17) % 9) * 20,
  effect: effects[(index + categoryIndex * 3) % effects.length],
  scene: scenes[category.id]
})).map(item => ({
  ...item,
  preview: item.scene(item, Number(item.id.split('-')[1]) - 1),
  visualIndex: (item.number - 1) % 12
})));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function showcase(item) {
  const album = ['Low Tide Lanterns','Amber Hours','Violet Static','North Glass'][item.number % 4];
  const project = ['Quiet Objects','Soft Geometry','Field Notes','Afterglow'][item.number % 4];
  const visual = [
    `<div class="showcase showcase--portfolio"><div class="portfolio-screen"><div class="portfolio-head"><span><i></i> PORTFOLIO VALUE</span><small>Past 30 days</small></div><div class="portfolio-total"><small>$</small><strong>45,208</strong><span>.60</span></div><div class="portfolio-change"><b>‹ −1.24%</b><span>−$579.95</span></div><svg class="portfolio-chart" viewBox="0 0 320 95" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="portfolio-fill-${item.number}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f08b75" stop-opacity=".2"/><stop offset="1" stop-color="#f08b75" stop-opacity="0"/></linearGradient></defs><path class="portfolio-area" style="fill:url(#portfolio-fill-${item.number})" d="M0 31 C20 20 23 50 46 34 S73 53 95 38 S119 55 145 44 S178 69 205 56 S241 70 267 61 S294 42 320 56 V95 H0Z"/><path class="portfolio-line" d="M0 31 C20 20 23 50 46 34 S73 53 95 38 S119 55 145 44 S178 69 205 56 S241 70 267 61 S294 42 320 56"/><circle cx="320" cy="56" r="4"/></svg><div class="portfolio-range" role="group" aria-label="资产曲线时间范围"><button type="button" data-preview-action="portfolio-range" data-range="1D">1D</button><button type="button" data-preview-action="portfolio-range" data-range="1W">1W</button><button type="button" data-preview-action="portfolio-range" data-range="1M" aria-pressed="true">1M</button></div></div></div>`,
    `<div class="showcase showcase--lock"><div class="lock-phone"><i class="lock-island"></i><span class="lock-date">Sat 12 Oct</span><strong class="lock-time">7:08</strong><div class="lock-landscape"><i></i><i></i><i></i></div><div class="lock-shortcuts"><b>◉</b><button type="button" class="lock-unlock" data-preview-action="unlock">SWIPE UP TO UNLOCK</button><b>◈</b></div><i class="lock-home"></i></div></div>`,
    `<div class="showcase showcase--metal"><button type="button" class="metal-object" data-preview-drag="metal" data-preview-action="object" aria-label="拖动旋转金属材质"><i></i><b></b></button><span class="metal-caption">DRAG TO REFLECT / 03</span></div>`,
    `<div class="showcase showcase--orb"><button type="button" class="blue-orb" data-preview-drag="orb" data-preview-action="object" aria-label="拖动旋转液态光球"><i></i><b></b></button></div>`,
    `<div class="showcase showcase--map"><div class="map-canvas"><i class="map-park"></i><svg viewBox="0 0 300 210" preserveAspectRatio="none"><path class="route-shadow" d="M60 185 L60 142 L111 142 L111 80 L204 80 L204 44 L257 44"/><path class="map-route" d="M60 185 L60 142 L111 142 L111 80 L204 80 L204 44 L257 44"/><circle cx="60" cy="185" r="5"/><circle cx="257" cy="44" r="5"/></svg><span class="map-place">● Atelier Quay</span><span class="map-compass">↗</span></div><div class="map-arrival"><div><strong>12 min</strong><span>3.4 km<br>Arrive 9:42 · Fastest route</span></div><button type="button" class="map-go" data-preview-action="map-route" aria-pressed="false">Go ↗</button></div></div>`,
    `<div class="showcase showcase--flight"><div class="flight-board"><div class="flight-meta"><span>✈ BOARDING PASS</span><span>DEP · T2 · NONSTOP</span></div><div class="flight-dest"><div><small>FROM</small><strong>SFO</strong></div><b>✈</b><div><small>TO</small><strong>JFK</strong></div></div><div class="flight-facts"><span>FLIGHT<b>QN417</b></span><span>DEPARTS<b>17:05</b></span><span>GATE<b>B22</b></span><span>ZONE<b>2</b></span></div><div class="flight-status"><span class="flight-status-label">ON TIME</span><span>SEAT&nbsp; 14A</span></div><button type="button" class="flight-checkin" data-preview-action="check-in" aria-pressed="false">Check in&nbsp; →</button></div></div>`,
    `<div class="showcase showcase--music"><div class="music-header"><small>THU · DUSK SESSION</small><span>● 3 new</span></div><h3>Evening Shelf</h3><div class="music-now"><div class="album-cover"><i></i></div><div><small>▥ NOW PLAYING</small><b>${album}</b><span>Halden Coast · Soft Hours</span><i class="music-progress"><b></b></i></div><button type="button" class="music-play" data-preview-action="music-play" aria-pressed="false">▶</button></div><div class="music-albums"><button type="button" data-preview-action="music-album" data-album="Amber Hours"><i></i><b>Amber Hours</b><small>12 frames</small></button><button type="button" data-preview-action="music-album" data-album="Violet Static"><i></i><b>Violet Static</b><small>8 tracks</small></button><button type="button" data-preview-action="music-album" data-album="North Glass"><i></i><b>North Glass</b><small>21 frames</small></button></div></div>`,
    `<div class="showcase showcase--beam"><div class="beam-screen"><button type="button" class="beam-button" data-preview-action="beam" aria-pressed="false"><i></i><span>touch beam</span></button><div class="beam-glow"></div></div></div>`,
    `<div class="showcase showcase--weather"><div class="weather-card"><div class="weather-sky"><small>Sunset · 19:52</small><i class="weather-sun"></i><span>21°</span><b class="weather-horizon"></b></div><div class="weather-foot"><div><strong>Santorini</strong><small>Clear · H 23° &nbsp; L 17°</small></div><div class="weather-actions"><button type="button" data-preview-action="weather" data-weather="sun" aria-label="晴天" aria-pressed="true">☼</button><button type="button" data-preview-action="weather" data-weather="cloud" aria-label="多云" aria-pressed="false">☁</button><button type="button" data-preview-action="weather" data-weather="night" aria-label="夜间" aria-pressed="false">◉</button></div></div></div></div>`,
    `<div class="showcase showcase--wallet"><div class="wallet-phone"><div class="wallet-brand"><span>Sage · Travel</span><i></i></div><strong>$8,214<small>.09</small></strong><button type="button" class="bank-card" data-preview-action="wallet-card" aria-pressed="false"><span>◉ SAGE <small>TRAVEL</small></span><b>·· 9026</b><small>AVERY LINDQVIST<br>VALID 09/29</small><span class="bank-card-back">ACCOUNT DETAILS　···· 9026</span></button><div class="wallet-row"><i>▰</i><span>Fernhollow Lodge<small>Mon · 2 nights</small></span><b>−$318.00</b></div><div class="wallet-row"><i>✈</i><span>Fare refund · Route 12<small>Sun · settled</small></span><b>+$84.20</b></div></div></div>`,
    `<div class="showcase showcase--ticket"><div class="ticket-card"><div class="ticket-top"><span>SAT<br><b>14</b></span><small>E-ticket</small></div><h3>Evening Session</h3><p>Sat 14 Jun · 19:30 · Hall B</p><hr><div class="ticket-entry"><span>General admission<br><small>$24 each</small></span><div class="ticket-quantity"><button type="button" data-preview-action="ticket-quantity" data-delta="-1" aria-label="减少票数">−</button><span>4</span><button type="button" data-preview-action="ticket-quantity" data-delta="1" aria-label="增加票数">＋</button></div></div><div class="ticket-total"><small>Subtotal</small><strong>$<span>96</span><small>.00</small></strong></div></div></div>`,
    `<div class="showcase showcase--collection"><div class="collection-panel"><div class="collection-kicker">INDEX · 4 WORKS</div><div class="collection-title"><b>${project}</b><span>▦　☷</span></div>${['Ember Vessel','Tidal Study','Moss Relief','Gilt Fragment'].map((name,index)=>`<button type="button" class="collection-item" data-preview-action="collection-select" data-item="${name}" aria-pressed="${index===0}"><i class="collection-art collection-art--${index}"></i><span><b>${name}</b><small>${['Fired clay · 2023','Pigment on linen','Carved ash · 2024','Brass leaf, plaster'][index]}</small></span><small>N° ${String(7+index*5).padStart(2,'0')}　›</small></button>`).join('')}</div></div>`,
    `<div class="showcase showcase--glass"><button type="button" class="glass-orb" data-preview-drag="glass" data-preview-action="object" aria-label="拖动折射光球"><i></i><b></b><span>✦</span></button><small>DRAG TO REFRACT</small></div>`
  ];
  const gesture = item.categoryId === 'gestures' ? `<div class="gesture-rail" role="slider" tabindex="0" aria-label="拖动预览滑块" aria-valuemin="0" aria-valuemax="100" aria-valuenow="56"><span>DRAG TO PLAY</span><i><b></b></i></div>` : '';
  return `${visual[item.visualIndex]}${gesture}`;
}

function card(item) {
  const accent = ['#5477e8','#b16e53','#57856e','#946ab7','#c18449'][item.number % 5];
  return `<article class="motion-card" data-motion-id="${item.id}" tabindex="0" aria-label="${escapeHtml(item.title)}详情，按回车打开" style="--motion-accent:${accent};--motion-time:${item.duration}ms">
    <div class="motion-card-preview" data-scene="${item.categoryId}">
      <div class="motion-preview-target" data-motion-demo="${item.id}" data-effect="${item.effect}" data-scene="${item.categoryId}" role="group" aria-label="${escapeHtml(item.title)} 交互预览">${showcase(item)}</div>
      <button type="button" class="motion-replay" data-motion-replay="${item.id}" aria-label="重播 ${escapeHtml(item.title)}">↻</button>
    </div>
    <div class="motion-card-info">
      <div class="motion-card-meta"><span>${String(item.number).padStart(2,'0')} / 100</span><span class="motion-platform">${item.platform}</span></div>
      <h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.focus)}</p>
      <div class="motion-card-actions"><span>${item.duration} ms · ${escapeHtml(item.category)}</span><button type="button" class="motion-detail-button" data-motion-detail="${item.id}">详情 <span>↗</span></button></div>
    </div>
  </article>`;
}

export function motionGallery() {
  return `<section class="motion-gallery">
    <header class="motion-gallery-heading">
      <div><span class="motion-kicker">MOBILE INTERACTION / ORIGINAL STUDY</span><h2>交互动效</h2><p>从轻触反馈到页面转场，探索可用于移动产品的细节节奏。</p></div>
      <div class="motion-stats"><span><b>100</b>条原创样例</span><span><b>10</b>类交互场景</span><span><b>60fps</b>目标帧率</span></div>
    </header>
    <p class="motion-disclosure">浏览器交互原型 · 帧率目标仅供设计参考，并非真机实录或设备实测</p>
    <div class="motion-toolbar">
      <div class="motion-categories" id="motion-categories" aria-label="按交互场景筛选">
        <button type="button" class="motion-filter active" data-motion-category="all" aria-pressed="true">全部</button>
        ${categories.map(category => `<button type="button" class="motion-filter" data-motion-category="${category.id}" aria-pressed="false">${escapeHtml(category.name)}</button>`).join('')}
      </div>
      <div class="motion-controls">
        <select id="motion-platform" aria-label="按平台筛选"><option value="all">全部平台</option><option>iOS 原生</option><option>双端</option></select>
        <label class="motion-search"><span aria-hidden="true">⌕</span><input id="motion-query" type="search" placeholder="搜索动效或场景" aria-label="搜索动效或场景"><kbd>/</kbd></label>
      </div>
    </div>
    <div class="motion-results"><span id="motion-result-count">100 条动效</span><span>操作效果图内控件 · 点卡片看详情 · ↻ 重播</span></div>
    <div class="motion-grid" id="motion-grid"></div>
    <p class="motion-empty" id="motion-empty" hidden>没有匹配的动效，试试其他关键词或筛选条件。</p>
    <dialog class="motion-detail" id="motion-detail"><button type="button" class="motion-detail-close" aria-label="关闭">×</button><div id="motion-detail-content"></div></dialog>
  </section>`;
}

export function bindMotionGallery(copy) {
  const grid = document.querySelector('#motion-grid');
  const categoryButtons = [...document.querySelectorAll('[data-motion-category]')];
  const platform = document.querySelector('#motion-platform');
  const query = document.querySelector('#motion-query');
  const count = document.querySelector('#motion-result-count');
  const empty = document.querySelector('#motion-empty');
  const dialog = document.querySelector('#motion-detail');
  const detailContent = document.querySelector('#motion-detail-content');
  let selectedCategory = 'all';
  let search = '';

  function visibleItems() {
    return motionItems.filter(item =>
      (selectedCategory === 'all' || item.categoryId === selectedCategory) &&
      (platform.value === 'all' || item.platform === platform.value) &&
      (!search || `${item.title} ${item.category} ${item.focus} ${item.platform}`.toLowerCase().includes(search))
    );
  }

  function renderGrid() {
    const visible = visibleItems();
    const extra=platform.value==='all'?motionLinks(selectedCategory,search):[];
    grid.innerHTML = visible.map(card).join('')+extra.join('');
    count.textContent = visible.length+' 条原创动效 · '+extra.length+' 个 DawnUI 示例';
    empty.hidden = visible.length+extra.length > 0;
    grid.hidden = !empty.hidden;
  }

  function playAnimation(target) {
    target.classList.remove('is-playing');
    void target.offsetWidth;
    target.classList.add('is-playing');
    target.addEventListener('animationend', () => target.classList.remove('is-playing'), {once:true});
  }

  function updatePreviewControl(button) {
    const target = button.closest('[data-motion-demo]');
    if (!target) return;
    const pressed = button.getAttribute('aria-pressed') === 'true';
    const action = button.dataset.previewAction;

    if (action === 'portfolio-range') {
      const range = button.dataset.range;
      target.querySelectorAll('[data-preview-action="portfolio-range"]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      const totals = {'1D':'1,284','1W':'23,804','1M':'45,208'};
      const moves = {'1D':'+2.18%','1W':'+0.63%','1M':'−1.24%'};
      const curves = {
        '1D':'M0 64 C22 57 27 35 50 42 S81 70 107 48 S135 21 160 36 S188 66 214 48 S247 28 270 39 S298 59 320 25',
        '1W':'M0 38 C22 49 32 58 52 52 S83 36 106 45 S136 62 159 54 S190 36 213 42 S245 55 267 44 S299 34 320 39',
        '1M':'M0 31 C20 20 23 50 46 34 S73 53 95 38 S119 55 145 44 S178 69 205 56 S241 70 267 61 S294 42 320 56'
      };
      target.querySelector('.portfolio-total strong').textContent = totals[range];
      target.querySelector('.portfolio-change b').textContent = `‹ ${moves[range]}`;
      const chart = target.querySelector('.portfolio-chart');
      chart.dataset.range = range;
      chart.querySelector('.portfolio-line').setAttribute('d', curves[range]);
      chart.querySelector('.portfolio-area').setAttribute('d', `${curves[range]} V95 H0Z`);
      chart.querySelector('circle').setAttribute('cy', range === '1D' ? '25' : range === '1W' ? '39' : '56');
      target.classList.add('is-active');
      return;
    }

    if (action === 'unlock') {
      const phone = target.querySelector('.lock-phone');
      const unlocked = !phone.classList.contains('is-unlocked');
      phone.classList.toggle('is-unlocked', unlocked);
      phone.querySelector('.lock-date').textContent = unlocked ? 'Welcome back' : 'Sat 12 Oct';
      phone.querySelector('.lock-time').textContent = unlocked ? '09:41' : '7:08';
      button.textContent = unlocked ? 'LOCK SCREEN' : 'SWIPE UP TO UNLOCK';
      button.setAttribute('aria-pressed', String(unlocked));
      return;
    }

    if (action === 'map-route') {
      const active = !pressed;
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? '导航中 ✓' : 'Go ↗';
      target.classList.toggle('is-active', active);
      target.querySelector('.map-arrival > div > span').innerHTML = active ? '沿蓝色路线前行<br>预计 12 分钟' : '3.4 km<br>Arrive 9:42 · Fastest route';
      return;
    }

    if (action === 'check-in') {
      const active = !pressed;
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? '已完成值机 ✓' : 'Check in　→';
      target.querySelector('.flight-status-label').textContent = active ? 'CHECKED IN' : 'ON TIME';
      target.classList.toggle('is-active', active);
      return;
    }

    if (action === 'music-play') {
      const active = !pressed;
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? 'Ⅱ' : '▶';
      target.classList.toggle('is-active', active);
      return;
    }

    if (action === 'music-album') {
      target.querySelector('.music-now b').textContent = button.dataset.album;
      target.querySelectorAll('[data-preview-action="music-album"]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      target.classList.add('is-active');
      const play = target.querySelector('[data-preview-action="music-play"]');
      play.setAttribute('aria-pressed','true');
      play.textContent = 'Ⅱ';
      return;
    }

    if (action === 'beam' || action === 'object') {
      const active = !pressed;
      button.setAttribute('aria-pressed', String(active));
      target.classList.toggle('is-active', active);
      return;
    }

    if (action === 'weather') {
      const mode = button.dataset.weather;
      const card = target.querySelector('.weather-card');
      card.dataset.weather = mode;
      const temperatures = {sun:'21°',cloud:'18°',night:'14°'};
      target.querySelector('.weather-sky > span').textContent = temperatures[mode];
      target.querySelectorAll('[data-preview-action="weather"]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      return;
    }

    if (action === 'wallet-card') {
      const active = !pressed;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('is-flipped', active);
      return;
    }

    if (action === 'ticket-quantity') {
      const quantity = target.querySelector('.ticket-quantity > span');
      const next = Math.max(1, Math.min(8, Number(quantity.textContent) + Number(button.dataset.delta)));
      quantity.textContent = next;
      target.querySelector('.ticket-total strong > span').textContent = next * 24;
      target.classList.add('is-active');
      return;
    }

    if (action === 'collection-select') {
      target.querySelectorAll('[data-preview-action="collection-select"]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      target.querySelector('.collection-title > b').textContent = button.dataset.item;
      target.classList.add('is-active');
    }
  }

  function replay(button) {
    const target = button.closest('.motion-card')?.querySelector('.motion-preview-target');
    if (target) playAnimation(target);
  }

  function updateGesture(target, event) {
    const track = target.querySelector('.gesture-rail > i');
    if (!track) return;
    const bounds = track.getBoundingClientRect();
    if (!bounds.width) return;
    const progress = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    target.style.setProperty('--gesture-progress', `${(progress * 100).toFixed(1)}%`);
    target.querySelector('.gesture-rail').setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  }

  function updateDrag(surface, target, event) {
    const bounds = surface.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - .5) * 2));
    surface.style.setProperty('--drag-x', `${(-y * 32).toFixed(1)}deg`);
    surface.style.setProperty('--drag-y', `${(x * 32).toFixed(1)}deg`);
    target.classList.add('has-dragged');
  }

  function showDetail(item) {
    detailContent.innerHTML = `<span class="motion-kicker">${String(item.number).padStart(2,'0')} / 100 · ${escapeHtml(item.category)}</span>
      <h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.description)}</p>
      <div class="motion-detail-spec"><span>平台</span><b>${item.platform}</b><span>预览时长</span><b>${item.duration} ms</b>
      <span>交互建议</span><b>${item.focus}</b></div>
      <p class="motion-detail-note">在目标设备上录制与测量前，这些示例仅代表浏览器中的设计原型。</p>
      <button type="button" class="primary" data-detail-replay="${item.id}">重播这个动效</button>`;
    dialog.showModal();
  }

  categoryButtons.forEach(button => button.onclick = () => {
    selectedCategory = button.dataset.motionCategory;
    categoryButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    renderGrid();
  });
  platform.onchange = renderGrid;
  query.oninput = () => {search = query.value.trim().toLowerCase();renderGrid();};
  grid.onclick = event => {
    const previewControl = event.target.closest('[data-preview-action]');
    const replayButton = event.target.closest('[data-motion-replay]');
    const detailButton = event.target.closest('[data-motion-detail]');
    const cardElement = event.target.closest('.motion-card');
    if (previewControl) {
      updatePreviewControl(previewControl);
      return;
    }
    if (replayButton) {
      replay(replayButton);
      return;
    }
    if (detailButton) {
      const item = motionItems.find(entry => entry.id === detailButton.dataset.motionDetail);
      if (item) showDetail(item);
      return;
    }
    if (event.target.closest('button, a, input, select, textarea, [role="slider"], [contenteditable="true"]')) return;
    if (cardElement) {
      const item = motionItems.find(entry => entry.id === cardElement.dataset.motionId);
      if (item) showDetail(item);
    }
  };
  let draggingDemo = null;
  let draggingSurface = null;
  let dragKind = null;
  grid.onpointerdown = event => {
    const surface = event.target.closest('.gesture-rail, [data-preview-drag]');
    const target = event.target.closest('[data-motion-demo]');
    const isGestureRail = surface?.classList.contains('gesture-rail');
    if (!surface || !target || (!isGestureRail && !surface.matches('[data-preview-drag]'))) return;
    draggingDemo = target;
    draggingSurface = surface;
    dragKind = isGestureRail ? 'gesture' : 'object';
    surface.setPointerCapture(event.pointerId);
    if (dragKind === 'gesture') updateGesture(target, event);
    else updateDrag(surface, target, event);
  };
  grid.onpointermove = event => {
    if (!draggingDemo || !draggingSurface) return;
    if (dragKind === 'gesture') updateGesture(draggingDemo, event);
    else updateDrag(draggingSurface, draggingDemo, event);
  };
  const stopDragging = () => {draggingDemo = null;draggingSurface = null;dragKind = null;};
  grid.onpointerup = stopDragging;
  grid.onpointercancel = stopDragging;
  grid.onkeydown = event => {
    const cardElement = event.target.closest('.motion-card');
    if (cardElement && event.target === cardElement && ['Enter',' '].includes(event.key)) {
      event.preventDefault();
      const item = motionItems.find(entry => entry.id === cardElement.dataset.motionId);
      if (item) showDetail(item);
      return;
    }
    const rail = event.target.closest('.gesture-rail');
    if (!rail || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const current = Number(rail.getAttribute('aria-valuenow')) || 56;
    const progress = Math.max(0, Math.min(100, current + (event.key === 'ArrowRight' ? 5 : -5)));
    rail.setAttribute('aria-valuenow', String(progress));
    rail.closest('[data-motion-demo]').style.setProperty('--gesture-progress', `${progress}%`);
  };
  dialog.querySelector('.motion-detail-close').onclick = () => dialog.close();
  dialog.onclick = event => {if (event.target === dialog) dialog.close();};
  detailContent.onclick = event => {
    const button = event.target.closest('[data-detail-replay]');
    if (!button) return;
    const cardButton = grid.querySelector(`[data-motion-replay="${button.dataset.detailReplay}"]`);
    dialog.close();
    cardButton?.click();
  };
  renderGrid();
}
