const sources = [
  ['neon-trend','Neon Trend Chart','霓虹趋势','neon','用荧光粉红主线与灰白基准线展示长期增长走势。'],
  ['total-value','Total Value Chart','资产总值','area','用总值指标与趋势曲线观察资产变化。'],
  ['total-expenses','Total Expenses Chart','总支出','donut','拆分消费类别并对照总支出。'],
  ['cash-flow-area','Cash Flow Area Chart','现金流趋势','area','通过面积曲线比较周期内流入与流出。'],
  ['overview','Overview Chart','资金概览','area','将概览指标与时间序列放在同一张卡片中。'],
  ['price-range','Price Range Chart','价格区间','range','显示各时段的高低区间和中位值。'],
  ['balance','Balance Chart','账户余额','line','追踪账户余额的连续变化。'],
  ['total-sales','Total Sales Chart','销售总额','column','对照销售额并突出当前周期。'],
  ['customer-rate','Customer Rate Chart','客户留存率','line','观察客户留存率随时间的变化。'],
  ['cumulative-assets-and-liabilities','Cumulative Assets and Liabilities Chart','资产与负债累计','stacked','分层对照累计资产与负债。'],
  ['cash-flow-monthly-bar','Cash Flow Monthly Bar Chart','月度现金流','grouped','并列比较每月的现金流入和流出。'],
  ['cash-balance','Cash Balance Chart','现金余额','area','观察可用现金的周期变化。'],
  ['net-worth','Net Worth Chart','净资产','area','用趋势曲线呈现净资产的变化。'],
  ['financial-breakdown','Financial Breakdown Chart','财务构成','donut','以环形分区查看各财务类别的占比。'],
  ['finance-overview-area','Finance Overview Area Chart','财务概览面积图','area','用面积层表达多周期财务走势。'],
  ['total-balance','Total Balance Chart','总余额','area','突出总余额并查看历史走势。'],
  ['budget','Budget Chart','预算使用','radial','对照预算上限、已用额度与剩余额度。'],
  ['investment-performance','Investment Performance Chart','投资表现','line','比较投资组合随时间的表现。'],
  ['financial-trends','Financial Trends Chart','财务趋势','line','从连续时间点识别财务趋势。'],
  ['analytics','Analytics Chart','经营分析','combo','合并关键指标与趋势变化。'],
  ['cash-flow-daily-bar','Cash Flow Daily Bar Chart','每日现金流','column','按天比较现金流变化。'],
  ['spending-overview-range','Spending Overview Range Chart','支出区间','range','展示不同类别的支出波动范围。'],
  ['budget-overview','Budget Overview Chart','预算总览','radial','快速查看预算的使用进度。'],
  ['sales-target','Sales Target Chart','销售目标','radial','用进度环追踪销售目标完成度。'],
  ['your-asset','Your Asset Chart','个人资产','area','汇总个人资产并呈现周期变化。'],
  ['budget-plan','Budget Plan Chart','预算计划','stacked','按计划类别查看预算分配与消耗。'],
  ['spending-overview-cylinder','Spending Overview Cylinder Chart','支出层级','donut','通过分层区块呈现支出类别。'],
  ['budget-health','Budget Health Chart','预算健康度','radial','展示预算健康状态和剩余空间。'],
  ['category-breakdown','Category Breakdown Chart','类别支出占比','donut','对照类别金额与整体占比。'],
  ['finance-overview-flow','Finance Overview Flow Chart','财务流向','area','查看资金流入与流出的方向变化。'],
  ['value-locked','Value Locked Chart','锁定价值','area','追踪锁定资产规模的时间走势。'],
  ['saving-progress','Saving Progress Chart','储蓄进度','radial','显示储蓄目标的完成比例。'],
  ['finance-overview-diverging-bar','Finance Overview Diverging Bar Chart','财务收支对比','diverging','用零点两侧的条形区分收入和支出。'],
  ['budget-allocation','Budget Allocation Chart','预算分配','donut','查看预算在各用途之间的分配比例。'],
  ['asset-overview-radial','Asset Overview Radial Chart','资产径向总览','radial','以环形进度聚合资产目标与完成值。'],
  ['options-portfolio','Options Portfolio Chart','期权组合','line','对照期权组合价值与参考走势。'],
  ['revenue-growth','Revenue Growth Chart','收入增长','area','突出收入增长幅度与历史变化。'],
  ['investment-app-adoption-by-country','Investment App Adoption by Country Chart','各国投资应用采用率','column','对比不同地区的采用率。'],
  ['global-finance-market-forecast','Global Finance Market Forecast Chart','全球金融市场预测','line','将市场历史数据与预测走势并列。'],
  ['average-sales','Average Sales Chart','平均销售额','line','查看平均销售额的周期变化。'],
  ['performance','Performance Chart','业绩表现','line','比较绩效指标的连续变化。'],
  ['investment-growth','Investment Growth Chart','投资增长','area','观察投资规模的增长路径。'],
  ['global-defi','Global DeFi Chart','全球 DeFi','area','追踪去中心化金融指标变化。'],
  ['investment-app-user-age','Investment App User Age Chart','投资应用用户年龄','column','比较不同年龄段的用户分布。'],
  ['finance-overview-stacked-bar','Finance Overview Stacked Bar Chart','财务结构堆叠图','stacked','按组成部分查看财务指标的累积值。'],
  ['finance-overview-timeline','Finance Overview Timeline Chart','财务时间轴','timeline','在同一时间轴上对照多个财务里程碑。'],
  ['revenue-by-product-line','Revenue by Product Line Chart','产品线收入','stacked','比较不同产品线的收入贡献。'],
  ['growth-trends','Growth Trends Chart','增长趋势','line','查看多个阶段的增长变化。'],
  ['asset-allocation','Asset Allocation Chart','资产配置','donut','查看不同资产类别的配置权重。'],
  ['profit-margin-analysis','Profit Margin Analysis Chart','利润率分析','line','追踪利润率和参考线的变化。'],
  ['monthly-income','Monthly Income Chart','月度收入','column','按月查看收入变化。'],
  ['asset-overview-bar','Asset Overview Bar Chart','资产柱状总览','column','并列比较主要资产项目。'],
  ['sales-performance','Sales Performance Chart','销售表现','grouped','对照销售额和目标完成值。'],
  ['expenses','Expenses Chart','费用构成','donut','查看费用类别占比和总额。'],
  ['total-revenue','Total Revenue Chart','总营收','area','显示总营收与增长趋势。'],
  ['project-budget-allocation','Project Budget Allocation Chart','项目预算分配','stacked','比较各项目预算的分配结构。'],
  ['income-overview','Income Overview Chart','收入概览','area','汇总收入指标并查看周期走势。'],
  ['spending-overview-scatter','Spending Overview Scatter Chart','支出关系散点图','scatter','观察消费频次与金额之间的关系。'],
  ['global-finance-market-combo','Global Finance Market Combo Chart','全球金融市场组合图','combo','将市场成交量与价格走势组合呈现。'],
  ['finance-analytics','Finance Analytics Chart','金融数据分析','combo','合并比较财务指标和变化率。'],
  ['ethereum','Ethereum Chart','以太坊价格走势','line','展示加密资产的价格变化。'],
  ['revenue-overview','Revenue Overview Chart','收入总览','area','把营收摘要与时间序列放在同一视图。'],
  ['portfolio-allocation','Portfolio Allocation Chart','投资组合配置','donut','汇总投资组合的类别权重。']
];

