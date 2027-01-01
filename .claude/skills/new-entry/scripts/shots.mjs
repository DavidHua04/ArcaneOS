// 打开一页，按步骤操作，把截图拼成一张
// node shots.mjs 页面 输出.jpg [--size 1440x860] 步骤…
//   s 截图    w:800 等 800 毫秒    c:.5,.3 点窗口里的这个位置（按比例）    d:.2,.5,.6,.5 拖过去
//   k:Escape 按键    p:选择器 滚到它并点一下    j:代码 在页面里运行，有返回值就打印
// 例：node shots.mjs "网站/收容物/index.html#自燃宣言" a.jpg w:1500 s c:.5,.6 w:800 s
import { open, nap } from './browser.mjs';
const args = process.argv.slice(2), at = args.indexOf('--size'), [W, H] = (at < 0 ? '1440x860' : args.splice(at, 2)[1]).split('x').map(Number), [page, out, ...steps] = args;
if (!out) { console.log('用法：node shots.mjs 页面 输出.jpg [--size 1440x860] 步骤…'); process.exit(1); }
const b = await open(W, H), shots = [], KEYS = { Escape: 27, Enter: 13, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
const mouse = (type, x, y, held) => b.send('Input.dispatchMouseEvent', { type, x, y, button: held || type !== 'mouseMoved' ? 'left' : 'none', buttons: held ? 1 : 0, clickCount: 1 });
const click = async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y, true); await mouse('mouseReleased', x, y); };
try {
  await b.go(page);
  for (const step of steps.length ? steps : ['s']) {
    const kind = step[0], value = step.slice(2), nums = value.split(',').map(Number);
    if (kind === 's') shots.push(await b.grab());
    else if (kind === 'w') await nap(+value);
    else if (kind === 'c') await click(nums[0] * W, nums[1] * H);
    else if (kind === 'd') { const [x, y, u, v] = nums; await mouse('mouseMoved', x * W, y * H); await mouse('mousePressed', x * W, y * H, true); for (let i = 1; i <= 12; i++) { await mouse('mouseMoved', (x + (u - x) * i / 12) * W, (y + (v - y) * i / 12) * H, true); await nap(15); } await mouse('mouseReleased', u * W, v * H); }
    else if (kind === 'k') for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: value, code: value, windowsVirtualKeyCode: KEYS[value] ?? value.toUpperCase().charCodeAt(0) });
    else if (kind === 'p') { const box = await b.js(`(()=>{const e=document.querySelector(${JSON.stringify(value)});if(!e)return null;e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); if (!box) throw new Error('页面里没有 ' + value); await nap(200); await click(...box); }
    else if (kind === 'j') { const r = await b.js(value); if (r != null) console.log(r); }
    else throw new Error('看不懂的步骤：' + step);
  }
  console.log('横向溢出', await b.js('document.documentElement.scrollWidth-innerWidth'), '报错', b.errors);
  if (shots.length) { const columns = Math.min(shots.length, W < 600 ? 5 : 2); await b.sheet(shots, out, columns, W < 600 ? 320 : 900); console.log('已存', out); }
} finally { await b.close(); }
process.exit(b.errors.length ? 1 : 0);
