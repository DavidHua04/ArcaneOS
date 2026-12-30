const { GR, DL, gores, ang, near: NEAR, starts } = JSON.parse(document.getElementById('data').textContent), GW = GR * DL, TOP = 1.45;
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = $('gl'), sheet = $('sheet'), deep = $('deep'), map = $('map'), kin = $('kin'), D = deep.getContext('2d');
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- 一瓣纸：局部坐标，(0,0) 在赤道正中，两头收尖 ---------- */
const TK = 1.22, edge = y => GW / 2 * Math.cos(y / GR);
function paintGore(gi) {
  const cv = el('canvas'), c = cv.getContext('2d'), mask = el('canvas'), m = mask.getContext('2d'), hh = TOP * GR, mine = starts.filter(s => s.g === gi);
  cv.width = mask.width = Math.round(GW * TK); cv.height = mask.height = Math.round(hh * 2 * TK);
  for (const x of [c, m]) { x.scale(cv.width / GW, cv.height / (hh * 2)); x.translate(GW / 2, hh); x.lineCap = 'round'; }
  seed = 500 + gi * 71;
  c.fillStyle = '#e9ebe8'; c.fillRect(-GW / 2, -hh, GW, hh * 2);
  const g = c.createLinearGradient(0, -hh, 0, hh); g.addColorStop(0, 'rgb(44 78 116 / .5)'); g.addColorStop(.3, 'rgb(170 194 206 / .12)'); g.addColorStop(.62, 'rgb(255 255 255 / .3)'); g.addColorStop(1, 'rgb(44 78 116 / .5)'); c.fillStyle = g; c.fillRect(-GW / 2, -hh, GW, hh * 2);
  paperGrain(c); c.fillRect(-GW / 2, -hh, GW, hh * 2);
  const line = f => { c.beginPath(); for (let y = -hh; y <= hh; y += 24) c.lineTo(f(y), y); c.stroke(); };
  c.strokeStyle = PENCIL; c.lineWidth = .9; c.globalAlpha = .3; for (const q of [-.5, 0, .5]) line(y => edge(y) * 2 * q);
  for (let a = -75; a <= 75; a += 15) { const y = a / 180 * Math.PI * GR, w = edge(y); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); }
  // 图边：像旧地图那样一段黑一段白，标着纬度
  c.globalAlpha = .8; c.strokeStyle = c.fillStyle = INK;
  for (const s of [-1, 1]) { for (const [d, w] of [[7, 1], [15, 1], [20, .7]]) { c.lineWidth = w; line(y => s * (edge(y) - d)); }
    for (let a = -80; a < 80; a += 5) if ((a / 5) % 2) { c.beginPath(); for (let t = 0; t <= 4; t++) { const y = (a + t * 1.25) / 180 * Math.PI * GR; c.lineTo(s * (edge(y) - 7), y); } for (let t = 4; t >= 0; t--) { const y = (a + t * 1.25) / 180 * Math.PI * GR; c.lineTo(s * (edge(y) - 15), y); } c.fill(); } }
  // 刻线
  for (let i = 0; i < 1500; i++) { const y = (rnd() * 2 - 1) * hh, w = edge(y) - 26, x = (rnd() * 2 - 1) * w, e = Math.max(Math.abs(y - 230) / 1250, Math.abs(x) / w * .6); if (w < 20 || rnd() > e * e || mine.some(s => Math.hypot(x - s.x, y - s.y) < s.r * 1.9) || (y > -1000 && y < -700)) continue; const l = 10 + rnd() * 26; c.globalAlpha = .1 + .26 * e; seg(c, Math.max(-w, x - l), y, Math.min(w, x + l), y + jit(3), 1.1, 1); }
  // 同一瓣里的铅笔连线
  c.save(); c.beginPath(); for (let y = -hh; y <= hh; y += 24) c.lineTo(edge(y) - 22, y); for (let y = hh; y >= -hh; y -= 24) c.lineTo(22 - edge(y), y); c.clip();
  for (const s of mine) {
    c.save(); c.translate(s.x, s.y); seed = s.seed; c.globalAlpha = 1; U = s.r * .165; FAR = s.r * 1.66 - U * .8; const half = Math.max(74, s.wide / 2) + 8; OK = (x, y) => !(y > s.r * .9 && Math.abs(x) < half + U);
    const halo = c.createRadialGradient(0, 0, s.r, 0, 0, s.r * 2); halo.addColorStop(0, 'rgb(246 248 246 / .85)'); halo.addColorStop(1, 'rgb(246 248 246 / 0)'); c.fillStyle = halo; c.fillRect(-s.r * 2, -s.r * 2, s.r * 4, s.r * 4);
    c.strokeStyle = PENCIL; c.globalAlpha = .35; for (const f of [1.08, 1.68]) { c.lineWidth = .8; c.beginPath(); c.arc(jit(2), jit(2), s.r * f, 1.95, 1.2 + TAU); c.stroke(); }
    c.fillStyle = c.strokeStyle = INK; c.globalAlpha = .92; motif(s.name)(c, s.r); if (s.depth) rimHatch(c, s.r); else ghost(c, s.r); c.restore();
  }
  c.restore(); c.globalAlpha = 1; for (const s of mine) if (s.depth) punch(c, [s.x, s.y, s.r]);
  // 字单独一层：入夜时要换颜色
  m.fillStyle = '#000'; m.fillRect(-GW / 2, -hh, GW, hh * 2); m.fillStyle = '#fff'; m.textAlign = 'center'; 
  // 瓣上刻的是夹角：中间是瓣内两两的平均，压着缝的是和下一瓣的
  const deg = (v, x, y, size) => { m.font = `${size}px ${KAI}`; m.fillText(Math.round(v) + '°', x + size * .1, y); }, Y = -.74 * GR, fan = (x, y, r, a, w) => { m.lineWidth = w; m.strokeStyle = '#fff'; m.beginPath(); m.moveTo(x + Math.cos(-Math.PI / 2 - a / 2) * r, y + Math.sin(-Math.PI / 2 - a / 2) * r); m.lineTo(x, y); m.lineTo(x + Math.cos(-Math.PI / 2 + a / 2) * r, y + Math.sin(-Math.PI / 2 + a / 2) * r); m.stroke(); m.beginPath(); m.arc(x, y, r * .62, -Math.PI / 2 - a / 2, -Math.PI / 2 + a / 2); m.stroke(); };
  if (gores[gi][0]) { deg(gores[gi][0], 0, Y + 62, 112); fan(0, Y - 52, 74, gores[gi][0] / 180 * Math.PI, 3); }
  const sy = -.56 * GR, ex = edge(sy); m.lineWidth = 2.4; m.strokeStyle = '#fff'; for (const s of [-1, 1]) { m.beginPath(); m.ellipse(s * ex, sy - 34, 62, 30, 0, s > 0 ? Math.PI : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : 0); m.stroke(); }
  deg(gores[gi][1], ex - 66, sy + 12, 44);
  for (const s of mine) { m.font = `34px ${KAI}`; m.fillText(s.name, s.x, s.y + s.r + 42); m.font = `26px ${KAI}`; m.fillText(s.sub, s.x, s.y + s.r + 78); }
  return [cv, mask];
}
function ghost(c, r) { pencil(c, () => { for (const f of [.99, 1, 1.015]) { c.lineWidth = 1.1; c.beginPath(); c.arc(jit(3), jit(3), r * f, jit(3), TAU * .93 + jit(3)); c.stroke(); } for (let k = -5; k < 6; k++) { const y = k * r * .16, w = Math.sqrt(r * r - y * y) * .86; seg(c, -w, y + 9, w, y - 9, 1.1, 2); } }); }

