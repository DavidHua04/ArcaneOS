// 读 收容物/*.md，写成 网站/收容物/data.js。由根目录的 build.mjs 调用
import fs from 'node:fs';
const dir = new URL('../../收容物/', import.meta.url), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const span = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/([。：])<\/b> /g, '$1</b>').replace(/`(.+?)`/g, '$1');
function html(text) {
  const out = []; let list = null, kind = '', rows = null;
  const close = () => { if (list) out.push(`<${kind}>` + list.join('') + `</${kind}>`); if (rows) out.push('<table>' + rows.map((r, i) => '<tr>' + r.map(c => i ? `<td>${span(c)}</td>` : `<th>${span(c)}</th>`).join('') + '</tr>').join('') + '</table>'); list = rows = null; };
  for (const raw of text.split('\n')) {
    const l = raw.trim(), item = /^(?:\d+\.|-)\s+(.+)$/.exec(l), quote = /^>\s?(.*)$/.exec(l), want = /^\d/.test(l) ? 'ol' : 'ul';
    if (/^\|.*\|$/.test(l)) { if (list) close(); if (!/^[|\s:-]+$/.test(l)) (rows ??= []).push(l.slice(1, -1).split('|').map(c => c.trim())); continue; }
    if (!item || rows || list && kind !== want) close();
    if (/^#\s/.test(l)) continue; // 大标题就是文件名，房间里已经有了
    if (item) { kind = want; (list ??= []).push('<li>' + span(item[1]) + '</li>'); } else if (quote) { if (quote[1]) out.push('<blockquote>' + span(quote[1]) + '</blockquote>'); } else if (/^##\s/.test(l)) out.push('<h3>' + span(l.slice(3)) + '</h3>'); else if (/^###/.test(l)) out.push('<h4>' + span(l.replace(/^#+\s*/, '')) + '</h4>'); else if (/^\*\*[^*]+\*\*$/.test(l)) out.push('<h4>' + span(l.slice(2, -2)) + '</h4>'); else if (l && !/^-+$/.test(l)) out.push('<p>' + span(l) + '</p>');
  }
  close(); return out.join('');
}
const items = {}; for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) items[f.replace(/\.md$/, '')] = fs.readFileSync(new URL(f, dir), 'utf8').replace(/\r/g, '');
// 序列：每个小节一层，正好十层；末尾那段“说明”不上网页
const [head, ...rest] = items['序列'].replace(/\n说明：[\s\S]*$/, '').split(/^#{2,3} /m), parts = rest.map(p => { const [title, ...b] = p.split('\n'); return { title: title.trim(), html: html(b.join('\n')) }; }), layers = [];
for (const p of parts) layers.push(p);
const rock = { title: head.split('\n')[0].replace(/^#\s*/, ''), html: html(head.split('\n').slice(1).join('\n')), layers }; delete items['序列'];
export const data = 'const ITEMS = ' + JSON.stringify(Object.fromEntries(Object.entries(items).map(([k, v]) => [k, html(v)]))) + ';\nconst ROCK = ' + JSON.stringify(rock) + ';\n';
if (layers.length !== 10) throw Error('《序列》要正好十节，对应序列9到序列0，现在是' + layers.length + '节');
export const report = Object.keys(items).length + 1 + '个收容物';
