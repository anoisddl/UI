export const designSkills = [
  {
    name: 'algorithmic-art',
    description: 'Code-made generative art you can tweak and rerun with the same seed.',
    author: 'Anthropic',
    stars: '197k',
    url: 'https://github.com/anthropics/skills/tree/main/skills/algorithmic-art'
  },
  {
    name: 'kubai-icons',
    description: 'Draws a matching set of icons that move like the real object on hover.',
    author: 'Kubai087',
    stars: '985',
    url: 'https://github.com/kubai087/kubai-icons'
  },
  {
    name: 'anatomy',
    description: 'Draws a technical concept as an intricate isometric object in SVG.',
    author: 'Ryan',
    stars: '28k',
    url: 'https://github.com/wheresryan22/anatomy'
  },
  {
    name: 'canvas-design',
    description: 'Posters and visual pieces exported as PNG or PDF, led by a design idea.',
    author: 'Anthropic',
    stars: '197k',
    url: 'https://github.com/anthropics/skills/tree/main/skills/canvas-design'
  },
  {
    name: 'shader-dev',
    description: 'Shader techniques from ray marching to fluids and particles.',
    author: 'MiniMax',
    stars: '13.9k',
    url: 'https://github.com/MiniMax-AI/skills/tree/main/skills/shader-dev'
  },
  {
    name: 'add-shader-cursor-trail',
    description: 'A twinkling halftone trail that follows the cursor across a hero.',
    author: 'Meng To',
    stars: '7.7k',
    url: 'https://github.com/MengTo/Skills/tree/main/agent-skills/web-design/add-shader-cursor-trail'
  },
  {
    name: 'threejs-shaders',
    description: 'Custom GLSL shaders for Three.js, from uniforms to extended effects.',
    author: 'CloudAI-X',
    stars: '4.3k',
    url: 'https://github.com/CloudAI-X/threejs-skills/tree/main/skills/threejs-shaders'
  },
  {
    name: 'build-threejs-scroll-worlds',
    description: 'A single 3D scene the visitor flies through as they scroll.',
    author: 'Meng To',
    stars: '7.7k',
    url: 'https://github.com/MengTo/Skills/tree/main/agent-skills/web-design/build-threejs-scroll-worlds'
  },
  {
    name: 'threejs-postprocessing',
    description: 'Adds glow, blur and other screen effects to Three.js scenes.',
    author: 'CloudAI-X',
    stars: '4.3k',
    url: 'https://github.com/CloudAI-X/threejs-skills/tree/main/skills/threejs-postprocessing'
  },
  {
    name: 'shaders-cursor-ripples',
    description: 'A fluid ripple that follows the cursor across an image.',
    author: 'Meng To',
    stars: '7.7k',
    url: 'https://github.com/MengTo/Skills/tree/main/agent-skills/web-design/shaders-cursor-ripples'
  },
  {
    name: 'pixel2motion',
    description: 'Turns a bitmap logo into crisp SVG, then into a looping animation.',
    author: 'NolanLai',
    stars: '2.7k',
    url: 'https://github.com/nolangz/pixel2motion'
  },
  {
    name: 'holo',
    description: 'A holographic card that tilts to the pointer with shifting rainbow foil.',
    author: 'Arlan Marat',
    stars: '502',
    url: 'https://github.com/arla6ka/design.how/tree/main/vault/holo/skill'
  },
  {
    name: 'ambient-section-particles',
    description: 'A light layer of petals, snow or sparks drifting through one section.',
    author: 'Meng To',
    stars: '7.7k',
    url: 'https://github.com/MengTo/Skills/tree/main/agent-skills/web-design/ambient-section-particles'
  },
  {
    name: 'liquid-metal',
    description: 'A WebGL shader that turns a single word into molten chrome.',
    author: 'Arlan Marat',
    stars: '502',
    url: 'https://github.com/arla6ka/design.how/tree/main/vault/liquid-metal/skill'
  },
  {
    name: 'icon-set-generator',
    description: 'Draws a consistent set of custom SVG icons for a project.',
    author: 'Jeremy Dawes',
    stars: '1.1k',
    url: 'https://github.com/jezweb/claude-skills/tree/main/plugins/design-assets/skills/icon-set-generator'
  },
  {
    name: 'ai-lights',
    description: 'A glowing rim that shifts shape to show what an AI agent is doing.',
    author: 'Arlan Marat',
    stars: '502',
    url: 'https://github.com/arla6ka/design.how/tree/main/vault/ai-lights/skill'
  }
];

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function skillCard(skill) {
  const initials = skill.author.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  return `<a class="skill-card" href="${escape(skill.url)}" target="_blank" rel="noopener noreferrer">
    <span class="skill-card-top"><span>Effects</span><span class="skill-external" aria-label="在 GitHub 打开">↗</span></span>
    <span class="skill-name">${escape(skill.name)}</span>
    <span class="skill-description">${escape(skill.description)}</span>
    <span class="skill-card-footer"><span class="skill-author"><i aria-hidden="true">${escape(initials)}</i>${escape(skill.author)}</span><span class="skill-stars">★ ${escape(skill.stars)}</span></span>
  </a>`;
}

export function designSkillsPage() {
  return `<section class="skill-library" aria-labelledby="skill-heading">
    <div class="skill-library-heading">
      <h2 id="skill-heading">Design Skills</h2>
      <a class="skill-notes-link" href="https://topinspo.design/skills?category=Effects" target="_blank" rel="noopener noreferrer">Design Engineer Notes <span aria-hidden="true">↗</span></a>
    </div>
    <div class="skill-toolbar">
      <div class="skill-categories" aria-label="技能分类">
        <span class="skill-filter-label">分类</span>
        <button class="skill-filter" type="button" data-skill-filter="all">全部</button>
        <button class="skill-filter active" type="button" data-skill-filter="Effects" aria-pressed="true">Effects <small>16</small></button>
      </div>
      <label class="skill-search"><span aria-hidden="true">⌕</span><input id="skill-query" type="search" placeholder="搜索 Skill…" autocomplete="off"><kbd>/</kbd></label>
    </div>
    <div class="skill-results-meta"><span id="skill-count">16 个 Skill</span><span>精选效果、着色器与生成图形工具</span></div>
    <div class="skill-grid" id="skill-grid">${designSkills.map(skillCard).join('')}</div>
    <p class="skill-empty" id="skill-empty" hidden>没有匹配的 Skill，试试其他关键词。</p>
  </section>`;
}

export function bindDesignSkills() {
  const grid = document.querySelector('#skill-grid');
  const queryInput = document.querySelector('#skill-query');
  const count = document.querySelector('#skill-count');
  const empty = document.querySelector('#skill-empty');
  let filter = 'Effects';
  let query = '';
  function render() {
    const items = designSkills.filter(skill => (filter === 'all' || filter === 'Effects') && (skill.name + ' ' + skill.description + ' ' + skill.author).toLowerCase().includes(query));
    grid.innerHTML = items.map(skillCard).join('');
    count.textContent = `${items.length} 个 Skill`;
    empty.hidden = items.length > 0;
  }
  document.querySelectorAll('[data-skill-filter]').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.skillFilter;
    document.querySelectorAll('[data-skill-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    render();
  }));
  queryInput.addEventListener('input', event => { query = event.target.value.trim().toLowerCase(); render(); });
  document.addEventListener('keydown', event => {
    if (document.body.dataset.page !== 'skills' || event.key !== '/' || ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    event.preventDefault(); document.querySelector('#skill-query')?.focus();
  });
  render();
}