const roadUrl = (road, to = '') => '路径/' + encodeURIComponent(road) + '.html' + to;
const roadLinks = s => s.roads.map(road => `<a href="${roadUrl(road)}">${road}</a>`).join('、');

/* ---------- 把纸瓣糊到球上，或者摊平 ---------- */
const gl = view.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
if (!gl) { // 画不出球，就只留一份目录
  document.body.className = 'plain'; $('list').replaceChildren(...starts.map(s => el('p', '', s.name + '：' + roadLinks(s)))); throw Error('没有 WebGL2');
}
const VS = `#version 300 es
precision highp float; in vec2 a; uniform float off, bend, Z, t0, under; uniform vec2 C, V; out vec2 p; out vec3 n; out float lo; const float R = ${GR.toFixed(1)}, DL = ${DL};
void main() {
  float th = a.y, c = cos(th), lon, fx;
  if (under > .5) { lon = a.x * 3.; fx = lon * R; p = vec2(fx - off * R * DL, th * R); } else { lon = off * DL + a.x * DL * .5; p = vec2(a.x * DL * .5 * R * c, th * R); fx = off * DL * R + p.x; }
  lo = lon; n = vec3(c * sin(lon), sin(th) * cos(t0) - c * cos(lon) * sin(t0), sin(th) * sin(t0) + c * cos(lon) * cos(t0));
  vec2 q = mix(vec2(fx, (th - t0) * R), n.xy * R * (under > .5 ? .996 : 1.), bend), s = (C + q * Z) / V * 2. - 1.;
  gl_Position = vec4(s.x, -s.y, mix(0., -n.z, bend) * .8 + under * .01, 1.);
}`;
const FS = `#version 300 es
precision highp float; in vec2 p; in vec3 n; in float lo; out vec4 o; uniform float bend, under, night, names; uniform sampler2D tex, txt; uniform vec4 S[10]; uniform float wd[10]; const float R = ${GR.toFixed(1)}, GW = ${GW.toFixed(3)};
float hatch(float dark) { float v = p.y / 13., f = abs(fract(v) - .5) * 2., w = fwidth(v) * 2.; return mix(smoothstep(1. - dark - w, 1. - dark + w, f), dark, smoothstep(.5, 1.1, w)) * smoothstep(0., .16, dark); }
void main() {
  if (abs(lo) > 1.62 + 1.6 * (1. - bend) * (1. - bend)) discard;
  float light = dot(normalize(n), normalize(vec3(-.5, -.5, .72))), dark = clamp(.66 - light, 0., .8) * bend;
  vec3 navy = vec3(.035, .118, .243);
  if (under > .5) {
    float x = p.x - floor(p.x / GW + .5) * GW, d = abs(x) - GW * .5 * cos(p.y / R), v = p.y / 9., l = smoothstep(.75, 1., abs(fract(v) - .5) * 2.) * clamp(.7 - fwidth(v), 0., 1.);
    vec3 c = mix(vec3(.11, .325, .52), vec3(.075, .24, .42), smoothstep(0., 260., d)); c += l * .07; c *= 1. - .62 * exp(-max(d, 0.) / 26.);
    o = vec4(mix(c, navy * .72, night * .8), 1.); return;
  }
  vec2 uv = vec2(p.x / GW + .5, p.y / (2. * R * ${TOP}) + .5); vec4 c = texture(tex, uv, -.5); float m = texture(txt, uv, -.5).r;
  float near = 0., gold = 0., lab = 0.;
  for (int i = 0; i < 10; i++) { vec4 s = S[i]; if (s.w <= 0.) continue; vec2 q = p - s.xy; float d = length(q), k = clamp((d - s.z) / (s.z * 1.5), 0., 1.);
    near = max(near, s.w * (k < .35 ? mix(1., .45, k / .35) : mix(.45, 0., (k - .35) / .65))); if (d > s.z) gold = max(gold, s.w * (k < .3 ? mix(.8, .42, k / .3) : mix(.42, 0., (k - .3) / .7)));
    if (abs(q.x) < wd[i] && q.y > s.z && q.y < s.z + 100.) lab = max(lab, s.w); }
  float veil = night * .88 * (1. - near); c.rgb = mix(c.rgb, navy, veil); c.a = mix(c.a, 1., veil);
  c.rgb = mix(c.rgb, vec3(.87, .62, .23), gold * night * c.a);
  float show = p.y < -.52 * R ? mix(.9, .3, night) : names * mix(1., mix(.36, 1., lab), night);
  c.rgb = mix(c.rgb, mix(vec3(.106, .141, .22), vec3(.92, .95, .95), night), m * show * c.a);
  c.rgb = mix(c.rgb, vec3(.08, .13, .24) * c.a, hatch(dark) * .62 * bend * (1. - night * .6)); c.rgb *= 1. - dark * .28;
  o = c;
}`;
const prog = gl.createProgram();
for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
const loc = {}; for (const u of ['off', 'bend', 'Z', 't0', 'under', 'C', 'V', 'night', 'names', 'tex', 'txt', 'S', 'wd']) loc[u] = gl.getUniformLocation(prog, u);
const NX = 48, NY = 72, verts = [], idx = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) verts.push(i / NX * 2 - 1, (j / NY * 2 - 1) * TOP); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * (NX + 1) + i; idx.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1); }
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
const la = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform1i(loc.tex, 0); gl.uniform1i(loc.txt, 1);
const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
function upload(src, one) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !one); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  if (one) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
}
const T0 = performance.now(), sheets = gores.map((_, i) => { const [a, b] = paintGore(i); return [upload(a), upload(b, true)]; }); window.took = performance.now() - T0;

