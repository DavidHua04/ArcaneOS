// 读 替身/*.md，写成 网站/替身/data.js。由根目录的 build.mjs 调用
import fs from 'node:fs';
const dir = new URL('../../替身/', import.meta.url), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const html = text => text.split(/\n\s*\n/).map(p => p.trim()).filter(p => p && !/^-{3,}$/.test(p)).map(p => `<p>${inline(p).replace(/\n/g, '<br>')}</p>`).join('');
const cut = (text, mark) => { const [head, ...rest] = text.split(new RegExp(`^${mark} `, 'm')); return [head, rest.map(s => { const i = (s + '\n').indexOf('\n'); return [s.slice(0, i).trim(), s.slice(i + 1)]; })]; };
const stands = {};
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
  const [head, forms] = cut(fs.readFileSync(new URL(file, dir), 'utf8').replace(/\r\n/g, '\n'), '##');
  const english = head.match(/\(([^)]+)\)/)?.[1] ?? '';
  stands[file.slice(0, -3)] = { english, forms: forms.map(([name, body]) => {
    const stats = [], blocks = [];
    for (const [group, text] of cut(body, '###')[1]) {
      if (group === '基本信息') { for (const m of text.matchAll(/^\*\*(.+?)：\*\*\s*([^（\n]+)(?:（(.+)）)?/gm)) stats.push({ key: m[1], value: m[2].trim(), note: esc(m[3] ?? '') }); continue; }
      const [lead, subs] = cut(text, '####');
      if (html(lead)) blocks.push({ group: '', title: group, html: html(lead), size: lead.replace(/\s/g, '').length });
      subs.forEach(([title, t], i) => blocks.push({ group: i ? '' : group, title, html: html(t), size: t.replace(/\s/g, '').length }));
      if (!html(lead) && !subs.length) blocks.push({ group: '', title: group, html: '', size: 0 }); // 只有标题，还没写
    }
    return { name, stats, blocks };
  }) };
}
// 图/名字.webp 是初始形态，图/名字-1.webp 是一次进化……没有的就沿用前一张。图/名字-别的.webp 是要单独动的一层
const art = new URL('图/', import.meta.url), have = fs.readdirSync(art), pics = {};
for (const name in stands) if (have.includes(name + '.webp')) { let last; pics[name] = stands[name].forms.map((_, i) => { const f = name + (i ? '-' + i : '') + '.webp'; return last = have.includes(f) ? f : last; }); }
export const images = have.filter(f => stands[f.replace(/(-[^-]+)?\.webp$/, '')]);
export const data = 'const STANDS = ' + JSON.stringify(stands) + ';\nconst PICS = ' + JSON.stringify(pics) + ';\n';
export const report = Object.keys(stands).length + '个替身，' + Object.keys(pics).length + '个有图';
