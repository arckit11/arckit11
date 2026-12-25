import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';

const here = new URL('.', import.meta.url);
const read = async (f) => JSON.parse(await readFile(new URL(f, here)));
const cfg = await read('config.json');
const face = await read('face.json');
const data = existsSync(new URL('data/github.json', here)) ? await read('data/github.json') : null;

const themes = {
  dark: { card: '#0F0A18', border: '#2A1F40', text: '#F3EEFC', soft: '#A99BC0', accent: '#B794F6',
    sq: ['#1C1330', '#3B2370', '#5B32B0', '#8B5CF6', '#B794F6'],
    face: ['#1C1330', '#2E1B5C', '#46238C', '#6D3BD1', '#9566F2', '#C3A6FA', '#EFE7FF'] },
  light: { card: '#F8F5FF', border: '#E0D4F7', text: '#1A0F2E', soft: '#5F527A', accent: '#6D28D9',
    sq: ['#ECE4FB', '#D3C1F7', '#AD8CF0', '#7C3AED', '#4C1D95'],
    face: ['#ECE4FB', '#2A0F5E', '#43178F', '#6D28D9', '#9461EC', '#BFA0F5', '#DDCCFA'] },
};

const font = async (weight) => readFile(new URL(`../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${weight}-normal.woff2`, here));
const fonts = { 400: await font(400), 700: await font(700) };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sq = (x, y, s, fill, extra = '') => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${Math.max(2, s / 5)}" fill="${fill}"${extra}/>`;
const text = (x, y, s, { size = 22, fill, bold = false, anchor = 'start' }) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${bold ? 700 : 400}" text-anchor="${anchor}">${esc(s)}</text>`;
const at = (cls, delay, body) => `<g class="${cls}" style="animation-delay:${delay.toFixed(2)}s">${body}</g>`;

// Every card loops: build, hold, clear. Its resting state is the finished card.
const css = `
.pop{animation:pop 12s linear infinite backwards}
.drop{animation:drop 12s cubic-bezier(.3,.8,.4,1) infinite backwards}
.flip{transform-box:fill-box;transform-origin:center;animation:flip 12s ease-out infinite backwards}
.draw{transform-box:fill-box;transform-origin:top;animation:draw 12s linear infinite backwards}
.sweep{opacity:0;animation:sweep 12s linear infinite}
@keyframes pop{0%{opacity:0}4%,93%{opacity:1}96%,100%{opacity:0}}
@keyframes drop{0%{opacity:0;transform:translateY(-60px)}6%,93%{opacity:1;transform:none}96%,100%{opacity:0}}
@keyframes flip{0%{opacity:0;transform:scaleX(0)}5%,93%{opacity:1;transform:none}96%,100%{opacity:0;transform:scaleX(0)}}
@keyframes draw{0%{transform:scaleY(0)}20%,93%{transform:none}96%,100%{transform:scaleY(0)}}
@keyframes sweep{0%,22%{opacity:0}25%{opacity:.75}28%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

async function card(t, w, h, label, body) {
  // cut each font down to the letters this card uses
  const used = [...body.matchAll(/>([^<]+)<\/text>/g)].map((m) => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')).join('') || ' ';
  let faces = '';
  for (const weight of [400, 700]) {
    const b = await subsetFont(fonts[weight], used, { targetFormat: 'woff2' });
    faces += `@font-face{font-family:M;font-weight:${weight};src:url(data:font/woff2;base64,${b.toString('base64')}) format('woff2')}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>${faces}text{font-family:M,monospace}${css}</style>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="2"/>