/* ---------- 看的位置 ---------- */
let W, H, VX, VY, R, tall, zFar, zNear, Z, gz, bend = 1, CX, CY, night = 0, lit = null, inside = null, t = 0, dir = 0, from = null;
const cam = { x: 0, y: 0 }, goal = { x: 0, y: 0 }, REST = .1 * GR, READ = 210;
const bendAt = z => 1 - smooth(zFar * 1.06, zNear * .97, z), middle = b => tall ? [W / 2, mix(H / 2, H * .62, b)] : [mix(W / 2, W * .655, b), H / 2];
const nameAt = z => smooth(.18, .5, (z - zFar) / (zNear - zFar)), legible = () => nameAt(Z) > .5;
const N = () => gores.length, wrap = (g, x = cam.x) => g + N() * Math.round((x / GW - g) / N()); // 离眼前最近的那一份
function proj(gx, y) {
  const k = Math.round(gx / GW), x = gx - k * GW, th = y / GR, c = Math.cos(th), t0 = cam.y / GR, lon = (k - cam.x / GW) * DL + clamp(x / (GR * Math.max(c, .05)), -DL / 2, DL / 2), sz = Math.sin(th) * Math.sin(t0) + c * Math.cos(lon) * Math.cos(t0);
  return [CX + mix(gx - cam.x, GR * c * Math.sin(lon), bend) * Z, CY + mix(y - cam.y, GR * (Math.sin(th) * Math.cos(t0) - c * Math.cos(lon) * Math.sin(t0)), bend) * Z, bend > .3 ? sz : 1];
}
function limit(p, z = gz) { const b = bendAt(z), flat = clamp(TOP * GR - H / 2 / z - 20, .1 * GR, .95 * GR), a = mix(flat, .38 * GR, b); p.y = clamp(p.y, -a, a); }
function copies() { const reach = Math.ceil(W / 2 / Z / GW + .5), lo = Math.round(cam.x / GW), n = Math.min(4, Math.max(3, reach)), out = []; for (let k = lo - n; k <= lo + n; k++) if (bend < .97 || Math.abs(k * GW - cam.x) < GW * 3) out.push(k); return out; }
const modN = k => ((k % N()) + N()) % N();

