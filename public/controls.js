export const controlCss = `
.ddl-control{box-sizing:border-box;width:min(100%,340px);padding:24px;display:grid;gap:16px;border:1px solid var(--line,#e4e7ee);border-radius:20px;background:var(--panel,white);color:var(--ink,#202632);font:14px/1.5 system-ui;box-shadow:0 12px 32px #16356b0a;accent-color:#426de3}
.ddl-control label,.ddl-control div{display:flex;align-items:center;gap:10px}
.ddl-control output{margin-left:auto;font-variant-numeric:tabular-nums;color:inherit}
.ddl-control input[type=range]{width:100%;margin:0}
.ddl-control input[type=number],.ddl-control input[type=text]{min-width:0;flex:1;width:0;border:1px solid var(--line,#ddd);border-radius:9px;padding:10px;color:inherit;background:var(--well,#f6f7fa);font:inherit}
.ddl-control button{padding:7px 12px;background:#426de3;color:white;border:none;border-radius:9px;cursor:pointer;font:inherit}
.ddl-control small{opacity:.72}
.ddl-control .ticks{height:12px;background:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 5%);opacity:.35}
`;

const examples = [
  {
    id:'duration-scale',name:'对数时长滑杆',description:'拖动刻度微调短动效，也能快速跨到长时长。',
    body:'<label>过渡时长<output></output></label><input aria-label="过渡时长" type="range" min="0" max="100" value="40"><div class="ticks"></div><div><small>50 ms</small><output>5 s</output></div>',
    mount(root){
      const range=root.querySelector('input');
      range.oninput=()=>{
        const text=Math.round(50*100**(range.valueAsNumber/100))+' ms';
        root.querySelector('output').textContent=text;
        range.setAttribute('aria-valuetext',text);
      };
      range.oninput();
    }
  },
  {
    id:'aspect-lock',name:'宽高比锁定',description:'调整画布尺寸，切换锁定状态联动宽高。',
    body:'<strong>画布尺寸 · px</strong><div><input type="number" min="1" value="1440" aria-label="宽度">×<input type="number" min="1" value="900" aria-label="高度"></div><label><input type="checkbox" checked>锁定比例<output></output></label>',
    mount(root){
      const [w,h,lock]=root.querySelectorAll('input');
      let ratio=1.6;
      function sync(source){
        if(source===lock && lock.checked) ratio=w.value/h.value;
        if(lock.checked && source!==lock && source.validity.valid && source.valueAsNumber>0){
          const other=source===w?h:w;
          other.value=Math.max(1,Math.round(source.valueAsNumber*(source===w?1/ratio:ratio)));
        }
        const valid=[w,h].every(x=>x.validity.valid && x.valueAsNumber>0);
        lock.disabled=!valid && !lock.checked;
        root.querySelector('output').textContent=valid?(w.value/h.value).toFixed(2)+' ∶ 1':'请输入正整数';
      }
      for(const field of [w,h,lock]) field.oninput=()=>sync(field);
      sync(lock);
    }
  },
  {
    id:'mixed-select',name:'三态全选',description:'勾选部分图层，观察全选框的半选状态。',
    body:'<label><input type="checkbox"><b>导出图层</b><output></output></label>'+['背景','标题','插画'].map((name,i)=>'<label><input type="checkbox" '+(i===0?'checked':'')+'>'+name+'</label>').join(''),
    mount(root){
      const [all,...layers]=root.querySelectorAll('input');
      function update(){
        const n=layers.filter(x=>x.checked).length;
        all.checked=n===layers.length;
        all.indeterminate=n>0&&!all.checked;
        root.querySelector('output').textContent=n+' / '+layers.length;
      }
      all.onchange=()=>{layers.forEach(x=>x.checked=all.checked);update()};
      layers.forEach(x=>x.onchange=update);
      update();
    }
  },
  {
    id:'inline-rename',name:'行内编辑',description:'原位修改项目名，回车保存，Esc 取消。',
    body:'<small>项目名称</small><div><input aria-label="项目名称" type="text" maxlength="32" value="春日海报" readonly><button type="button">编辑</button></div><small role="status">点击编辑修改名称</small>',
    mount(root){
      const field=root.querySelector('input'),button=root.querySelector('button'),hint=root.querySelector('small[role]');
      let saved=field.value;
      function finish(cancel){
        if(!cancel&&!field.value.trim()){hint.textContent='名称不能为空';field.focus();return}
        if(!cancel) saved=field.value.trim();
        field.value=saved;
        field.readOnly=true;
        button.textContent='编辑';
        hint.textContent=cancel?'已取消':'已保存';
        button.focus();
      }
      button.onclick=()=>{
        if(!field.readOnly) return finish(false);
        field.readOnly=false;
        button.textContent='保存';
        hint.textContent='Enter 保存 · Esc 取消';
        field.select();
      };
      field.onkeydown=e=>{
        if(e.isComposing||field.readOnly)return;
        if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();finish(e.key==='Escape')}
      };
    }
  }
];

export const controls=examples.map(item=>({
  ...item,kind:'交互控件',html:'<div class="ddl-control">'+item.body+'</div>'
}));

export function controlDocument(item){
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${item.name}</title>
<style>body{display:grid;place-items:center;min-height:100vh;margin:0;background:#f7f8fa}${controlCss}</style>
<body>${item.html}
<script>({${item.mount.toString()}}).mount(document.querySelector('.ddl-control'))</script></body></html>`;
}
