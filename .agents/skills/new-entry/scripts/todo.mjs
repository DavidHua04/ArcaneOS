// 列出还在用通用效果的条目。先运行 node build.mjs
// node todo.mjs [咒术|收容物|替身|干员|序列]
import fs from 'node:fs';
import path from 'node:path';
import { open, ROOT } from './browser.mjs';
const only = process.argv[2], b = await open(1200, 800);
const show = (kind, rows) => console.log(`\n${kind}\n` + (rows.length ? rows.map(r => '  ' + r).join('\n') : '  都做过了'));
const LOOKS = {
  咒术: `SPELLS.filter(s=>!WORKS[s.key]).map(s=>s.key+'：图案、颜料'+(s.domains?.length?'、领域场景':''))`,
  收容物: `Object.keys(ITEMS).filter(n=>n!=='序列'&&!ROOMS[n]).map(n=>n+'：房间')`,
  替身: `Object.keys(STANDS).map(n=>[n,[!PICS[n]&&'图',!SPOT[n]&&'脸和拳头的位置',!LOOK[n]&&'底色',!ART[n]&&'特写',!PLAY[n]&&'玩法'].filter(Boolean)]).filter(r=>r[1].length).map(r=>r[0]+'：'+r[1].join('、'))`,
  干员: `OPS.map(o=>[o.name,o.blocks.filter(b=>/^技能/.test(b.title)).flatMap((b,i)=>{const t=titleOf(b),has=x=>x?.[o.name]?.[t+(i+1)]??x?.[o.name]?.[t],q=[!has(ICONS)&&'图标',!has(ACTS)&&'演出'].filter(Boolean);return q.length?[t+'缺'+q.join('和')]:[]})]).filter(r=>r[1].length).map(r=>r[0]+'：'+r[1].join('；')).concat(OPS.filter(o=>!PICS.includes(o.name)).length+' 个干员没有立绘')`,
};
try {
  for (const [kind, query] of Object.entries(LOOKS)) { if (only && only !== kind) continue; await b.go(`网站/${kind}/index.html`, 1200); show(kind, await b.js(query)); }
  if (!only || only === '序列') {
    await b.go('网站/序列/index.html', 900); const rows = await b.js(`starts.filter(s=>!ART[s.name]).map(s=>s.name+'：洞口的版画')`);
    const dir = path.join(ROOT, '网站/序列/起点'); await b.go('网站/序列/起点/' + fs.readdirSync(dir)[0], 900); const plates = await b.js('PLATES');
    for (const file of fs.readdirSync(path.join(ROOT, '序列/路径'))) {
      const text = fs.readFileSync(path.join(ROOT, '序列/路径', file), 'utf8').replace(/\r/g, ''), name = text.match(/^名称[:：]\s*(.+)$/m)?.[1].trim() ?? file.slice(0, -3); if (['君主', '统帅'].includes(name)) continue; // 这两条在 plates-lord.js
      const lacks = text.split(/^## /m).slice(1).filter(c => /^### .*\n+\s*\S/m.test(c)).map(c => +c.match(/^序列(\d)/)?.[1]).filter(n => n < 9 && !plates[name]?.split('|')[8 - n]); if (lacks.length) rows.push(`${name}：序列${lacks.join('、')}的版画`);
    }
    show('序列', rows);
  }
} finally { await b.close(); }
process.exit(0);