function draw() {
  bend = inside && from ? from.bend * (1 - smooth(0, .6, t)) : bendAt(Z); if (!inside) [CX, CY] = middle(bend);
  const k = deep.width / W; D.setTransform(k, 0, 0, k, 0, 0); D.clearRect(0, 0, W, H);
  let e = 0;
  if (inside) {
    e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; const big = Math.hypot(Math.max(VX, W - VX), Math.max(VY, H - VY)) * 1.3 / (inside.r * from.Z), z = Math.pow(big, Math.min(1, e * 1.12));
    Z = from.Z * z; const tx = mix(from.x, VX, e), ty = mix(from.y, VY, e); cam.x = inside.gx - (tx - CX) / Z; cam.y = inside.y - (ty - CY) / Z;
  }
  if (bend > .02 && !inside) { D.globalAlpha = bend * .8; const q = GR * Z; D.drawImage(shadow, CX - q * 1.02, CY + q * .72, q * 2.5, q * .55); D.globalAlpha = 1; }
  const ks = copies();
  if (t < 1) for (const j of ks) for (const s of starts) {
    if (s.g !== modN(j) || !s.depth || (inside === s && j === inside.k)) continue; const gx = j * GW + s.x, o = proj(gx, s.y), r = s.r * Z; if (o[2] < .06 || Math.abs(gx - cam.x) / GR > 1.6 + 1.6 * (1 - bend) ** 2 || o[0] < -r * 2 || o[0] > W + r * 2 || o[1] < -r * 2 || o[1] > H + r * 2) continue;
    const a = proj(gx + 20, s.y), b = proj(gx, s.y + 20), [dx, dy] = drift(o[0], o[1], s.r * (1 - s.lift * .6));
    D.save(); D.transform((a[0] - o[0]) / 20, (a[1] - o[1]) / 20, (b[0] - o[0]) / 20, (b[1] - o[1]) / 20, o[0], o[1]); D.beginPath(); D.arc(0, 0, s.r * 1.07, 0, TAU); D.clip(); well(D, s, 0, 0, s.r, 1, dx, dy); D.restore();
  }
  if (inside) {
    const [x, y] = proj(inside.gx, inside.y), s0 = inside.r * from.Z * q(1) / R, s = Math.pow(s0, 1 - e), d = from.d, f = (1 - q(1)) * (1 - e), px = x + d[0] * f, py = y + d[1] * f;
    D.save(); D.fillStyle = '#071a33'; D.beginPath(); D.arc(x, y, inside.r * Z * 1.05, 0, TAU); D.fill(); D.clip(); well(D, inside, px, py, R * s, 2, d[0] * (1 - e), d[1] * (1 - e)); D.restore();
    sheet.style.visibility = 'visible'; sheet.style.clipPath = t < 1 ? `circle(${inside.r * Z * 1.05 / s}px at ${VX + (x - px) / s}px ${VY + (y - py) / s}px)` : ''; sheet.style.transform = `translate(${px - VX}px, ${py - VY}px) scale(${s})`; sheet.inert = t < 1;
  }
  view.style.visibility = t < 1 ? 'visible' : 'hidden';
  if (t < 1) {
    gl.viewport(0, 0, view.width, view.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(loc.bend, bend); gl.uniform1f(loc.Z, Z); gl.uniform1f(loc.t0, cam.y / GR); gl.uniform2f(loc.C, CX, CY); gl.uniform2f(loc.V, W, H); gl.uniform1f(loc.night, night); gl.uniform1f(loc.names, inside ? from.names : nameAt(Z));
    gl.uniform1f(loc.under, 1); gl.uniform1f(loc.off, -cam.x / GW); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); gl.uniform1f(loc.under, 0);
    for (const j of ks) {
      const g = modN(j), S = new Float32Array(40), w = new Float32Array(10); starts.filter(s => s.g === g).slice(0, 10).forEach((s, i) => { S.set([s.x, s.y, s.r, s.glow], i * 4); w[i] = s.wide / 2 + 24; });
      gl.uniform4fv(loc.S, S); gl.uniform1fv(loc.wd, w); gl.uniform1f(loc.off, j - cam.x / GW); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sheets[g][0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sheets[g][1]); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
  }
  for (const h of threads) { h.path.setAttribute('d', 'M' + h.pts.map(p => { const o = proj(...p); return o[0].toFixed(1) + ' ' + o[1].toFixed(1); }).join('L')); const o = proj(...h.at); h.text.setAttribute('x', o[0]); h.text.setAttribute('y', o[1] + 6); h.text.setAttribute('font-size', clamp(33 * Z, 14, 26)); }
  map.classList.toggle('near', !inside && Z > zFar * 1.05); map.classList.toggle('dark', !!lit); $('desk').inert = Z > zNear * .8;
}
const drift = (x, y, r) => [(W / 2 - x) / W * r * .95, (H / 2 - y) / H * r * .75];
const shadow = (() => { const cv = el('canvas'); cv.width = 900; cv.height = 200; const c = cv.getContext('2d'); seed = 21; c.fillStyle = INK; c.lineCap = 'round'; for (let y = 6; y < 196; y += 5) { const w = 430 * Math.sqrt(1 - ((y - 100) / 98) ** 2); for (let x = -w; x < w;) { const l = 30 + rnd() * 90, e = Math.abs(x / 430) ** 2 + ((y - 100) / 98) ** 2; c.globalAlpha = Math.max(0, .5 * (1 - e)); seg(c, 450 + x, y, 450 + Math.min(w, x + l), y, 1.6, .6); x += l + 3 + rnd() * 8; } } return cv; })();
function paintDesk() { // 球底下垫着的纸
  const cv = el('canvas'), c = cv.getContext('2d'), k = Math.min(devicePixelRatio || 1, 1.25); cv.width = W * k; cv.height = H * k; c.scale(k, k); seed = 40; c.lineCap = 'round';
  c.fillStyle = '#e4e8e6'; c.fillRect(0, 0, W, H); const [x, y] = middle(1), q = GR * zFar, g = c.createRadialGradient(x, y, q * .9, x, y, Math.hypot(W, H) * .8); g.addColorStop(0, 'rgb(255 255 255 / .5)'); g.addColorStop(1, 'rgb(44 78 116 / .42)'); c.fillStyle = g; c.fillRect(0, 0, W, H); paperGrain(c); c.fillRect(0, 0, W, H);
  c.fillStyle = INK; for (let r = q * 1.07, i = 0; r < Math.hypot(W, H); r += 8 + i * .12, i++) for (let a = rnd(); a < TAU + 1;) { const l = .04 + rnd() * .22; c.globalAlpha = .05 + Math.min(.13, i * .003); stroke(c, [0, .5, 1].map(v => [x + Math.cos(a + l * v) * r, y + Math.sin(a + l * v) * r]), .9); a += l + .02 + rnd() * .1; }
  $('desk').querySelector('canvas')?.remove(); $('desk').prepend(cv);
}

/* ---------- 近亲 ---------- */
let asked = 0, threads = [], shown = null;
const ask = (s, ms) => { clearTimeout(asked); asked = setTimeout(() => { if (!inside && !(grab && moved > 6)) focusOn(s); }, ms); };
function focusOn(s) { // 天黑下来，只亮概念相通的洞口
  clearTimeout(asked); if (s === lit) return; lit = s; if (s) shown = s; const on = s ? [s, ...s.kin.map(k => starts[k[0]])] : []; for (const a of starts) a.lit = on.includes(a);
  if (s) { const base = s.k0 ?? wrap(s.g); for (const a of starts) a.gx = (a.g + N() * Math.round((base - a.g) / N())) * GW + a.x; kin.replaceChildren(); const words = []; threads = s.kin.map(([j, w]) => thread(s, starts[j], w, words)); }
  kin.classList.toggle('on', !!s); wake();
}
function thread(a, b, word, words) { // 金线绕开别的洞口和名字，字写在最空的一段；要去的洞不在眼前，就把名字也写上
  const o = proj(b.gx, b.y), far = o[2] < .1 || o[0] < 30 || o[0] > W - 30 || o[1] < 30 || o[1] > H - 30, say = far ? word + '，' + b.name : word;
  const dx = b.gx - a.gx, dy = b.y - a.y, hitText = (x, y, px, py) => starts.some(o => Math.abs(x - o.gx) < o.wide / 2 + px && y > o.y + o.r + 4 - py && y < o.y + o.r + 92 + py);
  let best = null;
  for (const k of [0, .1, -.1, .2, -.2, .32, -.32, .46, -.46, .62, -.62, .8, -.8]) {
    const mx = (a.gx + b.gx) / 2 - dy * k, my = (a.y + b.y) / 2 + dx * k, pts = [];
    for (let i = 0; i <= 90; i++) { const t = i / 90, u = 1 - t, x = u * u * a.gx + 2 * u * t * mx + t * t * b.gx, y = u * u * a.y + 2 * u * t * my + t * t * b.y; if (Math.hypot(x - a.gx, y - a.y) > a.r * 1.1 && Math.hypot(x - b.gx, y - b.y) > b.r * 1.1) pts.push([x, y]); }
    let cost = Math.abs(k) * 14; for (const [x, y] of pts) cost += (starts.some(o => Math.hypot(x - o.gx, y - o.y) < o.r * 1.12) ? 3 : 0) + (hitText(x, y, 4, 0) ? 2 : 0) + (Math.abs(y - 200) > 1050 ? 4 : 0);
    if (!best || cost < best.cost) best = { cost, pts };
  }
  const p = best.pts, n = p.length, half = say.length * 17 + 8; let at = p[n >> 1], low = 1e9;
  for (let i = 0; i < n; i++) for (const o of [0, 34, -34, 64, -64, 96, -96]) {
    const g = p[Math.max(0, i - 1)], h = p[Math.min(n - 1, i + 1)], l = Math.hypot(h[0] - g[0], h[1] - g[1]) || 1, x = p[i][0] - (h[1] - g[1]) / l * o, y = p[i][1] + (h[0] - g[0]) / l * o; let v = Math.abs(i / n - (far ? .12 : .5)) * 4 + Math.abs(o) * .05;
    if (starts.some(c => Math.hypot(Math.max(Math.abs(x - c.gx) - half, 0), Math.max(Math.abs(y - c.y) - 22, 0)) < c.r * 1.04)) v += 20; if (hitText(x, y, half, 20)) v += 20; if (words.some(w => Math.abs(w[0] - x) < w[2] + half && Math.abs(w[1] - y) < 44)) v += 20;
    const q = proj(x, y); if (q[0] < half * Z + 8 || q[0] > W - half * Z - 8 || q[1] < 24 || q[1] > H - 24) v += 60; if (v < low) { low = v; at = [x, y]; }
  }
  words.push([...at, half]);
  const ns = 'http://www.w3.org/2000/svg', path = document.createElementNS(ns, 'path'), text = document.createElementNS(ns, 'text'); path.setAttribute('pathLength', 1); text.textContent = say; kin.append(path, text);
  if (far) { text.classList.add('far'); text.onpointerenter = () => clearTimeout(asked); text.onpointerleave = () => ask(null, 260); text.onclick = () => { flyTo(b.gx, b.y, Math.max(gz, zNear)); b.k0 = undefined; const keep = b; focusOn(null); setTimeout(() => { if (!inside) focusOn(keep); }, calm ? 0 : 900); }; }
  return { pts: p, at, path, text, far };
}

function paintSheet(s) { // 洞后面的第一张纸：序列9
  const m = Math.max(W, H) * .32, k = Math.min(devicePixelRatio || 1, 1.25), cv = el('canvas'), c = cv.getContext('2d'); cv.width = (W + 2 * m) * k; cv.height = (H + 2 * m) * k;
  Object.assign(cv.style, { left: -m + 'px', top: -m + 'px', width: W + 2 * m + 'px', height: H + 2 * m + 'px', boxShadow: '0 0 0 40vmax #a9b6c0' });
  c.scale(k, k); c.translate(m + VX, m + VY); seed = s.seed + 5; c.lineCap = 'round';
  const x0 = -VX - m, y0 = -VY - m, w = W + 2 * m, h = H + 2 * m, far = Math.hypot(w, h) * .62;
  c.fillStyle = PAPER[0]; c.fillRect(x0, y0, w, h);
  const g = c.createRadialGradient(0, 0, R * .9, 0, 0, far); g.addColorStop(0, 'rgb(255 255 255 / .55)'); g.addColorStop(.35, 'rgb(20 50 90 / 0)'); g.addColorStop(1, 'rgb(24 48 84 / .3)'); c.fillStyle = g; c.fillRect(x0, y0, w, h); paperGrain(c); c.fillRect(x0, y0, w, h);
  const clear = tall ? (x, y) => y < H * .54 - VY - 14 : (x, y) => x > -VX + W * .43 + Math.sin(y * .02) * 14;
  c.fillStyle = INK; c.strokeStyle = INK;
  for (let r = R * 1.1, i = 0; r < far * 1.1; r += Math.max(3, 9 - i * .07), i++) for (let a = rnd(); a < TAU + 1;) { const l = .05 + rnd() * .3, p = [0, .25, .5, .75, 1].map(t => [Math.cos(a + l * t) * r, Math.sin(a + l * t) * r]); if (p[2][0] > x0 && p[2][0] < -x0 + w && p[2][1] > y0 && p[2][1] < y0 + h) { c.globalAlpha = (clear(...p[2]) ? 1 : .4) * (.06 + Math.min(.24, i * .004)); stroke(c, p, .8 + rnd() * .8); } a += l + .02 + rnd() * .09; }
  U = Math.max(12, R * .08); FAR = Math.hypot(W - VX, Math.max(VY, H - VY)) + 40; OK = (x, y) => clear(x, y) && x > x0 && x < -x0 + w; c.globalAlpha = .92; motif(s.name)(c, R); c.globalAlpha = 1; rimHatch(c, R); punch(c, [0, 0, R]);
  return cv;
}
function buildSheet(s) {
  const t = el('div', 'text', `<p>序列9</p><h1>${s.name}</h1>${s.en ? `<p class="en" lang="en">${s.en}</p>` : ''}${s.html}<p class="out">${s.roads.length > 1 ? `往里走，会分成${roadLinks(s)}。` : `<a href="${roadUrl(s.roads[0], '#s8')}">往里走</a>`}</p>`);
  t.addEventListener('click', e => { if (e.target.closest('a')) remember(); });
  Object.assign(t.style, tall ? { left: '1.25rem', right: '1.25rem', top: H * .54 + 'px', bottom: '4rem' } : { left: 'clamp(1.25rem, 5vw, 5rem)', width: W * .335 + 'px', top: Math.max(24, H * .08) + 'px', maxHeight: H * .92 - 100 + 'px' });
  sheet.style.transformOrigin = `${VX}px ${VY}px`; sheet.replaceChildren(paintSheet(s), t);
  if (s.roads.length === 1) { const a = el('a', 'hole'); a.href = roadUrl(s.roads[0], '#s8'); a.ariaLabel = '往里走'; a.onclick = remember; Object.assign(a.style, { left: VX - R + 'px', top: VY - R + 'px', width: R * 2 + 'px', height: R * 2 + 'px' }); sheet.append(a); }
}

/* ---------- 走动 ---------- */
let raf = 0, last = 0, grab = null, moved = 0; const fling = { x: 0, y: 0 };
const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
function flyTo(gx, y, z = gz) { gz = z; goal.x = gx; goal.y = y; fling.x = fling.y = 0; limit(goal); if (calm) { Z = gz; Object.assign(cam, goal); } wake(); }
function under(x, y) { let p = [cam.x + (x - CX) / Z, cam.y + (y - CY) / Z]; for (let i = 0; i < 12; i++) { const o = proj(...p); p = [p[0] + (x - o[0]) / Z * .8, clamp(p[1] + (y - o[1]) / Z * .8, -1.3 * GR, 1.3 * GR)]; } return p; }
function zoomAt(x, y, f) {
  const z = clamp(gz * f, zFar, 1.3); if (z === gz) return; const p = under(x, y), b = bendAt(z), [cx, cy] = middle(b); gz = z;
  if (f > 1) { const k = 1 - b; goal.x = mix(goal.x, p[0] - (x - cx) / z, k * .9 + .1); goal.y = mix(goal.y, p[1] - (y - cy) / z, k); } else { goal.x = mix(p[0] - (x - cx) / z, goal.x, b); goal.y = mix(p[1] - (y - cy) / z, REST, b); }
  fling.x = fling.y = 0; limit(goal); if (calm) { Z = gz; Object.assign(cam, goal); } wake();
}
function pick(x, y) { let best = null; for (const j of copies()) for (const s of starts) { if (s.g !== modN(j)) continue; const o = proj(j * GW + s.x, s.y); if (o[2] < .12) continue; const dx = Math.abs(x - o[0]), dy = y - o[1], d = Math.hypot(dx, dy), r = s.r * Z; if (d < r * 1.05 || (dx < s.wide / 2 * Z + 4 && dy > 0 && dy < r + 92 * Z)) if (!best || d < best.d) best = { s, k: j, d }; } return best; }
function nearest(x, y) { let best = null; for (const j of copies()) for (const s of starts) { if (s.g !== modN(j)) continue; const o = proj(j * GW + s.x, s.y); if (o[2] < .1) continue; const d = Math.hypot(x - o[0], y - o[1]); if (!best || d < best.d) best = { s, k: j, d }; } return best; }

function enter(s, k = wrap(s.g)) {
  if (inside) return; if (!s.depth) return flyTo(k * GW + s.x, s.y); clearTimeout(asked); inside = s; s.k = k; s.gx = k * GW + s.x; buildSheet(s); aim(); t = 0; dir = 1; gz = Z; Object.assign(goal, cam); fling.x = fling.y = 0; document.body.className = 'inside'; kin.classList.remove('on'); view.className = ''; if (calm) t = .999; wake();
}
function aim() { const o = proj(inside.gx, inside.y); from = { x: CX + (inside.gx - cam.x) * Z, y: CY + (inside.y - cam.y) * Z, Z, bend, names: nameAt(Z), cam: { ...cam }, d: drift(o[0], o[1], inside.r * Z) }; }
function leave() { if (!inside || !t) return; dir = -1; if (calm) t = .001; wake(); }
const remember = () => from && sessionStorage.setItem('goreView', JSON.stringify({ ...from.cam, z: from.Z, k: inside.k, name: inside.name }));
function arrived() { focusOn(null); night = 0; for (const s of starts) s.glow = 0; if (inside.tunnel) { remember(); location.href = encodeURI(inside.tunnel); } else { sheet.querySelector('.text').scrollTop = 0; sheet.style.willChange = 'auto'; requestAnimationFrame(() => requestAnimationFrame(() => { sheet.style.willChange = ''; })); } }
function outside() { Z = gz = from.Z; Object.assign(cam, from.cam); Object.assign(goal, cam); inside = from = null; sheet.style.visibility = 'hidden'; document.body.className = 'browsing'; }

function frame(now) {
  raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; let busy = false; const ease = (v, to, sp) => { const k = calm ? 1 : 1 - Math.exp(-dt * sp), r = v + (to - v) * k; if (Math.abs(to - r) > .004) { busy = true; return r; } return to; };
  if (!inside && !grab) {
    goal.x += fling.x * dt; goal.y += fling.y * dt; fling.x *= Math.exp(-dt * 3); fling.y *= Math.exp(-dt * 4); limit(goal); const k = 1 - Math.exp(-dt * 6); cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k; if (Z !== gz) { Z = 1 / (1 / Z + (1 / gz - 1 / Z) * k); if (Math.abs(Z / gz - 1) < .0008) Z = gz; }
    if (Math.hypot(goal.x - cam.x, goal.y - cam.y) > .15 || Math.hypot(fling.x, fling.y) > 3 || Z !== gz) busy = true;
  }
  night = ease(night, lit ? 1 : 0, 8); for (const s of starts) { s.glow = ease(s.glow, s.lit ? 1 : 0, 8); s.lift = ease(s.lift, s.hot ? 1 : 0, 9); }
  if (dir) { t = clamp(t + dir * dt / 1.25, 0, 1); busy = true; if (t === 1) { dir = 0; draw(); arrived(); } else if (t === 0) { dir = 0; draw(); outside(); } }
  draw(); if (busy) wake();
}
function resize() {
  const first = !W, b = first ? 1 : bendAt(gz); W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; tall = H > W;
  zFar = (tall ? Math.min(W * .45, H * .3) : Math.min(H * .455, W * .31)) / GR; zNear = Math.max(zFar * 1.4, tall ? .52 : clamp(H / 1500, .46, .8)); if (first || b > .98) gz = zFar; else gz = clamp(gz, zFar, 1.3); Z = gz;
  [VX, VY, R] = tall ? [W * .5, H * .28, Math.min(W * .37, H * .22)] : [W * .7, H * .5, Math.min(H * .37, W * .235)];
  const k = Math.min(devicePixelRatio || 1, 1.5), g = Math.min(devicePixelRatio || 1, 2); deep.width = W * k; deep.height = H * k; view.width = W * g; view.height = H * g; bend = bendAt(Z); [CX, CY] = middle(bend);
  if (first) { cam.x = goal.x = 2 * GW; cam.y = goal.y = REST; } limit(goal); Object.assign(cam, goal); paintDesk(); if (lit) focusOn(null); if (inside) { buildSheet(inside); aim(); } draw(); wake();
}
for (const s of starts) Object.assign(s, { glow: 0, lift: 0 });
if (matchMedia('(pointer: coarse)').matches) $('how').textContent = '拖着转动它，点一下就靠近。';

const touch = new Map(); let pinch = 0, downAt = 0; const span = () => { const [a, b] = [...touch.values()]; return [Math.hypot(a.x - b.x, a.y - b.y), (a.x + b.x) / 2, (a.y + b.y) / 2]; };
view.addEventListener('pointerdown', e => { if (inside || e.button) return; try { view.setPointerCapture(e.pointerId); } catch {} touch.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touch.size === 2) { grab = null; pinch = span()[0]; moved = 99; return; } if (touch.size > 2) return; gz = Z; Object.assign(goal, cam); grab = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, lx: e.clientX, ly: e.clientY, lt: e.timeStamp }; moved = 0; fling.x = fling.y = 0; });
let over = null;
view.addEventListener('pointermove', e => {
  if (touch.has(e.pointerId)) touch.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touch.size === 2 && pinch) { const [d, x, y] = span(); zoomAt(x, y, d / pinch); pinch = d; return; }
  if (grab) {
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y; moved = Math.max(moved, Math.hypot(dx, dy)); if (moved < 6) return; view.classList.add('held'); cam.x = grab.cx - dx / Z; cam.y = grab.cy - dy / Z; limit(cam); Object.assign(goal, cam);
    const ms = Math.max(8, e.timeStamp - grab.lt); fling.x = fling.x * .6 - (e.clientX - grab.lx) / Z / ms * 400; fling.y = fling.y * .6 - (e.clientY - grab.ly) / Z / ms * 400; grab.lx = e.clientX; grab.ly = e.clientY; grab.lt = e.timeStamp; wake(); return;
  }
  if (e.pointerType !== 'touch' && !inside) hover(e.clientX, e.clientY);
});
function hover(x, y) { const h = pick(x, y), s = h?.s ?? null; view.classList.toggle('over', !!s || (!legible() && Math.hypot(x - CX, y - CY) < GR * Z)); if (s === over) return; if (over) over.hot = false; over = s; const tags = threads.some(h => h.far) && lit; if (s && legible()) { s.hot = true; s.k0 = h.k; ask(s, lit ? (tags ? 380 : 110) : 240); } else ask(null, tags ? 1400 : 260); wake(); }
view.addEventListener('pointerleave', () => { if (over) over.hot = false; over = null; if (lit && !inside) ask(null, threads.some(h => h.far) ? 1400 : 260); });
const drop = e => { touch.delete(e.pointerId); if (touch.size < 2) pinch = 0; if (!grab) return; if (moved < 6 || e.timeStamp - grab.lt > 80 || calm) fling.x = fling.y = 0; const v = Math.hypot(fling.x, fling.y), m = 1500; if (v > m) { fling.x *= m / v; fling.y *= m / v; } grab = null; view.classList.remove('held'); wake(); };
view.addEventListener('pointerup', drop); view.addEventListener('pointercancel', drop);
view.addEventListener('click', e => {
  if (moved > 6 || inside) return; if (!legible()) { if (Math.hypot(e.clientX - CX, e.clientY - CY) < GR * Z * 1.02) { const h = nearest(e.clientX, e.clientY), [gx] = under(e.clientX, e.clientY), k = Math.round(gx / GW); flyTo(k * GW, h && h.k === k ? mix(READ, h.s.y, .5) : READ, zNear); } return; }
  const h = pick(e.clientX, e.clientY); if (!h) return focusOn(null); if (e.pointerType === 'touch' && lit !== h.s) { h.s.k0 = h.k; focusOn(h.s); } else enter(h.s, h.k);
});
let idle = 0;
addEventListener('wheel', e => {
  e.preventDefault(); const now = performance.now();
  if (inside) { const x = e.target.closest?.('.text'); if (x && x.scrollHeight > x.clientHeight + 2) { const b = x.scrollTop; x.scrollTop += e.deltaY; if (x.scrollTop !== b) { idle = now; return; } } if (e.deltaY < -4 && t === 1 && now - idle > 260) leave(); idle = now; return; }
  if (now - idle < 260) { idle = now; return; } if (lit) focusOn(null);
  zoomAt(e.clientX, e.clientY, Math.exp(clamp(e.deltaY * (e.deltaMode ? 32 : 1), -160, 160) * (e.ctrlKey ? -.009 : .0026)));
}, { passive: false });
addEventListener('keydown', e => { if (inside) { if (['Escape', 'ArrowUp', 'PageUp'].includes(e.key)) leave(); return; } if (e.key === 'Escape') return lit ? focusOn(null) : $('whole').click(); if (e.key === '+' || e.key === '=') zoomAt(CX, CY, 1.25); if (e.key === '-') zoomAt(CX, CY, .8); const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); flyTo(goal.x + d[0] * GW * .5, goal.y + d[1] * 260); });
$('back').onclick = leave; $('whole').onclick = () => { focusOn(null); flyTo(Math.round(goal.x / GW) * GW, REST, zFar); };
function setNear(v) { // 夹角在这个数以内的算近亲
  $('deg').textContent = v + '°'; $('lim').value = v; starts.forEach((s, i) => s.kin = starts.map((_, j) => [j, Math.round(ang[i][j]) + '°']).filter(([j]) => j !== i && ang[i][j] <= v).sort((a, b) => ang[i][a[0]] - ang[i][b[0]]));
  if (lit) { const s = lit; lit = null; focusOn(s); }
}
$('lim').oninput = e => { const s = lit ?? shown; setNear(+e.target.value); if (s && !lit && legible()) focusOn(s); };
$('list').append(...starts.map(s => { const b = el('button', '', s.name + (s.sub ? '，' + s.sub : '')); b.onfocus = () => { if (!b.matches(':focus-visible') || inside) return; flyTo(wrap(s.g) * GW + s.x, s.y, Math.max(gz, zNear)); clearTimeout(asked); focusOn(null); ask(s, 900); }; b.onclick = () => enter(s); return b; }));
let rs; new ResizeObserver(() => { clearTimeout(rs); rs = setTimeout(() => { if (document.documentElement.clientWidth !== W || document.documentElement.clientHeight !== H) resize(); }, 120); }).observe(document.documentElement);
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
setNear(NEAR); resize();
const origin = starts.find(s => s.name === decodeURIComponent(location.hash.slice(1)));
if (origin) { // 从这个起点里面退出来
  history.replaceState(null, '', location.pathname); const s = origin, saved = JSON.parse(sessionStorage.getItem('goreView') || 'null'), old = saved?.name === s.name ? saved : null;
  Z = gz = clamp(old?.z ?? zNear, zFar, 1.3); inside = null; bend = bendAt(Z); [CX, CY] = middle(bend); s.k = s.g; Object.assign(cam, old ? { x: old.x + (s.g - old.k) * GW, y: old.y } : { x: s.g * GW, y: READ }); limit(cam); Object.assign(goal, cam); inside = s; s.gx = s.g * GW + s.x; buildSheet(s); aim(); t = 1; document.body.className = 'inside'; draw(); setTimeout(leave, 60);
}
