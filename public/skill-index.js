export const groups={UI:'界面与网页',平面:'视觉与平面',动效:'动效与 3D',视频:'视频与音频',data:'PPT 与数据',dev:'编程与开发',write:'写作与营销',study:'研究与学习',work:'办公与生产力',agent:'自动化与 Agent'};
const base={设计:'平面',媒体:'视频',编程:'dev',安全:'dev',DevOps:'dev',写作:'write',营销:'write',研究:'study',教育:'study',生产力:'work',求职:'work',数据:'data',自动化:'agent'};
const rules=[
 ['UI',/网页|界面|前端|UI 设计|设计系统|landing page/i,'界面与网页设计'],
 ['平面',/插画|视觉设计|图像生成|平面设计|海报|logo|排版/i,'视觉设计'],
 ['动效',/动画|动效|3D|three\.js/i,'动画与动效'],
 ['视频',/视频|剪辑|音频|字幕|配音|音乐|影视/,'视频制作'],
 ['data',/PPT|演示文稿|幻灯片|图表|流程图|数据可视化|数据分析/i,'数据分析'],
 ['agent',/MCP|流程自动化|Skill 创建|Skill 查找|智能体编排/i,'工具与接口集成']
];
function enrich(s,meta){
 const [count,license]=meta[s.repo?.toLowerCase()]||[];
 s.stars=count??s.stars;
 s.license=license==='NOASSERTION'?'':license;
 s.rights=/NonCommercial|^CC-.*NC|PolyForm-Noncommercial/i.test(license)?'仅限非商业':
 /^(MIT|Apache-2.0|BSD-[23]-Clause|ISC|Unlicense|CC0-1.0|0BSD|MPL-2.0|A?GPL-[23].*|LGPL-.*)$/.test(license)?'可商用（按协议）':'授权待确认';
 const tags=new Set(s.tags||[]);
 const title=[s.name,s.title,s.verdict,...tags].join(' ');
 const cats=new Set([s.cat]);
 for(const [group,re,tag] of rules)if(re.test(title)){
   cats.add(group);
   if(![...tags].some(t=>re.test(t)))tags.add(tag==='数据分析'&&/ppt|幻灯片|演示文稿/i.test(title)?'演示文稿制作':tag);
 }
 if(s.topic==='设计'&&cats.size>1&&!rules[1][1].test(title))cats.delete('平面');
 if(s.topic==='媒体'&&cats.has('动效')&&!rules[3][1].test(title))cats.delete('视频');
 if(s.medium?.includes('mobile')||/移动界面|手机 App/i.test(title))tags.add('手机 App');
 if(cats.has('UI')&&/后台|仪表盘|dashboard|admin|saas|控制台/i.test(title))tags.add('产品与后台');
 if(cats.has('UI')&&/官网|品牌|落地页|landing|website/i.test(title))tags.add('品牌官网');
 if(s.topic&&['DevOps','安全','求职','教育'].includes(s.topic))tags.add(s.topic);
 if(!tags.size)tags.add(s.topic||groups[s.cat]);
 s.tags=[...tags];s.groups=[...cats];s.cat=s.groups[0];
 const evidence=[title,s.extra,s.install_cmd,s.repo,s.name].join(' ').replace(/claude[-_]code/ig,'Claude Code');
 s.platforms=['Codex','Claude Code','Cursor','Gemini CLI','OpenClaw','Copilot','Windsurf'].filter(p=>evidence.toLowerCase().includes(p.toLowerCase()));
 s.search=[s.extra,s.ref,evidence,s.author,...s.tags,...s.groups.map(g=>groups[g]),...(s.best_for||[]),...(s.visual_vibe||[])].join(' ').toLowerCase();
 return s;
}
export function mergeSkills(old,{items=[],meta={}}={}){
 const list=old.map(s=>({...s,original:true,url:'https://github.com/'+s.repo}));
 const byRepo=new Map(list.map(s=>[s.repo.toLowerCase(),s]));
 const seen=new Map();
 items.forEach(([slug,name,topic,author,description,url,tags],rank)=>{
   const repo=url.match(/^https:\/\/github\.com\/([^/]+\/[^/?#]+)/i)?.[1]||'';
   const key=slug+"|"+url.replace(/\/$/,'').toLowerCase();
   const existing=byRepo.get(repo.toLowerCase());
   const same=seen.get(key)||(existing&&!existing.ref&&(url.toLowerCase().replace(/\/$/,'')===existing.url.toLowerCase()&&slug!=='baoyu-xhs-images'||existing.slug===slug||existing.name.toLowerCase()===name.toLowerCase())?existing:null);
   const s=same||{slug:'iw-'+slug,name,topic,repo,url,title:description,cat:base[topic],badge:topic,best_for:tags};
   if(!same)list.push(s);
   seen.set(key,s);
   s.author=author;s.ref='https://inspirationworld.ai/zh-cn/skills/'+slug;
   s.rank??=rank;s.tags=[...new Set([...(s.tags||[]),...tags])];
   if(s.original)s.extra=description;
 });
 return list.map(s=>enrich(s,meta));
}