${body}</svg>`;
}

const heading = (t, x, name, cmd) => sq(x, 30, 16, t.accent) + text(x + 28, 45, name, { size: 24, bold: true, fill: t.text }) +
  (cmd ? text(x + 40 + name.length * 14.5, 45, cmd, { size: 20, fill: t.soft }) : '');

const glyphs = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
};

function header(t) {
  let b = '';
  const bands = new Map();
  face.forEach((row, r) => row.forEach((v, c) => {
    const k = Math.floor((r + c) / 3);
    bands.set(k, (bands.get(k) ?? '') + sq(30 + c * 9, 30 + r * 9, 8, t.face[v]));
  }));
  for (const [k, body] of bands) b += at('pop', k * 0.05, body);

  const letters = [...cfg.name];
  const cols = letters.length * 6 + 1, cell = Math.min(20, Math.floor(820 / cols)), x0 = 430, y0 = 56;
  const lit = new Set();
  letters.forEach((ch, i) => {
    if (!glyphs[ch]) throw new Error(`No pixel letter for ${ch}; add it to glyphs`);
    glyphs[ch].forEach((row, r) => [...row].forEach((p, c) => { if (p === '1') lit.add(`${i * 6 + c + 1},${r + 1}`); }));
  });
  for (let c = 0; c < cols; c++) for (let r = 0; r < 9; r++) {
    const x = x0 + c * cell, y = y0 + r * cell;
    const noise = (c * 7 + r * 13 + c * r) % 11;
    b += sq(x, y, cell - 4, t.sq[0]);
    if (lit.has(`${c},${r}`)) b += at('pop', 0.8 + c * 0.05, sq(x, y, cell - 4, t.sq[3])) + at('sweep', c * 0.04, sq(x, y, cell - 4, t.sq[4]));
    else if (noise < 3) b += at('pop', noise * 0.15, sq(x, y, cell - 4, t.sq[1], ' opacity=".4"'));
  }
  b += text(x0, 298, cfg.role, { size: 30, bold: true, fill: t.text });
  b += sq(x0, 326, 14, t.accent) + text(x0 + 26, 340, cfg.location, { size: 22, fill: t.soft });
  return card(t, 1280, 420, `${cfg.fullName}, ${cfg.role}, ${cfg.location}`, b);
}

function about(t) {
  const n = cfg.about.length, h = 90 + n * 46;
  let b = heading(t, 30, 'about', 'git log --graph');
  b += `<rect class="draw" x="45" y="92" width="3" height="${(n - 1) * 46}" fill="${t.sq[3]}"/>`;
  cfg.about.forEach((a, i) => {
    const y = 92 + i * 46, hash = createHash('sha1').update(a.msg).digest('hex').slice(0, 7);
    let row = sq(38, y - 9, 18, i ? t.sq[3] : t.card, i ? '' : ` stroke="${t.accent}" stroke-width="3"`);
    row += text(80, y + 7, hash, { size: 20, fill: t.soft });
    let x = 190;
    if (!i) { row += text(x, y + 7, '(HEAD -> main)', { size: 20, bold: true, fill: t.accent }); x += 190; }
    row += text(x, y + 7, a.msg, { size: 20, fill: t.text }) + text(1250, y + 7, a.date, { size: 18, fill: t.soft, anchor: 'end' });
    b += at('pop', 0.3 + i * 0.45, row);
  });
  return card(t, 1280, h, `About: ${cfg.about.map((a) => a.msg).join('; ')}`, b);
}

const icon = (slug, x, y, size, fill) => {
  const i = icons[`si${slug[0].toUpperCase()}${slug.slice(1)}`];
  if (!i) return sq(x + 4, y + 4, size - 8, 'none', ` stroke="${fill}" stroke-width="3"`);
  return `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${fill}" d="${i.path}"/>`;
};

function stack(t) {
  const rows = Math.ceil(cfg.stack.length / 8), h = 80 + rows * 132;
  let b = heading(t, 30, 'stack', `ls ~/stack | wc -l  ${cfg.stack.length}`);
  cfg.stack.forEach(([name, slug], i) => {
    const x = 30 + (i % 8) * 154, y = 72 + Math.floor(i / 8) * 132;
    b += at('flip', 0.2 + i * 0.14, `<rect x="${x}" y="${y}" width="142" height="120" rx="10" fill="${t.sq[0]}"/>` +
      icon(slug, x + 47, y + 18, 48, t.accent) + text(x + 71, y + 100, name, { size: 17, fill: t.text, anchor: 'middle' }));
  });
  return card(t, 1280, h, `Tech stack: ${cfg.stack.map((s) => s[0]).join(', ')}`, b);
}

function stats(t, d) {
  const items = [['commits', d.commits], ['PRs', d.prs], ['issues', d.issues], ['stars', d.stars], ['public repos', d.repos]].filter(([, v]) => v > 0);
  const max = Math.log(1 + Math.max(...items.map((i) => i[1]), 1));
  let b = heading(t, 24, 'stats') + text(606, 45, 'past year', { size: 17, fill: t.soft, anchor: 'end' });
  items.forEach(([name, v], i) => {
    // columns stay centred however many there are
    const x = 287 + (i - (items.length - 1) / 2) * (items.length < 3 ? 180 : 116), blocks = v ? Math.max(1, Math.round((Math.log(1 + v) / max) * 8)) : 0;
    for (let k = 0; k < blocks; k++) b += at('drop', 0.3 + i * 0.2 + k * 0.1, sq(x + 17, 304 - k * 26, 22, t.sq[Math.min(4, 1 + Math.floor(k / 2))]));
    b += at('pop', 1.4 + i * 0.2, text(x + 28, 304 - Math.max(blocks - 1, 0) * 26 - 10, v, { size: 22, bold: true, fill: t.text, anchor: 'middle' }));
    b += text(x + 28, 354, name, { size: 17, fill: t.soft, anchor: 'middle' });
  });
  if (d.sample) b += text(315, 74, 'Sample data', { size: 15, fill: t.accent, anchor: 'middle' });
  return card(t, 630, 380, `GitHub stats: ${items.map(([n, v]) => `${v} ${n}`).join(', ')}`, b);
}