const legacyIds = {
  'total-value': 'chart-total-value',
  'cash-flow-area': 'chart-cash-flow',
  'cash-flow-monthly-bar': 'chart-monthly-bars',
  'price-range': 'chart-price-range',
  'budget-health': 'chart-budget-radial',
  'category-breakdown': 'chart-category-donut',
  'spending-overview-scatter': 'chart-scatter'
};

const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const seedFor = slug => [...slug].reduce((total, char) => total + char.charCodeAt(0), 0);
const valuesFor = (seed, length = 8) => Array.from({length}, (_, index) => 24 + ((seed * (index + 5) * 17 + index * 29 + seed * seed) % 68));
const labels = ['一','二','三','四','五','六','日','一'];
const amount = value => '¥' + (value * 731).toLocaleString('zh-CN');

function svgGrid() {
  return '<path class="chart-grid" d="M36 25H424M36 60H424M36 95H424M36 130H424M36 25V150M133 25V150M230 25V150M327 25V150M424 25V150"/>';
}

function lineChart(values, title, area = true, second = false) {
  const points = values.map((value, index) => ({x: 38 + index * 54, y: 145 - value * 1.15}));
  const path = points.map((point, index) => `${index ? 'L' : 'M'}${point.x} ${point.y}`).join(' ');
  const areaPath = `${path} L${points.at(-1).x} 151 L${points[0].x} 151 Z`;
  const other = values.map((value, index) => ({x: 38 + index * 54, y: 145 - (96 - value) * .92}));
  const otherPath = other.map((point,index)=>`${index?'L':'M'}${point.x} ${point.y}`).join(' ');
  return `<svg class="ui-chart-svg ui-chart-graph" viewBox="0 0 440 190" role="img" aria-label="${esc(title)}示例趋势图">${svgGrid()}${area?`<path class="chart-area" d="${areaPath}"/>`:''}${second?`<path class="chart-trend" data-series="secondary" d="${otherPath}"/>`:''}<path class="chart-line" data-series="primary" d="${path}"/>${points.map((point,index)=>`<circle class="chart-point" cx="${point.x}" cy="${point.y}" r="4"><title>${labels[index]} · ${amount(values[index])}</title></circle>`).join('')}<g class="chart-labels"><text x="38" y="177">周一</text><text x="146" y="177">周三</text><text x="254" y="177">周五</text><text x="416" y="177">周日</text></g></svg>`;
}

