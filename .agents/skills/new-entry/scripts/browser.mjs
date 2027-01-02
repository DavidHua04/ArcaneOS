// 自带静态服务器的无头浏览器，给同目录的几个脚本用。需要本机装有 Chrome 或 Edge
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const nap = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const BROWSERS = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];

function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': (MIME[path.extname(file)] ?? 'application/octet-stream') + ';charset=utf-8', 'cache-control': 'no-store' }); fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// go 收仓库里的相对路径，比如 '网站/干员/index.html#铁叁'
export async function open(w, h) {
  const exe = BROWSERS.find(f => f && fs.existsSync(f)); if (!exe) throw new Error('没有找到 Chrome 或 Edge，可以用环境变量 CHROME 指定');
  const server = await serve(), base = `http://127.0.0.1:${server.address().port}/`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcane-'));
  const child = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--hide-scrollbars', `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
  let port, target;
  for (let i = 0; i < 100 && !target; i++) { await nap(150); try { port ??= fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch { /* 还没起来 */ } }
  if (!target) { child.kill(); server.close(); throw new Error('浏览器没有起来'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const waiting = new Map(), errors = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push(d.exception?.description ?? d.text); } };
  const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const size = (width, height, phone = width < 600) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone });
  const js = async expression => { const r = (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  const grab = async clip => (await send('Page.captureScreenshot', { format: 'jpeg', quality: 84, ...(clip && { clip }) })).result.data;
  await send('Runtime.enable'); await send('Page.enable'); await size(w, h);
  return {
    send, js, grab, size, errors,
    // 先离开再进来，免得只换了 # 后面的字，页面没有重新载入
    async go(page, wait = 1700) { await send('Page.navigate', { url: 'about:blank' }); await nap(80); await send('Page.navigate', { url: page.startsWith('http') ? page : base + page.split('#').map((s, i) => i ? encodeURIComponent(s).replaceAll('%2F', '/') : encodeURI(s)).join('#') }); await nap(wait); },
    // 把几张截图拼成一张
    async sheet(shots, out, columns, width) {
      await send('Page.navigate', { url: 'about:blank' }); await nap(100);
      await js(`document.body.style.cssText='margin:0;display:grid;gap:4px;background:#fff;grid-template-columns:repeat(${columns},${width}px)';document.body.innerHTML=${JSON.stringify(shots.map(s => `<img style="width:100%;display:block" src="data:image/jpeg;base64,${s}">`).join(''))};Promise.all([...document.images].map(i=>i.decode())).then(()=>0)`);
      const height = await js('Math.ceil(Math.max(...[...document.images].map(i=>i.getBoundingClientRect().bottom+scrollY)))'); await size(columns * (width + 4), height, false); await nap(200); fs.writeFileSync(out, Buffer.from(await grab(), 'base64'));
    },
    async close() { await send('Browser.close').catch(() => {}); ws.close(); child.kill(); server.close(); server.closeAllConnections?.(); await nap(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* 系统会自己清 */ } },
  };
}
