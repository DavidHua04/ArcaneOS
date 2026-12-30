// 由 序列/ 下的 Markdown 和 研究/similarity.json 生成 网站/。用法：node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GR, DL, placeHoles } from './gore-layout.mjs';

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

const paths = fs.readdirSync(path.join(SRC, '路径')).filter(f => f.endsWith('.md')).map(file => {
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
    html: s.abilities.map(a => `<h2>${inline(a.name)}</h2>${a.costs.length ? `<p>代价：${a.costs.map(esc).join('、')}</p>` : ''}${render(a.body)}`).join('') || '<p>这条路还没有写。</p>',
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

const page = ({ title, depth = 0, cls, body }) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='15' fill='%231d2e36'/%3E%3Ccircle cx='16' cy='16' r='6' fill='%23ecbc4a'/%3E%3C/svg%3E">
<link rel="stylesheet" href="${'../'.repeat(depth)}style.css">
</head>
<body class="${cls}">
${body}
</body>
</html>
`;

const names = (list, depth) => list.map(q => `<a href="${depth ? '' : url('路径') + '/'}${url(q.name + '.html')}">${esc(q.name)}</a>`).join('、');
const redacted = depth => `<a class="redacted" href="${'../'.repeat(depth)}${url('数据删除.html')}" aria-label="尚未编写"><i></i>[数据删除]</a>`;
const ticks = p => `<span class="ticks" aria-hidden="true">${[...p.seqs].reverse().map(s => `<i${s.written ? ' class="on"' : ''}></i>`).join('')}</span>`;

function band(p, s) {
  const outer = s.n < 9 ? p.seqs[s.n + 1].with : [], left = outer.filter(q => !s.with.includes(q));
  const notes = [s.with.length ? '与' + names(s.with, 1) + '同路' : '', left.length ? '在这里和' + names(left, 1) + '分开' : ''].filter(Boolean);
  const abilities = s.abilities.map(a => {
    const [desc, ex] = a.body.split(/^应用实例：$/m);
    return `<section class="ability"><h3>${inline(a.name)}${a.costs.map(c => `<small>${esc(c)}</small>`).join('')}</h3>
${a.body ? render(desc) : redacted(1)}${ex ? `<div class="examples"><h4>应用实例</h4>${render(ex)}</div>` : ''}</section>`;
  }).join('\n');
  return `<section class="band" data-seq="${s.n}" id="s${s.n}"><div class="inner">
<header><p class="seq">序列${s.n}</p><h2>${s.name ? inline(s.name) : redacted(1)}</h2>${s.en ? `<p class="en" lang="en">${esc(s.en)}</p>` : ''}${s.form ? `<div class="form">${render(s.form.replace(/^> ?/gm, ''))}</div>` : ''}${notes.map(t => `<p class="fork">${t}</p>`).join('')}</header>
<div class="abilities">${abilities || (s.name ? redacted(1) : '')}</div></div></section>`;
}

function bands(p) {
  const out = [], blank = n => n >= 0 && !p.seqs[n].name && !p.seqs[n].abilities.length;
  for (let n = 9; n >= 0; n--) {
    let m = n;
    while (blank(n) && blank(m - 1)) m--;
    if (m < n) {
      const left = n < 9 ? p.seqs[n + 1].with : [];
      out.push(`<section class="band gap" data-seq="${n}"><div class="inner"><header><p class="seq">序列${n}至序列${m}</p>${left.length ? `<p class="fork">在这里和${names(left, 1)}分开</p>` : ''}</header><div class="abilities">${redacted(1)}</div></div></section>`);
      n = m;
    } else out.push(band(p, p.seqs[n]));
  }
  return out.join('\n');
}

const pathPage = p => page({
  title: p.name + '，序列', depth: 1, cls: 'path',
  body: `<header class="masthead"><div class="inner">
<nav><a href="../index.html#${encodeURIComponent(p.start.name)}">回到球面</a><a href="../设定.html">设定与目录</a></nav>
<div class="lead"><h1>${esc(p.name)}</h1>${p.concepts.length ? `<p class="concepts">核心概念：${p.concepts.map(esc).join('、')}</p>` : ''}${p.epigraph ? `<p class="epigraph">${inline(p.epigraph)}</p>` : ''}${p.intro ? `<div class="intro">${render(p.intro)}</div>` : ''}</div>
<a class="porthole" href="../index.html#${encodeURIComponent(p.start.name)}" aria-label="回到球面"><canvas data-hole="${esc(JSON.stringify({ name: p.start.name, seed: p.start.seed, depth: Math.min(9, depth(p)), gold: depth(p) === 10 }))}"></canvas></a>
${p.seqs.some(q => q.name) ? `<ol class="toc">${[...p.seqs].reverse().filter(q => q.name).map(q => `<li><a href="#s${q.n}"><b>${q.n}</b>${inline(q.name)}</a></li>`).join('')}</ol>` : ''}
</div></header>
<main>${bands(p)}</main>
${p.near.length ? `<footer class="colophon"><div class="inner"><h2>附近的路</h2><ul class="roads">${p.near.map(q => entry(q, 1)).join('')}</ul></div></footer>` : ''}
<script src="../../brush.js"></script>
<script src="../../well.js"></script>
<script src="../motifs.js"></script>
<script src="../porthole.js"></script>`,
});

const entry = (p, depth) => `<li><a href="${depth ? '' : url('路径') + '/'}${url(p.name + '.html')}">${esc(p.name)}</a><p>${p.concepts.map(esc).join('、')}</p>${ticks(p)}</li>`;

// 设定与目录：规则，和所有路的列表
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
    return `<div class="start"><h3>${Array.from({ length: 10 - n }, (_, i) => inline(g[0].seqs[9 - i].name)).join('、')}</h3><ul class="roads">${g.map(p => entry(p, 0)).join('')}</ul></div>`;
  }).join('\n')}</section>
<section class="roadbook"><h2>独自出发</h2><ul class="roads">${solo.map(p => entry(p, 0)).join('')}</ul></section>
</main>`,
  });
}