function columnChart(values, title, grouped = false) {
  const bars = values.slice(0, 7).map((value,index)=>`<div>${grouped?'':`<b>${labels[index]} · ${amount(value)}</b>`}<i style="--bar:${value}%"></i>${grouped?`<i class="sub" style="--bar:${Math.max(12,values[(index+2)%values.length]-12)}%"></i>`:''}<small>${labels[index]}</small></div>`).join('');
  return `<div class="${grouped?'ui-chart-group-bars':'ui-chart-bars'}" role="img" aria-label="${esc(title)}示例柱状图">${bars}</div>`;
}

function stackedChart(values, title) {
  return `<div class="ui-chart-stacked-bars" role="img" aria-label="${esc(title)}示例堆叠柱图">${values.slice(0,7).map((value,index)=>`<div class="ui-chart-stacked-column"><span style="--segment:${Math.round(value*.58)}%"></span><span style="--segment:${Math.round(value*.42)}%"></span><small>${labels[index]}</small></div>`).join('')}</div>`;
}

function rangeChart(values, title) {
  return `<div class="ui-chart-range-bars" role="img" aria-label="${esc(title)}示例区间图">${values.slice(0,7).map((value,index)=>`<div><i style="--from:${Math.max(5,92-value)}%;--to:${Math.min(96,value+7)}%"><b style="--mid:${(value%60)+20}%"></b></i><small>${labels[index]}</small></div>`).join('')}</div>`;
}

function donutChart(seed, title, radial = false) {
  const p1 = 24 + seed % 20, p2 = p1 + 20 + seed % 9, p3 = p2 + 15 + seed % 8;
  const stops = `var(--chart-blue) 0 ${p1}%, var(--chart-orange) ${p1}% ${p2}%, var(--chart-green) ${p2}% ${p3}%, var(--chart-violet) ${p3}% 100%`;
  return `<div class="ui-chart-donut-layout"><div class="${radial?'ui-chart-radial':'ui-chart-donut'}" style="background:conic-gradient(${radial?`var(--chart-blue) 0 ${52+seed%39}%,var(--chart-soft) ${52+seed%39}% 100%`:stops})" role="img" aria-label="${esc(title)}示例${radial?'进度':'占比'}图"><div><strong>${radial?`${52+seed%39}%`:'4 类'}</strong><small>${radial?'完成进度':'分布比例'}</small></div></div><div class="ui-chart-category-list"><p><i></i>主要类别 <strong>${p1}%</strong></p><p><i class="orange"></i>第二类别 <strong>${p2-p1}%</strong></p><p><i class="green"></i>第三类别 <strong>${p3-p2}%</strong></p><p><i class="violet"></i>其他 <strong>${100-p3}%</strong></p></div></div>`;
}

