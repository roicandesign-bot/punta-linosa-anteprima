// Costruisce docs/*.html da src/layout.html + src/pages/*.html. Uso: node tools/build.mjs
//
// Ogni pagina inizia con: <!-- {"title": "...", "description": "...", "menu": "Chi siamo"} -->
// Scorciatoia per le foto (dimensioni lette da tools/media.json):
//   <foto src="mission2" alt="..." class="..." sizes="100vw" eager>
//   decorativa = alt vuoto: la didascalia accanto dice gia' cosa mostra la foto
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DOCS = path.join(ROOT, 'docs');

export const MENU = [
  { voce: 'Homepage', href: 'index.html' },
  { voce: 'Chi siamo', href: 'chi-siamo.html', sotto: [['Storia', 'storia.html'], ['Stabilimenti', 'stabilimenti.html']] },
  { voce: 'Come lavoriamo', href: 'come-lavoriamo.html', sotto: [['Filiera diretta', 'filiera-diretta.html'], ["L'area di pesca", 'area-di-pesca.html'], ['Alta qualità', 'alta-qualita.html']] },
  { voce: 'Le eccellenze', href: 'eccellenze.html', sotto: [['Crostacei', 'crostacei.html'], ['Pesci', 'pesci.html'], ['Molluschi', 'molluschi.html'], ['Conservati', 'conservati.html'], ['I prodotti lavorati', 'lavorati.html'], ['Marinati e affumicati', 'marinati-affumicati.html']] },
  { voce: 'Le navi e la pesca', href: 'navi-e-pesca.html' },
  { voce: 'I nostri piatti', href: 'piatti.html' },
  { voce: 'Contatti', href: 'contatti.html' },
];

const media = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'media.json'), 'utf8'));
const dimensioni = new Map(media.filter((m) => m.file?.startsWith('img/')).map((m) => [m.file.slice(4), [m.w, m.h]]));

const attr = (s, nome) => new RegExp(`\\s${nome}="([^"]*)"`).exec(s)?.[1];

export function foto(tag) {
  const src = attr(tag, 'src');
  if (!dimensioni.has(src)) throw new Error(`foto sconosciuta: ${src}`);
  const [w, h] = dimensioni.get(src);
  const decorativa = /\sdecorativa\b/.test(tag);
  const alt = decorativa ? '' : attr(tag, 'alt') ?? '';
  const cls = attr(tag, 'class');
  const sizes = attr(tag, 'sizes') ?? '(min-width: 900px) 50vw, 100vw';
  const eager = /\seager\b/.test(tag);
  const larghe = [800, 1600].filter((x, i) => i === 0 || w > 800);
  const srcset = larghe.map((x) => `assets/img/${src}-${x}.webp ${Math.min(x, w)}w`).join(', ');
  const hh = Math.round((h * Math.min(800, w)) / w);
  return `<img src="assets/img/${src}-800.webp" srcset="${srcset}" sizes="${sizes}" width="${Math.min(800, w)}" height="${hh}" alt="${alt}"${decorativa ? ' role="presentation"' : ''}${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

function menuHtml(attiva) {
  return MENU.map((m) => {
    const corrente = m.voce === attiva ? ' aria-current="page"' : '';
    if (!m.sotto) return `<li><a href="${m.href}"${corrente}>${m.voce}</a></li>`;
    const sotto = m.sotto.map(([v, h]) => `<li><a href="${h}">${v}</a></li>`).join('');
    return `<li class="con-sotto"><a href="${m.href}"${corrente}>${m.voce}</a><button class="apri-sotto" aria-expanded="false" aria-label="Apri ${m.voce}"></button><ul>${sotto}</ul></li>`;
  }).join('\n');
}

export function build() {
  const layout = fs.readFileSync(path.join(SRC, 'layout.html'), 'utf8');
  const pagine = fs.readdirSync(path.join(SRC, 'pages')).filter((f) => f.endsWith('.html'));
  for (const f of pagine) {
    const raw = fs.readFileSync(path.join(SRC, 'pages', f), 'utf8');
    const m = /^\s*<!--\s*(\{[\s\S]*?\})\s*-->/.exec(raw);
    if (!m) throw new Error(`${f}: manca l'intestazione JSON`);
    const meta = JSON.parse(m[1]);
    const corpo = raw.slice(m[0].length).replace(/<foto\b[^>]*>/g, foto);
    const html = layout
      .replaceAll('{{title}}', meta.title)
      .replaceAll('{{description}}', meta.description)
      .replaceAll('{{classe}}', meta.classe ?? '')
      .replace('{{menu}}', menuHtml(meta.menu))
      .replace('{{content}}', corpo);
    fs.writeFileSync(path.join(DOCS, f), html);
  }
  // Terza versione "Immersione": pagina a se', con il menu del sito sul fondale
  const imm = path.join(SRC, 'immersione.html');
  if (fs.existsSync(imm)) {
    const fondale = MENU.map((m) => `<li><a href="${m.href}">${m.voce}</a></li>`).join('');
    fs.writeFileSync(path.join(DOCS, 'immersione.html'), fs.readFileSync(imm, 'utf8').replace(/<foto\b[^>]*>/g, foto).replace('{{menu-fondale}}', fondale));
  }
  fs.writeFileSync(path.join(DOCS, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.writeFileSync(path.join(DOCS, '.nojekyll'), '');
  console.log(`costruite ${pagine.length} pagine`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build();
