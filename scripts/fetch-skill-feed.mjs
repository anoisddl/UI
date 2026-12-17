import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const endpoint = 'https://stringers.io/skills/reports/cards.jsonl';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const response = await fetch(endpoint, {
  headers: {
    accept: 'application/x-ndjson, text/plain;q=0.9, */*;q=0.8',
    'user-agent': 'dongdongli-ui-studio-pages-build'
  },
  signal: AbortSignal.timeout(30000)
});

if (!response.ok) throw new Error(`Skill feed returned HTTP ${response.status}`);

const skills = (await response.text()).split(/\r?\n/).filter(line => line.trim()).map(line => {
  try { return JSON.parse(line); }
  catch { return null; }
}).filter(skill => skill && typeof skill.slug === 'string' && typeof skill.cat === 'string');

if (!skills.length) throw new Error('Skill feed did not contain any valid entries');

await writeFile(resolve(root, 'public/skills-feed.json'), JSON.stringify({skills}));
console.log(`Fetched ${skills.length} public Skill entries for GitHub Pages.`);