function languages(t, d) {
  const all = Object.entries(d.languages).sort((a, b) => b[1] - a[1]);
  const sum = all.reduce((n, [, v]) => n + v, 0) || 1;
  const top = all.slice(0, 4).map(([n, v]) => [n, (v / sum) * 100]);
  if (all.length > 4) top.push(['Other', 100 - top.reduce((n, [, v]) => n + v, 0)]);
  const shades = [t.sq[4], t.sq[3], t.sq[2], t.soft, t.sq[1]];
  // largest remainder, so the squares add up to exactly 100
  const counts = top.map(([, v]) => Math.floor(v));
  top.map(([, v], i) => [v % 1, i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - counts.reduce((a, b) => a + b, 0)).forEach(([, i]) => counts[i]++);
  const cells = counts.flatMap((n, i) => Array(n).fill(shades[i]));
  let b = heading(t, 24, 'languages') + text(606, 45, 'notebooks, markup excluded', { size: 15, fill: t.soft, anchor: 'end' });
  for (let i = 0; i < 100; i++) b += at('pop', 0.3 + i * 0.025, sq(30 + (i % 10) * 28, 76 + Math.floor(i / 10) * 28, 24, cells[i] ?? t.sq[0]));
  top.forEach(([name, v], i) => {
    const y = 100 + i * 48;
    b += sq(340, y - 16, 20, shades[i]) + text(374, y, name, { size: 19, fill: t.text }) + text(606, y, `${Math.round(v)}%`, { size: 19, fill: t.soft, anchor: 'end' });
  });
  if (d.sample) b += text(315, 370, 'Sample data', { size: 15, fill: t.accent, anchor: 'middle' });
  return card(t, 630, 380, `Languages: ${top.map(([n, v]) => `${n} ${Math.round(v)}%`).join(', ')}`, b);
}

function streak(t, d) {
  let best = [0, 0], run = 0, start = 0, current = 0;
  d.days.forEach(([, n], i) => {
    if (n) { if (!run) start = i; run++; if (run > best[1]) best = [start, run]; } else run = 0;
  });
  for (let i = d.days.length - 1; i >= 0; i--) {
    if (d.days[i][1]) current++; else if (i !== d.days.length - 1) break;
  }
  const fmt = (i) => new Date(`${d.days[i][0]}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const max = Math.max(...d.days.map((x) => x[1]), 1);
  const offset = new Date(`${d.days[0][0]}T00:00:00Z`).getUTCDay();
  let b = heading(t, 30, 'streak', 'the past year');
  d.days.forEach(([, n], i) => {
    const c = Math.floor((i + offset) / 7), r = (i + offset) % 7, x = 30 + c * 17, y = 76 + r * 17;
    const level = n ? Math.min(4, Math.ceil((n / max) * 4)) : 0;
    b += at('pop', c * 0.03, sq(x, y, 14, t.sq[level]));
    if (i >= best[0] && i < best[0] + best[1]) b += at('pop', 2 + (i - best[0]) * 0.15, sq(x, y, 14, 'none', ` stroke="${t.text}" stroke-width="2"`));
  });
  const facts = [[d.total, 'contributions'], [`${current} days`, 'current streak'], [`${best[1]} days`, best[1] ? `longest: ${fmt(best[0])} to ${fmt(best[0] + best[1] - 1)}` : 'longest streak']];
  facts.forEach(([v, k], i) => {
    b += text(970, 90 + i * 56, v, { size: 30, bold: true, fill: t.accent }) + text(970, 112 + i * 56, k, { size: 15, fill: t.soft });
  });
  if (d.sample) b += text(640, 228, 'Sample data', { size: 15, fill: t.accent, anchor: 'middle' });
  return card(t, 1280, 250, `${d.total} contributions in the past year, longest streak ${best[1]} days`, b);
}

const projectsHeading = (t) => card(t, 1280, 76, 'Best projects', heading(t, 30, 'projects', `the ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][cfg.projects.length]} I would show first`));

function project(t, p) {
  const big = p.featured || p.wide, w = big ? 1280 : 630, h = big ? 220 : 230;
  let b = sq(30, 34, 18, t.accent) + text(60, 51, p.name, { size: 28, bold: true, fill: t.text });
  if (p.featured) b += text(1250, 50, 'featured', { size: 17, fill: t.accent, anchor: 'end' });
  p.lines.forEach((l, i) => { b += at('pop', 0.4 + i * 0.25, text(30, 96 + i * 30, l, { size: big ? 21 : 20, fill: t.soft })); });
  let x = 30;
  p.tags.forEach((tag, i) => {
    const wt = tag.length * 10 + 26;
    b += at('flip', 1 + i * 0.15, `<rect x="${x}" y="${h - 72}" width="${wt}" height="34" rx="6" fill="${t.sq[0]}"/>` + text(x + wt / 2, h - 50, tag, { size: 16, fill: t.text, anchor: 'middle' }));
    x += wt + 10;
  });
  const room = Math.max(108, p.language.length * 10.3 + 26);
  b += sq(w - room - 22, h - 63, 14, t.sq[3]) + text(w - room, h - 50, p.language, { size: 17, fill: t.soft });
  if (big) for (let c = 0; c < 9; c++) for (let r = 0; r < 4; r++)
    b += at('pop', (c + r) * 0.12, sq(1070 + c * 20, 78 + r * 20, 16, t.sq[(c * 3 + r * 5) % 5]));
  return card(t, w, h, `${p.name}: ${p.lines.join(' ')}`, b);
}

function link(t, name) {
  const marks = {
    Portfolio: [0, 1, 2, 3].map((i) => sq(62 + (i % 2) * 15, 27 + Math.floor(i / 2) * 15, 12, t.accent)).join(''),
    GitHub: icon('github', 60, 26, 30, t.accent),
    LinkedIn: sq(61, 27, 29, t.accent) + text(75.5, 49, 'in', { size: 19, bold: true, fill: t.card, anchor: 'middle' }),
    Email: `<g fill="none" stroke="${t.accent}" stroke-width="3"><rect x="60" y="30" width="32" height="23" rx="3"/><path d="M61 32l15 12 15-12"/></g>`,
  };
  return card(t, 300, 82, name, at('pop', 0.3, marks[name]) + text(112, 49, name, { size: 22, bold: true, fill: t.text }));
}

function footer(t) {
  let b = text(30, 48, '$ git push origin main', { size: 20, fill: t.text });
  for (let i = 0; i < 32; i++) b += sq(330 + i * 20, 32, 16, t.sq[0]) + at('pop', 0.5 + i * 0.09, sq(330 + i * 20, 32, 16, t.sq[3]));
  b += at('pop', 3.6, text(1250, 48, 'Everything up-to-date', { size: 20, fill: t.accent, anchor: 'end' }));
  return card(t, 1280, 80, 'git push origin main. Everything up-to-date', b);
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const cards = { header, about, 'projects-heading': projectsHeading, stack, footer };
for (const p of cfg.projects) cards[`project-${slug(p.name)}`] = (t) => project(t, p);
for (const [name] of cfg.links) cards[`link-${slug(name)}`] = (t) => link(t, name);
// Number cards are drawn only from real data, so nothing made up is ever shown.
if (data) Object.assign(cards, { stats: (t) => stats(t, data), languages: (t) => languages(t, data), streak: (t) => streak(t, data) });

await mkdir(new URL('cards/', here), { recursive: true });
for (const [name, draw] of Object.entries(cards))
  for (const [mode, t] of Object.entries(themes))
    await writeFile(new URL(`cards/${name}-${mode}.svg`, here), await draw(t));

const pic = (name, alt, width) => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" alt="${esc(alt)}" width="${width}"></picture>`;
const projectLink = (p, width) => `<a href="https://github.com/${cfg.username}/${p.repo}">${pic(`project-${slug(p.name)}`, `${p.name}: ${p.lines.join(' ')}`, width)}</a>`;
// full-width cards first, the rest two to a row
const wide = cfg.projects.filter((p) => p.featured || p.wide), rest = cfg.projects.filter((p) => !p.featured && !p.wide);
const block = (...lines) => `<p align="center">\n${lines.join('\n')}\n</p>`;

const parts = [
  block(pic('header', `${cfg.fullName}, ${cfg.role}, ${cfg.location}`, '100%')),
  `<p align="center">\n${cfg.intro.map(esc).join('<br>\n')}\n</p>`,
  block(...cfg.links.map(([name, url]) => `<a href="${url}">${pic(`link-${slug(name)}`, name, '23%')}</a>`)),
  block(pic('projects-heading', 'Best projects', '100%')),
  ...wide.map((p) => block(projectLink(p, '100%'))),
  block(...rest.map((p) => projectLink(p, '49%'))),
  block(pic('stack', `Tech stack: ${cfg.stack.map((s) => s[0]).join(', ')}`, '100%')),
  block(pic('about', `About: ${cfg.about.map((a) => a.msg).join('; ')}`, '100%')),
  data && block(pic('stats', 'GitHub stats for the past year', '49%'), pic('languages', 'Share of code by language', '49%')),
  data && block(pic('streak', 'Contributions and longest streak in the past year', '100%')),
  block(pic('footer', 'Everything up-to-date', '100%')),
];
await writeFile(new URL('../README.md', here), parts.filter(Boolean).join('\n\n') + '\n');
console.log(`Drew ${Object.keys(cards).length} cards, ${data ? 'with' : 'without'} GitHub numbers`);
