// Controlli del sito finito in docs/. Uso: node tools/check.mjs  (exit 0 = tutto ok)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');

export const PAGINE = [
  'index', 'chi-siamo', 'storia', 'stabilimenti', 'come-lavoriamo', 'filiera-diretta',
  'area-di-pesca', 'alta-qualita', 'eccellenze', 'crostacei', 'pesci', 'molluschi',
  'conservati', 'lavorati', 'marinati-affumicati', 'navi-e-pesca', 'piatti', 'contatti',
  'professionisti', 'privacy',
];
const MENU = ['Homepage', 'Chi siamo', 'Come lavoriamo', 'Le eccellenze', 'Le navi e la pesca', 'I nostri piatti', 'Contatti'];
const ETICHETTA = 'Proposta di nuovo sito – anteprima non ufficiale';
const VIETATE = [/Licosa/i, /tutala/i];
const CHECK_CHAT = process.env.CHECK_CHAT !== '0';

const errori = [];
const err = (pagina, msg) => errori.push(`${pagina}: ${msg}`);
const esiste = (rel, da) => {
  const pulito = decodeURI(rel.split('#')[0].split('?')[0]);
  if (!pulito) return true;
  return fs.existsSync(path.resolve(path.dirname(da), pulito));
};
const esterno = (u) => /^(https?:)?\/\//i.test(u);

const titoli = new Map();
const descrizioni = new Map();

for (const p of PAGINE) {
  const file = path.join(DOCS, `${p}.html`);
  if (!fs.existsSync(file)) { err(p, 'pagina mancante'); continue; }
  const html = fs.readFileSync(file, 'utf8');

  // Riferimenti interni e caricamenti esterni
  for (const [, attr, val] of html.matchAll(/\s(href|src|poster|data-src)="([^"]*)"/g)) {
    if (/^(mailto:|tel:|#|javascript:)/.test(val)) continue;
    if (esterno(val)) {
      // data-src si carica solo al click (video e mappa), e solo da questi indirizzi
      if (attr === 'data-src') {
        if (!/^https:\/\/(www\.youtube-nocookie\.com\/embed\/|www\.google\.com\/maps\/d\/embed\?)/.test(val)) err(p, `contenuto al click da un indirizzo non previsto: ${val}`);
      } else if (attr !== 'href') err(p, `carica un file esterno all'avvio: ${val}`);
      continue;
    }
    if (!esiste(val, file)) err(p, `${attr} non trovato: ${val}`);
  }
  for (const [, set] of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    for (const parte of set.split(',')) {
      const u = parte.trim().split(/\s+/)[0];
      if (esterno(u)) err(p, `srcset esterno: ${u}`);
      else if (!esiste(u, file)) err(p, `srcset non trovato: ${u}`);
    }
  }
  for (const [, tag] of html.matchAll(/<link\b([^>]*)>/g)) {
    const h = /href="([^"]*)"/.exec(tag)?.[1] ?? '';
    if (esterno(h)) err(p, `link esterno nel <head>: ${h}`);
  }
  if (/<iframe\b/i.test(html)) err(p, 'iframe presente nell\'HTML (deve nascere solo al clic)');
  if (/<script\b[^>]*\ssrc="(https?:)?\/\//i.test(html)) err(p, 'script esterno');

  // Testa
  const titolo = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim();
  const descr = /<meta name="description" content="([^"]*)"/.exec(html)?.[1]?.trim();
  if (!titolo) err(p, 'manca <title>');
  else if (titoli.has(titolo)) err(p, `titolo uguale a ${titoli.get(titolo)}`); else titoli.set(titolo, p);
  if (!descr) err(p, 'manca la descrizione');
  else if (descrizioni.has(descr)) err(p, `descrizione uguale a ${descrizioni.get(descr)}`); else descrizioni.set(descr, p);
  if (!/<meta name="robots" content="noindex, nofollow">/.test(html)) err(p, 'manca noindex');
  if (!html.includes(ETICHETTA)) err(p, 'manca l\'etichetta di anteprima');

  // Accessibilità di base
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    const alt = /\salt="([^"]*)"/.exec(img)?.[1];
    const decorativa = /\srole="presentation"/.test(img) && alt === '';
    if (!decorativa && (!alt || !alt.trim())) err(p, `immagine senza alt: ${img.slice(0, 80)}`);
  }
  // Il lettore di schermo non deve dire due volte la stessa cosa (alt uguale alla didascalia)
  for (const [, alt, cap] of html.matchAll(/<img\b[^>]*\salt="([^"]+)"[^>]*>\s*<figcaption>([^<]*)<\/figcaption>/g)) {
    if (alt.trim() === cap.trim()) err(p, `alt uguale alla didascalia: ${alt}`);
  }
  // Il video di apertura parte dal codice (rispetta risparmio dati e meno movimento), non da solo
  if (/<video\b[^>]*\sautoplay/.test(html)) err(p, 'video con autoplay: parte anche con risparmio dati');
  // Icone disegnate, non caratteri di testo
  if (/>\s*(▶|❚❚|✕)\s*</.test(html)) err(p, 'icona fatta con un carattere di testo');
  if (titolo && !/anteprima/i.test(titolo)) err(p, 'il <title> non dice che e\' un\'anteprima');
  // I moduli non devono mai inviare dati, nemmeno senza JavaScript
  for (const [form] of html.matchAll(/<form\b[\s\S]*?<\/form>/g)) {
    if (/\sname="/.test(form)) err(p, 'modulo con campi "name": senza JavaScript invierebbe i dati');
    if (!/^<form\b[^>]*\sonsubmit="return false"/.test(form)) err(p, 'modulo senza onsubmit="return false"');
  }
  // Griglie decise nella pagina scavalcano le regole per il telefono
  if (/style="[^"]*grid-template-columns/.test(html)) err(p, 'colonne fisse scritte nella pagina (il telefono va in orizzontale)');
  const h1 = (html.match(/<h1\b/g) || []).length;
  if (h1 !== 1) err(p, `h1 trovati: ${h1} (deve essere 1)`);

  // Testi e menu
  const solotesto = html.replace(/<[^>]+>/g, ' ');
  for (const re of VIETATE) if (re.test(solotesto)) err(p, `refuso rimasto: ${re}`);
  const nav = /<nav\b[^>]*class="[^"]*menu[^"]*"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? '';
  for (const voce of MENU) if (!nav.includes(`>${voce}<`)) err(p, `voce di menu mancante: ${voce}`);

  if (CHECK_CHAT && !/id="chat-apri"/.test(html)) err(p, 'manca il pulsante della chat');
}

