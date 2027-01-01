// 由 序列/ 下的 Markdown 和 研究/similarity.json 生成 网站/。用法：node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GR, DL, placeHoles } from './gore-layout.mjs';
import * as spells from './网站模板/咒术/pack.mjs';
import * as cells from './网站模板/收容物/pack.mjs';
import * as stands from './网站模板/替身/pack.mjs';
import * as crew from './网站模板/干员/pack.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, '序列');
const TPL = path.join(ROOT, '网站模板');
const SITE = path.join(ROOT, '网站');
const OUT = path.join(SITE, '序列');

const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
const url = (...p) => p.map(encodeURIComponent).join('/');

/* ---------- Markdown ---------- */

function render(text) {
  const out = [];
  let para = [], list = null, quote = null, table = null;
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(''))}</p>`);
    if (list) out.push(`<${list.tag}>${list.items.map(i => `<li>${i.map(inline).join('<br>')}</li>`).join('')}</${list.tag}>`);
    if (quote) out.push(`<blockquote>${render(quote.join('\n'))}</blockquote>`);
    if (table) {
      const row = (r, t) => `<tr>${r.map(c => `<${t}>${inline(c)}</${t}>`).join('')}</tr>`;
      out.push(`<table><thead>${row(table[0], 'th')}</thead><tbody>${table.slice(2).map(r => row(r, 'td')).join('')}</tbody></table>`);
    }
    para = []; list = null; quote = null; table = null;
  };
  for (const line of text.split('\n')) {
    let m;
    if ((m = line.match(/^>\s?(.*)$/))) { if (!quote) { flush(); quote = []; } quote.push(m[1]); }
    else if (!line.trim()) flush();
    else if (/^\|.*\|$/.test(line.trim())) { if (!table) { flush(); table = []; } table.push(line.trim().slice(1, -1).split('|').map(c => c.trim())); }
    else if ((m = line.match(/^(#{1,6})\s+(.*)$/))) { flush(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); }
    else if (/^(-{3,}|\*{3,})$/.test(line.trim())) { flush(); out.push('<hr>'); }
    else if ((m = line.match(/^(?:(\d+)\.|[-*])\s+(.*)$/))) {
      const tag = m[1] ? 'ol' : 'ul';
      if (!list || list.tag !== tag) { flush(); list = { tag, items: [] }; }
      list.items.push([m[2]]);
    }
    else if (list && /^\s+/.test(line)) list.items.at(-1).push(line.trim());
    else { if (list || quote || table) flush(); para.push(line.trim()); }
  }
  flush();
  return out.join('\n');
}

/* ---------- 读取路径 ---------- */

const paths = fs.readdirSync(path.join(SRC, '路径')).filter(f => f.endsWith('.md')).sort().map(file => {
  const [, front, body] = read(path.join(SRC, '路径', file)).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (!front) throw new Error(file + ' 缺少开头的 --- 信息');
  const meta = Object.fromEntries(front.split('\n').map(l => l.match(/^(.+?)[:：]\s*(.*)$/)?.slice(1)).filter(Boolean));
  const [intro, ...chunks] = body.split(/^## /m);
  const seqs = Array.from({ length: 10 }, (_, n) => ({ n, name: '', en: '', form: '', abilities: [], written: false }));
  for (const chunk of chunks) {
    const [head, ...rest] = chunk.split('\n');
    const m = head.match(/^序列(\d)\s*(.*?)(?:\s*[（(]([A-Za-z][^）)]*)[）)])?$/);
    if (!m) throw new Error(file + ' 里看不懂的标题：## ' + head);
    const s = seqs[m[1]];
    const [form, ...abs] = rest.join('\n').split(/^### /m);
    s.name = m[2]; s.en = m[3] ?? ''; s.form = form.trim();
    s.abilities = abs.map(a => {
      const [title, ...lines] = a.split('\n');
      return { name: title.replace(/〔.*?〕/g, '').trim(), costs: [...title.matchAll(/〔(.*?)〕/g)].map(x => x[1]), body: lines.join('\n').trim() };
    });
    s.written = s.abilities.some(a => a.body);
  }
  return { name: meta.名称 ?? file.slice(0, -3), concepts: (meta.概念 ?? '').split(/[、,，]/).map(x => x.trim()).filter(Boolean), epigraph: meta.题词 ?? '', intro: intro.trim(), seqs };
});

/* ---------- 分叉：从序列9起，名称与能力完全相同的序列是同一段路 ---------- */

for (const p of paths) {
  let key = '';
  for (let n = 9; n >= 0; n--) {
    const s = p.seqs[n];
    key += '/' + (s.written ? s.name + JSON.stringify(s.abilities) : p.name + n);
    s.key = key;
  }
}
for (const p of paths) for (const s of p.seqs) s.with = paths.filter(q => q !== p && q.seqs[s.n].key === s.key);

/* ---------- 起点：一个洞口，里面是所有从同一个序列9出发的路 ---------- */

const similarity = JSON.parse(read(path.join(ROOT, '研究', 'similarity.json')));
const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const depth = p => { let n = 0; for (let i = 9; i >= 0 && p.seqs[i].written; i--) n++; return n; };

const starts = [...Map.groupBy(paths, p => p.seqs[9].key).values()].map(roads => {
  const s = roads[0].seqs[9], name = s.name || roads[0].name, d = Math.max(...roads.map(depth)), n = roads.length;
  const sub = n > 1 ? roads.map(p => p.name).join('、') : d === 0 ? '还没有写' : roads[0].name === name ? '' : roads[0].name;
  return {
    name, roads, en: s.en, sub, depth: Math.min(9, d), gold: d === 10, seed: hash(name) % 9973,
    r: ([0, 70, 94, 108, 124][n] ?? 124) * (n > 1 || d > 1 ? 1 : .92), wide: Math.max(name.length * 34, sub.length * 26),
  };
});

const inGores = similarity.gores.flatMap(g => g.holes);
const missing = starts.filter(s => !inGores.includes(s.name)), gone = inGores.filter(name => !starts.some(s => s.name === name));
if (missing.length || gone.length) throw new Error(`夹角需要重算（新的：${missing.map(s => s.name).join('、') || '无'}；不在了的：${gone.join('、') || '无'}）。先运行 .venv/Scripts/python 研究/similarity.py`);

const angle = (a, b) => similarity.angles[similarity.names.indexOf(a.name)][similarity.names.indexOf(b.name)];
similarity.gores.forEach((gore, g) => {
  const holes = gore.holes.map(name => starts.find(s => s.name === name));
  for (const s of holes) s.g = g;
  placeHoles(holes, angle);
});

// 附近的路：先是同一个起点的，再按夹角从小到大
for (const s of starts) {
  const others = starts.filter(o => o !== s).sort((a, b) => angle(s, a) - angle(s, b)).flatMap(o => o.roads);
  for (const p of s.roads) { p.start = s; p.near = [...s.roads.filter(q => q !== p), ...others].slice(0, 6); }
}

/* ---------- 页面片段 ---------- */

const ICON = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='15' fill='%23113c68'/%3E%3Ccircle cx='16' cy='16' r='6' fill='%23d9a742'/%3E%3C/svg%3E">`;
const page = ({ title, cls, body }) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${ICON}
<link rel="stylesheet" href="style.css">
</head>
<body class="${cls}">
${body}
</body>
</html>
`;

const roadUrl = p => url('起点', p.start.name + '.html') + '#' + encodeURIComponent(p.name);
const ticks = p => `<span class="ticks" aria-hidden="true">${[...p.seqs].reverse().map(s => `<i${s.written ? ' class="on"' : ''}></i>`).join('')}</span>`;

/* ---------- 隧道：每个起点一页，每一层是一张纸 ---------- */

const REDACTED = `<a class="redacted" href="../${url('数据删除.html')}" aria-label="尚未编写"><i></i>[数据删除]</a>`;
const cost = a => a.costs.length ? `<p>代价：${a.costs.map(esc).join('、')}</p>` : '';
const abilities = s => (s.form ? render(s.form) : '') + s.abilities.map(a => `<h2>${inline(a.name)}</h2>${cost(a)}${a.body ? render(a.body.replace(/^应用实例：$/gm, '')) : `<p>${REDACTED}</p>`}`).join('');
// 每一层只写这一层自己的东西。整条路的介绍写在它的终点，以后怎么分叉都不用搬
const level = (p, s, own) => `<p class="seq">${own && s.n < 9 ? esc(p.name) + '，' : ''}序列${s.n}</p><h1>${inline(s.name)}</h1>${s.en ? `<p class="en" lang="en">${esc(s.en)}</p>` : ''}${abilities(s)}`;
const ending = p => `<div class="about">${p.concepts.length ? `<p>${esc(p.name)}的核心概念：${p.concepts.map(esc).join('、')}</p>` : ''}${p.epigraph ? `<p>${inline(p.epigraph)}</p>` : ''}${p.intro ? render(p.intro) : ''}<p>附近的路：${p.near.map(q => `<a href="${url(q.start.name + '.html')}#${encodeURIComponent(q.name)}">${esc(q.name)}</a>`).join('、')}</p></div>`;

function tunnel(start) {
  const nodes = [], known = new Map();
  const roads = start.roads.map(p => {
    const path = [];
    for (let n = 9; n >= 0; n--) {
      const s = p.seqs[n];
      if (known.has(s.key)) { path.push(known.get(s.key)); continue; }
      let html, node;
      if (s.written) {
        html = level(p, s, !s.with.length);
        node = { n, title: esc(s.name), where: '序列' + n };
      } else { // 连着没写的几层并成一张
        let m = n; while (m > 0 && !p.seqs[m - 1].written) m--;
        const where = m === n ? '序列' + n : `序列${n}至序列${m}`, named = p.seqs.slice(m, n + 1).reverse().filter(q => q.name);
        html = `<p class="seq">${esc(p.name)}，${where}</p><h1>${REDACTED}</h1>${named.map(q => `<p>序列${q.n}：${inline(q.name)}</p>`).join('')}`;
        node = { n, gap: true, title: '', where }; n = m;
      }
      if (n === 0) { html += ending(p); if (s.written) node.gold = true; }
      known.set(s.key, nodes.length); path.push(nodes.length); nodes.push({ ...node, html });
    }
    return { name: p.name, concepts: p.concepts, path };
  });
  const lord = start.name === '上司' ? '<script src="../plates-lord.js"></script>\n' : '';
  return read(path.join(TPL, '序列', 'tunnel.html')).replace('/*TITLE*/', () => esc(start.name + '，序列')).replace('/*BACK*/', () => encodeURIComponent(start.name)).replace('/*LORD*/', lord)
    .replace('/*DATA*/', () => JSON.stringify({ name: start.name, seed: start.seed, nodes, roads }).replace(/</g, '\\u003c'));
}

/* ---------- 设定与目录 ---------- */

const entry = p => `<li><a href="${roadUrl(p)}">${esc(p.name)}</a><p>${p.concepts.map(esc).join('、')}</p>${ticks(p)}</li>`;

function guide() {
  const [, ...rules] = read(path.join(SRC, '设定.md')).split(/^## /m);
  const forks = starts.filter(s => s.roads.length > 1).sort((a, b) => b.roads.length - a.roads.length);
  const solo = starts.filter(s => s.roads.length === 1).sort((a, b) => a.g - b.g || a.y - b.y).flatMap(s => s.roads);
  return page({
    title: '设定与目录，序列', cls: 'guide',
    body: `<header class="masthead"><div class="inner"><nav><a href="index.html">回到球面</a><a href="../../index.html">所有设定集</a></nav><h1>设定与目录</h1></div></header>
