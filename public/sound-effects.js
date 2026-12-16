const repository = 'https://github.com/Shouzhuo03/Shouzhuo-SFX-skill';
const geminiRepository = 'https://github.com/sandbase-lab/awesome-gemini-4-neon';
const geminiTutorial = `${geminiRepository}/blob/main/docs/tutorial.md`;

const examples = [
  {
    id: 'click',
    number: '01',
    name: '点击 · Click',
    description: '卡片弹出、控件触发、元素落位与轻碰。',
    detail: '单击 · 按下 · 释放 · 双击 · 轻点',
    file: 'mouse_click_sfx_final.wav',
    note: '试听定位：0.18 秒单击，随后有按下、释放、双击与轻点。'
  },
  {
    id: 'type',
    number: '02',
    name: '打字 · Type',
    description: '逐字输入、回车和退格，可按每个字符的时间点对齐。',
    detail: '键入 · 回车 · 退格',
    file: 'typing_sfx_final.wav',
    note: '试听定位：0.36 秒开始打字，中段有短退格与连续退格。'
  },
  {
    id: 'select',
    number: '03',
    name: '选中 · Select',
    description: '用少量清脆颗粒声强调确认、焦点锁定和状态切换。',
    detail: '选中 · 悬停 · 拖选 · 开关',
    file: 'select_sfx_final.wav',
    note: '试听定位：包含选中、悬停、拖选与开关切换。'
  },
  {
    id: 'whoosh',
    number: '04',
    name: '转场 · Whoosh',
    description: '为位移、扫风、运镜和切镜匹配运动速度与波峰。',
    detail: '短扫 · 中扫 · 长扫 · 反向吸入',
    file: 'whoosh_sfx_final.wav',
    note: '试听定位：从短扫到长扫，并含缓动扫风和反向吸入。'
  }
];

const rawWav = file => `https://raw.githubusercontent.com/Shouzhuo03/Shouzhuo-SFX-skill/main/downloads/demos/${file}`;

function exampleCard(item) {
  return `<article class="sfx-example-card">
    <div class="sfx-card-top"><span class="sfx-number">${item.number}</span><span class="sfx-chip">${item.detail}</span></div>
    <div class="sfx-wave sfx-wave-${item.id}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <h3>${item.name}</h3>
    <p>${item.description}</p>
    <audio controls preload="none" src="${rawWav(item.file)}" aria-label="试听${item.name}"></audio>
    <small>${item.note}</small>
  </article>`;
}

export function soundEffectsPage() {
  return `<section class="sfx-library" aria-label="音效 Skill">
    <header class="sfx-hero">
      <div class="sfx-hero-copy">
        <div class="sfx-hero-label"><span class="sfx-status-dot"></span> OPEN SOURCE · MIT LICENSE</div>
        <h2>让动效落到听觉里</h2>
        <p>读取动画源码或视频时间轴，为关键动作配上节制、贴合运动节奏的声音。试听下面的合成样例，或直接把 Skill 加载到兼容的 Agent。</p>
        <div class="sfx-hero-actions">
          <a class="sfx-primary-link" href="${repository}" target="_blank" rel="noopener noreferrer">打开 Shouzhuo SFX 仓库 ↗</a>
          <button type="button" class="sfx-secondary-button" data-sfx-copy="agent">复制给组件 Agent</button>
        </div>
      </div>
      <div class="sfx-hero-mark" aria-hidden="true"><span>音</span><div class="sfx-mark-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
    </header>

    <section class="sfx-section" aria-labelledby="sfx-preview-title">
      <div class="sfx-section-heading"><div><span class="sfx-kicker">SOUND PREVIEW</span><h2 id="sfx-preview-title">四类动作音效</h2></div><a href="${repository}/tree/main/downloads" target="_blank" rel="noopener noreferrer">全部 WAV 素材 ↗</a></div>
      <div class="sfx-example-grid">${examples.map(exampleCard).join('')}</div>
    </section>

    <section class="sfx-workflow" aria-labelledby="sfx-workflow-title">
      <div class="sfx-section-heading"><div><span class="sfx-kicker">HOW IT WORKS</span><h2 id="sfx-workflow-title">从动作曲线到混音</h2></div><span class="sfx-inline-note">固定时间轴 · 非实时交互网页</span></div>
      <div class="sfx-steps">
        <article><span>01</span><h3>读取时间轴</h3><p>分析 HTML/CSS、GSAP、Three.js、Canvas 或 MP4，定位动作时间、缓动与速度曲线。</p></article>
        <article><span>02</span><h3>编排声音 Cue</h3><p>按关键动作选择 Click、Type、Select 或 Whoosh，并把声音波峰对齐到运动峰值或切镜点。</p></article>
        <article><span>03</span><h3>渲染并交付</h3><p>生成 48 kHz 立体声 WAV 和 cue 时间表；需要时再借助 FFmpeg 与 FFprobe 混入 MP4。</p></article>
      </div>
      <div class="sfx-cue-note"><span class="sfx-cue-icon">♪</span><p><strong>配音原则</strong>　先用点击、打字和转场建立声音骨架；选中声只在确认或定格时少量点亮，保留听觉留白。</p></div>
    </section>

    <section class="sfx-related" aria-label="相关视频案例">
      <div class="sfx-related-icon" aria-hidden="true">↗</div>
      <div class="sfx-related-copy"><span class="sfx-kicker">RELATED VIDEO REFERENCE</span><h2>Gemini 4 Neon 动效与视频案例</h2><p>这个仓库整理了 Gemini 4 Neon 的 HTML 动效、产品界面与视频案例，并提供从提示词到 HTML、再录制 MP4 的教程。录出的画面可以接入上面的音效流程。</p></div>
      <div class="sfx-related-links"><a href="${geminiRepository}" target="_blank" rel="noopener noreferrer">打开案例仓库 ↗</a><a href="${geminiTutorial}" target="_blank" rel="noopener noreferrer">查看 HTML → MP4 教程 ↗</a></div>
    </section>

    <footer class="sfx-source-footer"><p>音效 Skill：<a href="${repository}" target="_blank" rel="noopener noreferrer">Shouzhuo03 / Shouzhuo-SFX-skill</a> · MIT License</p><p>Gemini 4 Neon 案例：<a href="${geminiRepository}" target="_blank" rel="noopener noreferrer">sandbase-lab / awesome-gemini-4-neon</a></p></footer>
  </section>`;
}

export function bindSoundEffects() {
  const copyButton = document.querySelector('[data-sfx-copy="agent"]');
  if (!copyButton) return;
  copyButton.addEventListener('click', async () => {
    const prompt = '请加载 GitHub 上的 Shouzhuo03/Shouzhuo-SFX-skill（目录 shouzhuo-sfx），分析我当前固定时间轴的 HTML/CSS、GSAP、Three.js、Canvas 动画或导出 MP4。只为推动画面叙事的关键动作配音，依据真实动作时点、缓动和速度曲线匹配 Click、Type、Select、Whoosh 音效；输出立体声 WAV 与 cue 时间表。如果需要合入 MP4，请先确认 FFmpeg 和 FFprobe 可用，并保留对白清晰、音乐不被盖住。';
    try {
      await navigator.clipboard.writeText(prompt);
      const toast = document.querySelector('#toast');
      if (toast) {
        toast.textContent = '音效 Skill 指令已复制';
        toast.classList.add('visible');
        window.setTimeout(() => toast.classList.remove('visible'), 2300);
      }
    } catch {
      copyButton.textContent = '请从 GitHub 加载 Skill';
    }
  });
}