function scatterChart(values, title) {
  const circles = values.concat(values.slice(0,4)).map((value,index)=>`<circle cx="${48+index*31}" cy="${145-value*1.1}" r="${4+(index%3)}"><title>${index+1} 组 · ${amount(value)}</title></circle>`).join('');
  return `<svg class="ui-chart-svg ui-chart-scatter" viewBox="0 0 440 190" role="img" aria-label="${esc(title)}示例散点图">${svgGrid()}<g class="chart-scatter">${circles}</g><g class="chart-labels"><text x="38" y="177">低频</text><text x="416" y="177">高频</text><text x="230" y="188">活动次数</text></g></svg>`;
}

function divergingChart(values, title) {
  return `<div class="ui-chart-diverging" role="img" aria-label="${esc(title)}示例正负对照图">${values.slice(0,6).map((value,index)=>`<div><small>${['收入','支出','投资','运营','税费','其他'][index]}</small><span><i class="${index%2?'negative':''}" style="--bar:${value}%"></i></span><b>${index%2?'−':'+'}${amount(value)}</b></div>`).join('')}</div>`;
}

function comboChart(values, title) {
  const bars = values.slice(0,7).map((value,index)=>`<rect class="chart-combo-bar" x="${54+index*51}" y="${146-value*.9}" width="18" height="${value*.9}" rx="5"/>`).join('');
  const points = values.slice(0,7).map((value,index)=>({x:63+index*51,y:137-(100-value)*.95}));
  const path=points.map((point,index)=>`${index?'L':'M'}${point.x} ${point.y}`).join(' ');
  return `<svg class="ui-chart-svg ui-chart-graph" viewBox="0 0 440 190" role="img" aria-label="${esc(title)}示例组合图">${svgGrid()}<g>${bars}</g><path class="chart-line" d="${path}"/>${points.map(point=>`<circle class="chart-point" cx="${point.x}" cy="${point.y}" r="3.5"/>`).join('')}<g class="chart-labels"><text x="63" y="177">1 周</text><text x="165" y="177">2 周</text><text x="267" y="177">3 周</text><text x="369" y="177">4 周</text></g></svg>`;
}

