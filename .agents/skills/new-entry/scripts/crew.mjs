// 把一个干员的每个技能都演到底，报告有没有出错；给了输出路径就再拼一张每个技能四帧的图
// node crew.mjs 铁叁 [输出.jpg] [--phone]
import { open, nap } from './browser.mjs';
const args = process.argv.slice(2), phone = args.includes('--phone'), [name, out] = args.filter(a => a !== '--phone'), W = phone ? 375 : 1440, H = phone ? 812 : 860;
const b = await open(W, H); let bad = 0;
try {
  await b.go('网站/干员/index.html');
  if (!await b.js(`OPS.some(o=>o.name===${JSON.stringify(name)})`)) throw new Error('没有这个干员，先运行 node build.mjs：' + name);
  // 画面每走一帧，场上多走几步；HOLD 让时间停在要拍的那一刻
  await b.js(`window.HOLD=Infinity;window.PACE=4;window.fails=[];addEventListener('unhandledrejection',e=>{if(e.reason!==STOP)fails.push(String(e.reason?.stack??e.reason).slice(0,300))});const fightOnce=fight;fight=dt=>{for(let i=0;i<PACE;i++)if(now<HOLD)fightOnce(dt)};document.head.insertAdjacentHTML('beforeend','<style>#file{transition:none!important}</style>');0`);
  await b.js(`goto(${JSON.stringify(name)})`); await nap(900);
  const cast = i => b.js(`{HOLD=Infinity;fails.length=0;const k=opened.sp[${i}];k.sp=k.cost;window.T0=now;cast(opened,k)};0`), titles = await b.js('opened.sp.map(k=>k.title)'), spans = [];
  for (const [i, title] of titles.entries()) {
    await cast(i);
    const r = await b.js(`(async()=>{const s=performance.now();let nan=false;while(act&&performance.now()-s<15000){nan||=[...foes,...ghosts].some(e=>![e.x,e.y,e.z].every(isFinite));await new Promise(requestAnimationFrame)}const own=ACTS[opened.op.name];return{span:now-T0,stuck:!!act,left:foes.length+ghosts.length+marks.length+props.length,nan,own:!!(own?.[${JSON.stringify(title)}+${i + 1}]??own?.[${JSON.stringify(title)}]),fails}})()`);
    const notes = [r.stuck && '没有演完', !r.stuck && r.left && '没有收干净', r.nan && '位置算错（NaN）', !r.own && '用的是通用演出', ...r.fails].filter(Boolean); bad += notes.length; spans.push(r.span);
    console.log(`${title}：${r.span.toFixed(1)} 秒`, notes.length ? notes.join('；') : '正常');
  }
  if (out) {
    const shots = [];
    for (const i of titles.keys()) { await cast(i); await nap(300); for (const part of [.18, .4, .62, .84]) { await b.js(`(async()=>{HOLD=T0+${spans[i] * part};const s=performance.now();while(now<HOLD&&performance.now()-s<4000)await new Promise(r=>setTimeout(r,15));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()`); shots.push(await b.grab({ x: 0, y: await b.js('scrollY'), width: phone ? W : W / 2, height: phone ? H / 2 : H, scale: 1 })); } await b.js('HOLD=Infinity'); await nap(200); }
    await b.sheet(shots, out, 4, 460); console.log('已存', out);
  }
  console.log('页面报错', b.errors);
} finally { await b.close(); }
process.exit(bad || b.errors.length ? 1 : 0);