// Terza versione "Immersione": pagina speciale, senza testata e chat del sito
{
  const p = 'immersione';
  const file = path.join(DOCS, `${p}.html`);
  if (!fs.existsSync(file)) err(p, 'pagina mancante');
  else {
    const html = fs.readFileSync(file, 'utf8');
    const titolo = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim();
    const descr = /<meta name="description" content="([^"]*)"/.exec(html)?.[1]?.trim();
    if (!titolo || !/anteprima/i.test(titolo)) err(p, 'il <title> non dice che e\' un\'anteprima');
    else if (titoli.has(titolo)) err(p, `titolo uguale a ${titoli.get(titolo)}`);
    if (!descr || descrizioni.has(descr)) err(p, 'descrizione mancante o doppia');
    if (!/<meta name="robots" content="noindex, nofollow">/.test(html)) err(p, 'manca noindex');
    if (!html.includes(ETICHETTA)) err(p, 'manca l\'etichetta di anteprima');
    if ((html.match(/<h1\b/g) || []).length !== 1) err(p, 'deve avere un solo h1');
    for (const [, attr, val] of html.matchAll(/\s(href|src|poster)="([^"]*)"/g)) {
      if (/^(mailto:|tel:|#)/.test(val)) continue;
      if (esterno(val)) { if (attr !== 'href') err(p, `carica un file esterno: ${val}`); continue; }
      if (!esiste(val, file)) err(p, `${attr} non trovato: ${val}`);
    }
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
      const alt = /\salt="([^"]*)"/.exec(img)?.[1];
      if (!(/\srole="presentation"/.test(img) && alt === '') && (!alt || !alt.trim())) err(p, `immagine senza alt: ${img.slice(0, 80)}`);
    }
    const fondale = /class="menu-fondale"[^>]*>([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? '';
    for (const voce of MENU) if (!fondale.includes(`>${voce}<`)) err(p, `voce di menu mancante sul fondale: ${voce}`);
    if (/<script\b[^>]*\ssrc="(https?:)?\/\//i.test(html)) err(p, 'script esterno');
  }
}

// CSS: ogni url() deve esistere
const cssDir = path.join(DOCS, 'assets', 'css');
if (fs.existsSync(cssDir)) {
  for (const f of fs.readdirSync(cssDir)) {
    const file = path.join(cssDir, f);
    for (const [, u] of fs.readFileSync(file, 'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      if (u.startsWith('data:')) continue;
      if (esterno(u)) err(f, `url esterno nel CSS: ${u}`);
      else if (!esiste(u, file)) err(f, `url non trovato: ${u}`);
    }
  }
}

// Nota: su un sito di progetto GitHub Pages (utente.github.io/repo/) i motori ignorano questo file;
// la vera protezione e' il meta noindex controllato su ogni pagina. robots.txt serve col dominio proprio.
const robots = path.join(DOCS, 'robots.txt');
if (!fs.existsSync(robots) || !/User-agent: \*\s+Disallow: \//.test(fs.readFileSync(robots, 'utf8'))) {
  err('robots.txt', 'deve bloccare tutto');
}

if (errori.length) {
  for (const e of errori.slice(0, 60)) console.log('FAIL', e);
  console.log(`ERRORI: ${errori.length}`);
  process.exit(1);
}
console.log(`OK: ${PAGINE.length} pagine controllate`);
