// node build.mjs [kimeneti mappa]   → alapértelmezés: docs/
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { site, credit } from './content/site.mjs';
const out = process.argv[2] ?? 'docs';
const L = [];
for (const l of site.languages) L.push((await import(`./content/${l}.mjs`)).default);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const size = f => { // JPEG szélesség és magasság
  const b = readFileSync(`static/img/${f}.jpg`); let i = 2;
  while (i < b.length) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n; }
};
const dir = t => (t === L[0] ? '' : t.lang + '/');
const mark = '<svg class="mark" viewBox="0 0 92 110" aria-hidden="true"><path d="M0 0h34v34H0zM38 0h54v34H38zM0 38h34v34H0zM0 76h34v34H0z" fill="currentColor"/><path class="hot" d="M38 38h34v34H38z"/></svg>';
const plan = alt => {
  const tiles = (x, y, c, r, s) => Array.from({ length: c * r }, (_, i) => `<path d="M${x + (i % c) * s} ${y + (i / c | 0) * s}h${s}v${s}h-${s}z"/>`).join('');
  return `<svg class="plan" viewBox="0 0 560 520" role="img" aria-label="${esc(alt)}"><g fill="none" stroke="currentColor" stroke-width="2">${tiles(170, 60, 4, 4, 55)}${tiles(115, 280, 1, 3, 55)}${tiles(390, 280, 1, 3, 55)}<path d="M170 280h220v165H170z"/><path class="fire" d="M200 305h160v115H200z"/><path d="M95 445h370v22H95zM158 48h244v12H158z"/></g><g stroke="currentColor" stroke-width="1" fill="none"><path d="M40 467h460M20 48h125M20 467h65M34 48v419M95 480v30M465 480v30M95 498h370M28 54l12-12M28 473l12-12M89 504l12-12M459 504l12-12"/></g></svg>`;
};
// Rajzok, amíg a fotók nincsenek engedélyezve (site.photos: false)
const FL = 'M0 0c-26-12-22-42-4-66 2 18 14 20 16 4 16 22 16 50-12 62z', FI = 'M1 0c-13-8-11-24 0-38 11 14 13 30 0 38z';
const flames = a => a.map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${FL}" fill="#e8792b"/><path d="${FI}" fill="#ffd27a"/></g>`).join('');
const grid = (x, y, c, r, w, h, a, b) => Array.from({ length: c * r }, (_, i) => `<path d="M${x + (i % c) * w + 1} ${y + (i / c | 0) * h + 1}h${w - 2}v${h - 2}h${2 - w}z" fill="${(i % c * 2 + (i / c | 0) * 3) % 5 ? a : b}"/>`).join('');
const scenes = {
  // alacsony kályha hosszú tűztérrel
  fireplace: `<path fill="#d3d6d8" d="M0 0h1280v680H0z"/><path fill="#8d9296" d="M0 600h1280v80H0z"/><path fill="#bfc4c7" d="M854 0h34v250h-34zM1068 250h34v280h-34z"/><path fill="#d9dcde" d="M426 0h428v250H426zM212 250h856v280H212z"/>${grid(426, 0, 4, 3, 107, 83.3, '#fff', '#eef0f1')}${grid(212, 250, 8, 3, 107, 93.3, '#fff', '#eef0f1')}<path fill="#16181a" d="M426 300h428v180H426z"/>${flames([[500, 478, 1.1], [552, 478, 1.6], [604, 478, 1.2], [656, 478, 2], [710, 478, 1.3], [760, 478, 1.6], [804, 478, .9]])}<path fill="#24282b" d="M120 530h1040v28H120z"/><path fill="#5d6266" d="M150 558h980v42H150z"/>`,
  // magas cserépkályha padkával
  stove: `<path fill="#eef0f1" d="M0 0h1280v680H0z"/><path fill="#c4c8cb" d="M0 610h1280v70H0z"/><path fill="#d3d6d8" d="M760 60h36v550h-36z"/><path fill="#111315" d="M500 60h260v510H500zM300 440h200v130H300zM480 40h300v20H480z"/>${grid(500, 60, 4, 8, 65, 63.75, '#33383c', '#43494e')}${grid(300, 460, 3, 1, 66.6, 110, '#33383c', '#43494e')}<path fill="#a9805a" d="M285 436h215v24H285z"/><path fill="#d7301f" d="M548 300h164v196H548z"/><path fill="#16181a" d="M560 312h140v172H560z"/>${flames([[596, 482, 1.1], [662, 482, 1.2], [630, 482, 1.9]])}<path fill="#111315" d="M270 570h530v40H270z"/>`,
  // csempefal, egy csempe kiemelve
  care: `<path fill="#8d9296" d="M0 0h1280v680H0z"/>${grid(0, 0, 8, 5, 160, 136, '#fff', '#e4e7e8')}<path fill="#24282b" d="M641 273h158v134H641z"/><path fill="#5d6266" d="M700 330h158v134H700z"/><path fill="#d7301f" d="M686 312h158v134H686z"/>`,
};
const sceneOf = { 'kekeszold-lepcso': 'fireplace', 'feher-sarkos': 'fireplace', 'szurke-sipos': 'fireplace', 'zold-mazas': 'stove', 'telikert-zold': 'stove', 'zold-nappali': 'stove', 'kek-viragos': 'care', 'kek-viragos-reszlet': 'care' };
const drawing = f => `<figure class="draw"><svg viewBox="0 0 1280 680" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${scenes[sceneOf[f]]}</svg></figure>`;
// Bizalmi pecsétek: saját állítások, nem külső díjak
let bid = 0;
export const badge = ([shape, big, small, top, bottom]) => {
  const id = 'b' + ++bid, P = (r, a) => `${(120 + r * Math.cos(a)).toFixed(1)} ${(120 + r * Math.sin(a)).toFixed(1)}`;
  const n = 36, scallop = Array.from({ length: n * 2 }, (_, i) => P(i % 2 ? 109 : 118, i * Math.PI / n)).join('L');
  const [bg, fg, ac] = { seal: ['#d7301f', '#fff', '#fff'], ring: ['#111315', '#fff', '#d7301f'], tile: ['#fff', '#111315', '#d7301f'] }[shape];
  const base = { seal: `<path d="M${scallop}z" fill="${bg}"/>`,
    ring: `<circle cx="120" cy="120" r="118" fill="${bg}"/><circle cx="120" cy="120" r="111" fill="none" stroke="${fg}" stroke-width="2"/>`,
    tile: `<circle cx="120" cy="120" r="115" fill="${bg}" stroke="${fg}" stroke-width="6"/>` }[shape];
  const mark = (x, y, s, c, hot) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0h34v34H0zM38 0h54v34H38zM0 38h34v34H0zM0 76h34v34H0z" fill="${c}"/><path d="M38 38h34v34H38z" fill="${hot}"/></g>`;
  const dot = x => `<path d="M${x - 4} 116h8v8h-8z" fill="${ac}"/>`;
  return `<svg class="badge" viewBox="0 0 240 240" role="img" aria-label="${esc(`${big} ${small}`)}" font-family="'Inter Tight',system-ui,sans-serif"><defs><path id="${id}t" d="M32 120a88 88 0 0 1 176 0"/><path id="${id}b" d="M22 120a98 98 0 0 0 196 0"/></defs>${base}<circle cx="120" cy="120" r="76" fill="none" stroke="${fg}" stroke-width="2"/><g fill="${fg}" text-anchor="middle"><g font-size="14.5" font-weight="600" letter-spacing=".3"><text><textPath href="#${id}t" startOffset="50%">${esc(top)}</textPath></text><text><textPath href="#${id}b" startOffset="50%">${esc(bottom)}</textPath></text></g><text x="120" y="138" font-size="50" font-weight="700" letter-spacing="-2">${esc(big)}</text><text x="120" y="162" font-size="20" font-weight="600" letter-spacing="-.3">${esc(small)}</text></g>${dot(27)}${dot(213)}${mark(109.5, 62, .23, fg, shape === 'seal' ? '#111315' : '#d7301f')}</svg>`;
};
function render(t) {
  const up = t === L[0] ? '' : '../', u = t.ui;
  const href = k => t.pages[k] + '.html';
  const img = (f, alt, eager, sizes = '(min-width:800px) 50vw, 100vw') => { const [w, h] = size(f), [kw] = size(f + '-k'); return `<img src="${up}img/${f}.jpg" srcset="${up}img/${f}-k.jpg ${kw}w, ${up}img/${f}.jpg ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`; };
  const fig = (f, alt, cap = '', eager, sizes) => !site.photos ? drawing(f) : `<figure>${img(f, alt, eager, sizes)}<figcaption>${cap ? `<span>${esc(cap)}</span>` : ''}<small>${esc(u.photo)}: ${credit[f]}</small></figcaption></figure>`;
  const ref = (f, cap) => { const [w, h] = size('ref/' + f); return `<figure><img src="${up}img/ref/${f}.jpg" width="${w}" height="${h}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`; };
  const refCap = Object.fromEntries(t.refs.groups.flatMap(([, g]) => g));
  const badges = `<section class="wrap badges"><h2>${t.home.badgesTitle}</h2><ul>${t.home.badges.map(b => `<li>${badge(b)}<p>${b[5]}</p></li>`).join('')}</ul></section>`;
  const band = `<section class="band"><div class="wrap split"><h2>${u.band}</h2><div><p>${u.bandText}</p><a class="btn inv" href="${href('contact')}">${u.cta}</a></div></div></section>`;
  const process = `<section class="wrap"><h2>${t.process.title}</h2><ol class="steps">${t.process.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>`;
  const head = p => `<section class="wrap split top"><h1>${p.h1}</h1><p class="lead">${p.lead}</p></section>`;
  const service = p => `${head(p)}<div class="wide">${fig(p.img, p.alt, '', true, '100vw')}</div>`;
  const facts = p => `<section class="wrap"><dl class="facts">${p.facts.map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('')}</dl></section>`;
  const faq = p => `<section class="grey"><div class="wrap split"><h2>${u.faq}</h2><div class="faq">${p.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>`;
  const val = v => v ? esc(v) : `<span class="tbd">${u.tbd}</span>`;
  const h = t.home, c = t.contact, a = t.about, r = t.care, f = c.form;
  const body = {
    home: `<section class="wrap split top hero"><h1>${h.h1}</h1><div><p class="lead">${h.lead}</p><a class="btn" href="${href('contact')}">${u.cta}</a></div></section>
<div class="wide">${fig('kekeszold-lepcso', h.heroAlt, '', true, '100vw')}</div>
${badges}
<section class="wrap"><h2>${h.servicesTitle}</h2><div class="cards">${h.services.map(([k, i, n, d, alt]) => `<article>${fig(i, alt, '', false, '(min-width:800px) 33vw, 100vw')}<h3><a href="${href(k)}">${n}</a></h3><p>${d}</p></article>`).join('')}</div></section>
<section class="black"><div class="wrap split"><h2>${h.heritageTitle}</h2><div><p class="lead">${h.heritage}</p><a class="link" href="${href('about')}">${t.nav.about}</a></div></div></section>
<section class="wrap"><div class="row"><h2>${h.refsTitle}</h2><a class="link" href="${href('refs')}">${h.refsLink}</a></div><div class="gallery refs">${h.refs.map(f => ref(f, refCap[f])).join('')}</div></section>
<section class="wrap split mid">${plan(h.planAlt)}<div><h2>${h.planTitle}</h2><p class="lead">${h.plan}</p></div></section>
<div class="grey">${process}</div>${band}`,
    stove: service(t.stove) + facts(t.stove) + faq(t.stove) + process + band,
    fireplace: service(t.fireplace) + facts(t.fireplace) + faq(t.fireplace) + process + band,
    care: `${service(r)}<section class="wrap"><div class="pairs">${r.sections.map(([x, y]) => `<div><h2>${x}</h2><p>${y}</p></div>`).join('')}</div></section><section class="grey"><div class="wrap split"><h2>${r.signsTitle}</h2><div><ul class="signs">${r.signs.map(s => `<li>${s}</li>`).join('')}</ul><p class="warn">${r.warn}</p></div></div></section>${band}`,
    refs: `${head(t.refs)}${t.refs.groups.map(([n, g]) => `<section class="wrap"><h2>${n}</h2><div class="gallery refs">${g.map(([f, c]) => ref(f, c)).join('')}</div></section>`).join('')}${band}`,
    styles: `${head(t.styles)}${t.styles.groups.map(([n, g]) => `<section class="wrap"><h2>${n}</h2><div class="gallery">${g.map(([i, cap]) => fig(i, cap, cap, false, '(min-width:800px) 33vw, 100vw')).join('')}</div></section>`).join('')}${band}`,
    about: `${head(a)}<div class="wide">${fig(a.img, a.alt, '', true, '100vw')}</div><section class="wrap split"><span></span><div class="text">${a.body.map(p => `<p>${p}</p>`).join('')}</div></section>${badges}<section class="grey"><div class="wrap"><h2>${a.valuesTitle}</h2><div class="pairs">${a.values.map(([x, y]) => `<div><h3>${x}</h3><p>${y}</p></div>`).join('')}</div></div></section>${band}`,
    contact: `${head(c)}<section class="wrap split"><div class="places">${site.contacts.map(p => `<div><h2>${c.places[p.key]}</h2><dl><dt>${u.phone}</dt><dd>${p.phone ? `<a href="tel:${esc(p.phone.replace(/\s/g, ''))}">${esc(p.phone)}</a>` : val()}</dd><dt>${u.email}</dt><dd>${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : val()}</dd><dt>${u.city}</dt><dd>${val(p.city)}</dd></dl></div>`).join('')}</div>
<form id="consult" data-to="${esc(site.formEmail)}" data-subject="${esc(f.subject)}"><label for="f-name">${f.name}</label><input id="f-name" autocomplete="name" required><label for="f-reach">${f.reach}</label><input id="f-reach" required><label for="f-place">${f.place}</label><input id="f-place"><label for="f-topic">${f.topic}</label><select id="f-topic">${f.topics.map(o => `<option>${o}</option>`).join('')}</select><label for="f-msg">${f.msg}</label><textarea id="f-msg" rows="5"></textarea><button class="btn">${f.send}</button><p id="f-note" role="status" data-off="${esc(f.off)}" data-opened="${esc(f.opened)}">${site.formEmail ? f.note : f.off}</p></form></section>`,
    imprint: `${head({ h1: t.imprint.h1, lead: '' })}<section class="wrap"><dl class="rows">${t.imprint.rows.map(x => `<div><dt>${x}</dt><dd>${val()}</dd></div>`).join('')}<div><dt>${t.imprint.host[0]}</dt><dd>${t.imprint.host[1]}</dd></div></dl></section>`,
    privacy: `${head({ h1: t.privacy.h1, lead: '' })}<section class="wrap text">${t.privacy.body.map(p => `<p>${p}</p>`).join('')}</section>`,
  };
  for (const [k, slug] of Object.entries(t.pages)) {
    if (k === 'styles' && !site.photos) continue; // képgaléria csak fotókkal
    const m = t[k], url = x => `https://${site.domain}/${dir(x)}${x.pages[k] === 'index' ? '' : x.pages[k] + '.html'}`;
    const alt = L.length > 1 ? L.map(x => `<link rel="alternate" hreflang="${x.lang}" href="${url(x)}">`).join('') : '';
    const langs = L.length > 1 ? `<nav class="langs" aria-label="${u.langNav}">${L.map(x => `<a href="${up}${dir(x)}${x.pages[k]}.html" lang="${x.lang}"${x === t ? ' aria-current="true"' : ''}>${x.label}</a>`).join('')}</nav>` : '';
    const links = Object.entries(t.nav).filter(([n]) => site.photos || n !== 'styles').map(([n, l]) => `<a href="${href(n)}"${n === k ? ' aria-current="page"' : ''}${n === 'contact' ? ' class="btn dark"' : ''}>${l}</a>`).join('');
    const footLinks = Object.entries({ ...t.nav, imprint: u.imprint, privacy: u.privacy }).filter(([n]) => site.photos || n !== 'styles').map(([n, l]) => `<li><a href="${href(n)}"${n === k ? ' aria-current="page"' : ''}>${l}</a></li>`).join('');
    writeFileSync(`${out}/${dir(t)}${slug}.html`, `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<title>${esc(m.title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(m.desc)}">
${site.draft ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${url(t)}">${alt}
<meta property="og:title" content="${esc(m.title)}"><meta property="og:description" content="${esc(m.desc)}"><meta property="og:type" content="website">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}site.css">
</head>
<body>
<a class="skip" href="#main">${u.skip}</a>
<header><div class="wrap bar"><a class="logo" href="${href('home')}">${mark}<span>falkofen</span></a><nav class="links" aria-label="${u.mainNav}">${links}</nav><details class="menu"><summary>${u.menu}</summary><nav aria-label="${u.mainNav}">${links}</nav></details></div></header>
<main id="main">
${body[k]}
</main>
<footer><div class="wrap split"><div><a class="logo" href="${href('home')}">${mark}<span>falkofen</span></a><p>${u.footer}</p>${langs}</div><nav aria-label="${u.footNav}"><ul class="foot">${footLinks}</ul></nav></div></footer>
<script src="${up}site.js"></script>
</body>
</html>
`);
  }
}
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
cpSync('static', out, { recursive: true, filter: f => site.photos || !/static[\\/]img[\\/][^\\/]+\.jpg$/.test(f) });
for (const t of L) { if (dir(t)) mkdirSync(`${out}/${dir(t)}`); render(t); }
writeFileSync(`${out}/CNAME`, site.domain + '\n'); writeFileSync(`${out}/.nojekyll`, '');