const inject = (file, data) => read(path.join(TPL, '序列', file)).replace('/*DATA*/', () => JSON.stringify(data).replace(/</g, '\\u003c'));

function sphere() {
  return inject('index.html', {
    GR, DL, near: similarity.threshold,
    gores: similarity.gores.map(g => [g.inner, g.next]),
    ang: starts.map(a => starts.map(b => angle(a, b))),
    starts: starts.map(({ roads, ...s }) => ({ ...s, roads: roads.map(p => p.name), ...(roads === tunnel?.start.roads && { tunnel: tunnel.file }) })),
  });
}

// 隧道书：目前只有君主和统帅这一对画了每一层
const TUNNEL = ['君主', '统帅'];
const tunnelRoads = TUNNEL.map(name => paths.find(p => p.name === name));
const tunnel = tunnelRoads.every(p => p && depth(p) === 10 && p.start === tunnelRoads[0].start) ? { file: TUNNEL.join('与') + '.html', start: tunnelRoads[0].start } : null;
const tunnelText = s => ({ name: esc(s.name), en: esc(s.en), html: s.abilities.map(a => `<h2>${inline(a.name)}</h2>${a.costs.length ? `<p>代价：${a.costs.map(esc).join('、')}</p>` : ''}${render(a.body.replace(/^应用实例：$/gm, ''))}`).join('') });

/* ---------- 写出 ---------- */

const write = (file, text) => fs.writeFileSync(path.join(OUT, file), text);
fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, '路径'), { recursive: true });
for (const file of ['brush.js', 'well.js']) fs.copyFileSync(path.join(TPL, file), path.join(SITE, file));
for (const file of ['gores.js', 'motifs.js', 'porthole.js', 'style.css', '数据删除.html']) fs.copyFileSync(path.join(TPL, '序列', file), path.join(OUT, file));
write('index.html', sphere());
write('设定.html', guide());
if (tunnel) {
  fs.copyFileSync(path.join(TPL, '序列', 'tunnel.js'), path.join(OUT, 'tunnel.js'));
  write(tunnel.file, inject('tunnel.html', Object.fromEntries(tunnelRoads.map(p => [p.name, Object.fromEntries(p.seqs.map(s => [s.n, tunnelText(s)]))]))));
}
for (const p of paths) write(path.join('路径', p.name + '.html'), pathPage(p));
console.log(`已生成 ${paths.length} 条路，${starts.length} 个洞口`);