<main class="inner">
<section class="rules">${rules.map(r => { const [h, ...b] = r.split('\n'); return `<section><h2>${inline(h)}</h2><div class="prose">${render(b.join('\n').trim())}</div></section>`; }).join('\n')}</section>
<section class="roadbook"><h2>同一个起点</h2>
${forks.map(s => {
    const g = s.roads;
    let n = 9; while (n > 0 && g.every(p => p.seqs[n - 1].key === g[0].seqs[n - 1].key)) n--;
    return `<div class="start"><h3>${Array.from({ length: 10 - n }, (_, i) => inline(g[0].seqs[9 - i].name)).join('、')}</h3><ul class="roads">${g.map(p => entry(p)).join('')}</ul></div>`;
  }).join('\n')}</section>
<section class="roadbook"><h2>独自出发</h2><ul class="roads">${solo.map(p => entry(p)).join('')}</ul></section>
</main>`,
  });
}

/* ---------- 球面 ---------- */

function sphere() {
  const data = {
    GR, DL, near: similarity.threshold,
    gores: similarity.gores.map(g => [g.inner, g.next]),
    ang: starts.map(a => starts.map(b => angle(a, b))),
    starts: starts.map(({ roads, en, ...s }) => {
      const split = branches(roads), first = roads[0].seqs[9];
      return { ...s, roads: roads.map(p => p.name), html: level(roads[0], first), ...(split.length > 1 && { split }), ...(s.name === '上司' && { lord: true }) };
    }),
  };
  return read(path.join(TPL, '序列', 'index.html')).replace('/*DATA*/', () => JSON.stringify(data).replace(/</g, '\\u003c'));
}
// 序列9就分开的，每个洞口往里能看到多深
const branches = roads => [...Map.groupBy(roads, p => p.seqs[8].key).values()].map(g => { const d = Math.max(...g.map(depth)); return { depth: Math.min(9, d), gold: d === 10 }; });

/* ---------- 写出 ---------- */

const write = (file, text) => fs.writeFileSync(path.join(OUT, file), text);
fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, '起点'), { recursive: true });
for (const file of ['brush.js', 'well.js']) fs.copyFileSync(path.join(TPL, file), path.join(SITE, file));
for (const file of ['gores.js', 'tunnel.js', 'sheet.js', 'motifs.js', 'plates.js', 'plates-lord.js', 'style.css', '数据删除.html']) fs.copyFileSync(path.join(TPL, '序列', file), path.join(OUT, file));
write('index.html', sphere());
write('设定.html', guide());
for (const s of starts) write(path.join('起点', s.name + '.html'), tunnel(s));

/* ---------- 咒术：一面墙 ---------- */

fs.mkdirSync(path.join(SITE, '咒术'));
for (const file of ['index.html', 'glyphs.js', 'art.js', 'scenes.js', 'temple.js', 'wall.js']) fs.copyFileSync(path.join(TPL, '咒术', file), path.join(SITE, '咒术', file));
fs.writeFileSync(path.join(SITE, '咒术', 'data.js'), spells.data);

/* ---------- 收容物：地下的剖面 ---------- */

fs.mkdirSync(path.join(SITE, '收容物'));
for (const file of ['index.html', 'print.js', 'rooms.js', 'pit.js']) fs.copyFileSync(path.join(TPL, '收容物', file), path.join(SITE, '收容物', file));
fs.writeFileSync(path.join(SITE, '收容物', 'data.js'), cells.data);

/* ---------- 替身：一本漫画 ---------- */

fs.mkdirSync(path.join(SITE, '替身', '图'), { recursive: true });
for (const file of ['index.html', 'ink.js', 'stands.js', 'panels.js', 'book.js', 'play.js', 'plays.js']) fs.copyFileSync(path.join(TPL, '替身', file), path.join(SITE, '替身', file));
for (const file of stands.images) fs.copyFileSync(path.join(TPL, '替身', '图', file), path.join(SITE, '替身', '图', file));
fs.writeFileSync(path.join(SITE, '替身', 'data.js'), stands.data);

/* ---------- 干员：一张作战地图 ---------- */

fs.mkdirSync(path.join(SITE, '干员', '图'), { recursive: true });
for (const file of fs.readdirSync(path.join(TPL, '干员')).filter(f => /\.(js|html)$/.test(f))) fs.copyFileSync(path.join(TPL, '干员', file), path.join(SITE, '干员', file));
for (const file of crew.images) fs.copyFileSync(path.join(TPL, '干员', '图', file), path.join(SITE, '干员', '图', file));
fs.writeFileSync(path.join(SITE, '干员', 'data.js'), crew.data);

console.log(`已生成 ${paths.length} 条路，${starts.length} 个洞口`);
console.log(spells.report);
console.log(cells.report);
console.log(stands.report);
console.log(crew.report);