function neonTrendCard() {
  const primary = 'M8 194 L70 191 L132 184 L194 180 L256 171 L318 164 L380 145 L442 151 L504 132 L566 134 L628 114 L690 121 L752 90 L814 97 L876 57 L938 70 L990 18';
  const secondary = 'M8 198 L70 196 L132 192 L194 187 L256 181 L318 177 L380 160 L442 164 L504 151 L566 153 L628 137 L690 141 L752 118 L814 124 L876 88 L938 98 L990 64';
  const points = [
    [8,194,'2023.01 · 12%'],[132,184,'2023.04 · 19%'],[256,171,'2023.07 · 28%'],
    [380,145,'2023.10 · 42%'],[504,132,'2024.01 · 48%'],[628,114,'2024.04 · 59%'],
    [752,90,'2024.07 · 71%'],[876,57,'2025.01 · 91%'],[990,18,'2025.07 · 108%']
  ];
  return `<article class="ui-card ui-chart-card ui-chart-neon" data-chart-card>
    <div class="neon-chart-rule" aria-hidden="true"></div>
    <div class="neon-chart-layout">
      <header class="neon-chart-title">
        <div class="neon-chart-index"><span>04</span><i aria-hidden="true"></i></div>
        <h2>看趋势</h2>
        <small>LONG-TERM GROWTH</small>
      </header>
      <section class="neon-chart-main">
        <div class="neon-chart-metric"><strong>108%</strong><span>25 年 GMV YOY 增长</span></div>
        <svg class="neon-chart-svg" viewBox="0 0 1000 220" role="img" aria-label="2023 年 1 月至 2025 年 7 月 GMV 同比增长趋势，从 12% 上升至 108%">
          <defs><filter id="neon-trend-glow" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <path class="neon-chart-grid" d="M0 35H1000M0 80H1000M0 125H1000M0 170H1000M0 215H1000"/>
          <path class="neon-chart-line neon-chart-glow" data-series="primary" pathLength="1" d="${primary}"/>
          <path class="neon-chart-line neon-chart-secondary" data-series="secondary" pathLength="1" d="${secondary}"/>
          <path class="neon-chart-line neon-chart-primary" data-series="primary" pathLength="1" d="${primary}"/>
          ${points.map(([cx,cy,label])=>`<circle class="neon-chart-point" data-series="primary" cx="${cx}" cy="${cy}" r="5" tabindex="0"><title>${label}</title></circle>`).join('')}
          <circle class="neon-chart-endpoint" data-series="primary" cx="990" cy="18" r="5"/>
        </svg>
        <div class="neon-chart-axis" aria-hidden="true"><span>2023.01</span><span>2023.07</span><span>2024.01</span><span>2024.07</span><span>2025.01</span><span>2025.07</span></div>
      </section>
    </div>
    <div class="neon-chart-rule" aria-hidden="true"></div>
    <div class="neon-chart-footer">
      <div class="neon-chart-legend" role="group" aria-label="切换趋势线">
        <button type="button" data-chart-series="primary" aria-pressed="true"><i class="pink"></i>GMV 同比</button>
        <button type="button" data-chart-series="secondary" aria-pressed="true"><i class="gray"></i>基准趋势</button>
      </div>
      <span>2023.01 — 2025.07 <b>模拟数据</b></span>
    </div>
  </article>`;
}

function chartVisual(type, values, seed, title) {
  if (type==='column') return columnChart(values,title);
  if (type==='grouped') return columnChart(values,title,true);
  if (type==='stacked') return stackedChart(values,title);
  if (type==='range') return rangeChart(values,title);
  if (type==='donut') return donutChart(seed,title);
  if (type==='radial') return donutChart(seed,title,true);
  if (type==='scatter') return scatterChart(values,title);
  if (type==='diverging') return divergingChart(values,title);
  if (type==='combo') return comboChart(values,title);
  return lineChart(values,title,type==='area'||type==='timeline',type==='timeline');
}

function renderCase([slug, sourceTitle, name, type, description], index) {
  const seed=seedFor(slug), values=valuesFor(seed), total=amount(160+seed%700), change=1+(seed%16);
  const rangeLabel=`近 30 天 · ${sourceTitle}`;
  const visual=chartVisual(type,values,seed,sourceTitle);
  const html=slug==='neon-trend' ? neonTrendCard() : `<article class="ui-card ui-chart-card ui-chart-generic" data-chart-card><div class="ui-chart-heading"><div><small>${esc(sourceTitle.toUpperCase())}</small><h2>${esc(name)}</h2></div><span class="ui-chart-range" data-chart-range-label>近 30 天</span></div><div class="ui-chart-value"><strong>${total}</strong><span class="positive">+${change}.${seed%10}%</span></div><div class="ui-chart-periods" role="group" aria-label="选择统计周期"><button type="button" data-chart-period data-range-label="近 7 天" aria-pressed="false">7 天</button><button type="button" class="active" data-chart-period data-range-label="近 30 天" aria-pressed="true">30 天</button><button type="button" data-chart-period data-range-label="近 90 天" aria-pressed="false">90 天</button></div>${visual}<div class="ui-chart-legend"><button type="button" data-chart-series="primary"><i class="blue"></i>当前指标</button>${type==='timeline'?'<button type="button" data-chart-series="secondary"><i class="trend"></i>参考趋势</button>':''}</div><div class="ui-chart-footer"><span>交互示例 · 模拟数据</span><strong>${rangeLabel.slice(0,rangeLabel.indexOf(' · '))}</strong></div></article>`;
  const mappedIds=legacyIds[slug];
  return {id:mappedIds||`chart-${slug}`,kind:'数据可视化',name,description,sourceTitle,chartType:type,html};
}

export const chartCases = sources.map(renderCase);
