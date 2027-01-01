// WebGL2 场景：方块（实例化）、立牌、地面字、立在身后的名字；镜头和投影
const glc = document.getElementById('gl'), gl = glc.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
const V3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); } };
const FOV = 1 / Math.tan(28 * Math.PI / 360);
const cam = { x: 0, y: 0, z: 0, d: 18, pitch: .92, yaw: -.1, sx: 0, sy: 0, fog: 60 }, view = { m: new Float32Array(16), eye: [0, 0, 0], R: [1, 0, 0], U: [0, 1, 0], F: [0, 0, -1], w: 1, h: 1 };
function aim() {
  const { x, y, z, d, pitch, yaw, sx, sy } = cam, cp = Math.cos(pitch), e = [x + d * Math.sin(yaw) * cp, y + d * Math.sin(pitch), z + d * Math.cos(yaw) * cp];
  const F = V3.unit(V3.sub([x, y, z], e)), R = V3.unit(V3.cross(F, [0, 1, 0])), U = V3.cross(R, F), a = view.w / view.h, n = .3, f = 120, A = -(f + n) / (f - n), Bz = -2 * f * n / (f - n), fx = FOV / a;
  // 裁剪坐标 = 投影 * 视图，再整体平移 sx、sy 个画面
  const row = (v, k) => [v[0] * k, v[1] * k, v[2] * k, -V3.dot(v, e) * k], w = [F[0], F[1], F[2], -V3.dot(F, e)], X = row(R, fx).map((v, i) => v + sx * w[i]), Y = row(U, FOV).map((v, i) => v + sy * w[i]), Z = w.map((v, i) => -A * v + (i === 3 ? Bz : 0));
  for (let i = 0; i < 4; i++) { view.m[i * 4] = X[i]; view.m[i * 4 + 1] = Y[i]; view.m[i * 4 + 2] = Z[i]; view.m[i * 4 + 3] = w[i]; }
  Object.assign(view, { eye: e, R, U, F });
}
function project(x, y, z) { const m = view.m, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * view.w / 2, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * view.h / 2, FOV * view.h / 2 / w]; }
function ray(px, py) { const a = view.w / view.h, nx = (px / view.w * 2 - 1 - cam.sx) * a / FOV, ny = (1 - py / view.h * 2 - cam.sy) / FOV; return view.F.map((v, i) => v + view.R[i] * nx + view.U[i] * ny); }
function groundAt(px, py, y = 0) { const d = ray(px, py), t = (y - view.eye[1]) / d[1]; return [view.eye[0] + d[0] * t, view.eye[2] + d[2] * t]; }

const program = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.3+7.)*.28+noise(p*5.1+3.)*.17;}`;
const FOG = `uniform vec3 eye;uniform vec4 fogc;uniform vec2 side;
vec3 fogged(vec3 c,vec3 P){float d=distance(P,eye);float a=1.-exp(-pow(d/fogc.w,3.));float b=smoothstep(side.y+.5,side.y+8.5,abs(P.x-side.x));return mix(c,fogc.rgb,clamp(max(a,b),0.,1.));}`;
const LIGHT = [-.52, .74, -.42];
const world = program(`uniform mat4 m;layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 ip;layout(location=3) in vec3 is;layout(location=4) in vec4 ik;layout(location=5) in vec3 ic;layout(location=6) in vec3 il;
out vec3 P,N,L,C;flat out vec3 S;flat out vec2 K;
void main(){vec3 q=v;q.xz*=1.-ik.y*(v.y);vec3 p=q*is;p.xz+=il.yz*v.y;float c=cos(ik.z),s=sin(ik.z);p.xz=mat2(c,s,-s,c)*p.xz;vec3 k=n;k.y+=ik.y*.5*(1.-abs(n.y));k.xz=mat2(c,s,-s,c)*k.xz;P=p+ip;N=normalize(k);L=v;C=ic;S=is;K=vec2(ik.x,ik.w);gl_Position=m*vec4(P,1);}`,
`in vec3 P,N,L,C;flat in vec3 S;flat in vec2 K;out vec4 o;uniform sampler2D hmap,tiles;uniform vec4 harea;uniform vec4 tarea;uniform float time,flash;uniform vec3 sun;${NOISE}${FOG}
float H(vec2 p){return texture(hmap,(p-harea.xy)/harea.zw).r*8.-1.;}
vec4 T(vec2 c){return any(lessThan(c,vec2(0)))||any(greaterThanEqual(c,tarea.xy))?vec4(0):texelFetch(tiles,ivec2(c),0);}
void main(){int k=int(K.x+.5);vec3 nn=normalize(N);bool up=nn.y>.75;vec3 a=abs(N);
vec2 f=up?L.xz*S.xz:(a.x>a.z?vec2(L.z*S.z,(L.y-.5)*S.y):vec2(L.x*S.x,(L.y-.5)*S.y)),fs=up?S.xz:(a.x>a.z?S.zy:S.xy);
float e=min(fs.x*.5-abs(f.x),fs.y*.5-abs(f.y)),px=fwidth(e)+.0005;vec3 c=C;
if(k==6){float g=step(abs(L.y-.55),.09)*step(.2,nn.z+nn.x*.3)*step(abs(f.x),fs.x*.3);c=mix(C,vec3(1.6,.16,.14),K.y>0.?g:0.);c*=.7+.6*max(dot(nn,sun),0.);c+=vec3(.18,.2,.22)*smoothstep(.03,0.,e);o=vec4(fogged(c,P),1);return;}
if(k==9){vec2 b=abs(L.xz);float bd=step(.45,max(b.x,b.y));if(bd<.5&&fract((P.x+P.z)*4.)>.42)discard;o=vec4(fogged(C,P),1);return;}
if(k==8){float fr=pow(1.-abs(dot(nn,normalize(eye-P))),1.6);vec3 q=mix(C*.62,vec3(.95,.98,1.),fr*.8)*(.72+.45*max(dot(nn,sun),0.))+.22*smoothstep(.03,0.,e);o=vec4(fogged(q,P),1);return;}
if(k==7){o=vec4(fogged(C*(.9+.35*max(dot(nn,sun),0.)),P),1);return;}
vec2 w=up?P.xz:vec2(P.x+P.z,P.y);float g=fbm(w*1.3+K.y),fine=noise(w*34.);
c*=.84+.26*g+.06*(fine-.5);
if(k==4){float v=smoothstep(.47,.5,fbm(w*3.+K.y))*smoothstep(.56,.5,fbm(w*3.+K.y));c=mix(vec3(.055,.06,.07),vec3(.17,.18,.2),pow(1.-abs(dot(nn,normalize(eye-P))),1.5));c+=vec3(1.,.5,.08)*v*.75;c+=vec3(.3,.31,.33)*smoothstep(.025,0.,e);}
if(k==0||k==2)c*=1.-.15*smoothstep(.42,.85,fbm(w*.9+31.))-.10*smoothstep(.6,.7,fbm(w*5.+K.y));
if(k==3&&!up){float r=fract(P.y*2.6),q=fract(f.x*3.+.5);c*=1.-.55*step(.3,r)*step(r,.72)*step(.2,q)*step(q,.8);}
if(k==5&&!up)c*=.8+.28*step(.5,fract(f.x*7.));
if(up){vec2 t=f;float m=max(abs(t.x),abs(t.y));
 if(k==2){float ln=smoothstep(px*1.5,0.,abs(m-.4)-.006);float cor=step(.27,min(abs(t.x),abs(t.y)));c=mix(c,c*.55,ln*(1.-cor)*.6);c=mix(c,vec3(.95),ln*cor*.85);c+=.13*smoothstep(.03,.0,e);}
 else if(k==0){c*=1.-.35*smoothstep(.02,0.,e);float cr=abs(fbm(w*1.7+K.y)-.5);c*=1.-.35*smoothstep(.012,0.,cr)*step(.45,hash(vec2(K.y)));}
 else if(k==1){c*=.92+.12*step(.5,fract((t.x+t.y)*1.));c*=1.-.25*smoothstep(.02,0.,e);}}
else {c*=.95+.25*smoothstep(.03,0.,fs.y*.5-f.y)*step(.2,S.y);c*=1.-.3*smoothstep(.0,-.5,f.y/fs.y)*.8;}
float lit=max(dot(nn,sun),0.),sh=1.;if(lit>0.){vec3 q=P+nn*.012;vec2 g=(q.xz-harea.xy)*5.,ds=sun.xz*5.,st=sign(ds),dt=1./abs(ds),ce=floor(g),tm=mix(fract(g),1.-fract(g),step(0.,ds))*dt;for(int i=0;i<26;i++){float t;if(tm.x<tm.y){t=tm.x;tm.x+=dt.x;ce.x+=st.x;}else{t=tm.y;tm.y+=dt.y;ce.y+=st.y;}float hh=q.y+sun.y*t;if(hh>6.)break;if(H(harea.xy+(ce+.5)*.2)>hh+.06){sh=0.;break;}}}
float ao=0.;if(up){for(int i=0;i<4;i++){vec2 d=i==0?vec2(.2,0):i==1?vec2(-.2,0):i==2?vec2(0,.2):vec2(0,-.2);ao+=clamp(H(P.xz+d)-P.y,0.,.5);}}else ao=.2*(1.-smoothstep(0.,.5,P.y));
c*=mix(vec3(.50,.56,.64),vec3(1.24,1.21,1.16),lit*sh)*(1.-.42*min(ao,1.));
vec2 cell=floor(P.xz+.5);vec4 t=T(cell);
if(up&&k<3&&S.x>.9){vec2 u=P.xz-cell;vec2 b=abs(u);
 if(k==1){int d=int(t.b*4.+.5);vec2 r=d==1?vec2(1,0):d==2?vec2(0,1):d==3?vec2(-1,0):vec2(0,-1);float al=dot(u,r),ac=abs(dot(u,vec2(-r.y,r.x)));float ch=step(abs(al+ac*.9-.12),.055)*step(ac,.24);float ph=fract(t.a*255./9.-time*.33);c=mix(c,vec3(.93,.15,.18),ch*(.1+.85*smoothstep(.75,1.,ph)));}
 if(t.r>.004){float ed=0.;vec2 sg=sign(u);if(T(cell+vec2(sg.x,0)).r<.05)ed=max(ed,step(.455,b.x));if(T(cell+vec2(0,sg.y)).r<.05)ed=max(ed,step(.455,b.y));float hs=step(.5,fract((P.x+P.z)*3.5));vec3 oc=vec3(1.,.47,.06);c=mix(c,oc,t.r*(.34+.1*hs));c=mix(c,oc*1.25,ed*t.r);c+=oc*.12*t.r*step(.47,max(b.x,b.y));}
 if(t.g>.004)c=mix(c,vec3(.95,.12,.16),t.g*(.35+.5*step(.44,max(b.x,b.y))));}
c=mix(c,vec3(dot(c,vec3(.33)))*1.7,flash);
o=vec4(fogged(c,P)+(hash(gl_FragCoord.xy)-.5)*.012,1);}`);
const board = program(`uniform mat4 m;uniform vec3 at,ax,ay;out vec2 T;out vec3 P;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);T=vec2(q.x,1.-q.y);P=at+ax*(q.x-.5)+ay*q.y;gl_Position=m*vec4(P,1);}`,
`in vec2 T;in vec3 P;out vec4 o;uniform highp sampler2DArray cards;uniform sampler2D one;uniform float layer,mode,alpha,glow;uniform vec3 tint;${NOISE}${FOG}
void main(){if(mode<1.5){vec4 c=texture(cards,vec3(T,layer));if(mode>.5){o=vec4(.05,.06,.08,c.a*.42*(1.-T.y*0.));o.a*=alpha;return;}if(c.a<.4)discard;vec3 k=c.rgb/max(c.a,.01);k*=1.06;k=mix(k,tint,glow);o=vec4(fogged(k,P),1.)*alpha;o.a=alpha;return;}
vec4 c=texture(one,T);float a=c.a*alpha;if(mode>2.5)a*=.9*smoothstep(.22,.42,fbm(P.xz*3.1)+.12)*(.75+.25*noise(P.xz*20.));o=vec4(tint*a,a);if(mode>2.5)o=vec4(fogged(tint,P)*a,a);}`);

const CUBE = (() => { const o = [], F = [[[0, 1, 0], [-.5, 1, -.5], [-.5, 1, .5], [.5, 1, .5], [.5, 1, -.5]], [[0, 0, 1], [-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5]], [[0, 0, -1], [.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [.5, 1, -.5]], [[1, 0, 0], [.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5]], [[-1, 0, 0], [-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]]]; for (const [n, a, b, c, d] of F) for (const v of [a, b, c, a, c, d]) o.push(...v, ...n); return new Float32Array(o); })();
const cubeBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.bufferData(gl.ARRAY_BUFFER, CUBE, gl.STATIC_DRAW);
const STRIDE = 16, put = (a, i, b) => { a.set([b.x, b.y, b.z, b.sx, b.sy, b.sz, b.kind, b.taper ?? 0, b.rot ?? 0, b.seed ?? 1, ...b.rgb, 0, b.lx ?? 0, b.lz ?? 0], i * STRIDE); };
function batch(usage) {
  const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  [[2, 3, 0], [3, 3, 3], [4, 4, 6], [5, 3, 10], [6, 3, 13]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, STRIDE * 4, o * 4); gl.vertexAttribDivisor(l, 1); });
  const aim0 = i => [[2, 3, 0], [3, 3, 3], [4, 4, 6], [5, 3, 10], [6, 3, 13]].forEach(([l, n, o]) => gl.vertexAttribPointer(l, n, gl.FLOAT, false, STRIDE * 4, (o + i * STRIDE) * 4));
  const b = { n: 0, data: new Float32Array(0), zs: null, set(list) { if (b.data.length < list.length * STRIDE) b.data = new Float32Array(list.length * STRIDE * 1.5 | 0); list.forEach((x, i) => put(b.data, i, x)); b.n = list.length; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, b.data, usage); }, 
    // 只画镜头附近的那一段
    part(z0, z1) { const find = z => { let l = 0, h = b.n; while (l < h) { const m = l + h >> 1; if (b.zs[m] < z) l = m + 1; else h = m; } return l; }, i = find(z0), n = find(z1) - i; if (n > 0) { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); aim0(i); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, n); } },
    draw() { if (b.n) { gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, b.n); } } };
  return b;
}
const still = batch(gl.STATIC_DRAW), base = batch(gl.STATIC_DRAW), moving = batch(gl.DYNAMIC_DRAW), emptyVao = gl.createVertexArray();
const tex = (unit, target = gl.TEXTURE_2D, min = gl.LINEAR, mag = gl.LINEAR) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
const hTex = tex(0, gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST), tTex = tex(1, gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST), cTex = tex(2, gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR), titleTex = tex(3, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR), nameTex = tex(4), hTexBig = tex(5, gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
let map, tiles, area;
const upload = (unit, t, c, mip) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); } };
function loadMap(M) {
  map = M; still.set(M.boxes); still.zs = M.boxes.map(b => b.z); base.set([{ x: (M.W - 1) / 2, y: -1.6, z: M.H / 2, sx: M.W + 60, sy: .6, sz: M.H + 80, kind: 0, rgb: [.2, .22, .24] }]);
  const Q = 5, x0 = -14, z0 = -10, w = (M.W + 28) * Q, h = (M.H + 20) * Q, a = new Uint8Array(w * h).fill(32); area = [x0 - .5, z0 - .5, w / Q, h / Q];
  for (const b of M.boxes) { if (b.sx < .15 && b.sy < .3) continue; const s = 1 - b.taper * .5, cx = b.x + b.lx * .5, cz = b.z + b.lz * .5, flip = Math.abs(Math.sin(b.rot)) > .9, hx = (flip ? b.sz : b.sx) * s / 2, hz = (flip ? b.sx : b.sz) * s / 2, v = clamp((b.y + b.sy * (1 - b.taper * .4) + 1) / 8 * 255, 0, 255); if (b.kind === 7 && b.sx > .5) continue; for (let y = Math.max(0, Math.round((cz - hz - area[1]) * Q)); y < Math.min(h, Math.round((cz + hz - area[1]) * Q)); y++) for (let x = Math.max(0, Math.round((cx - hx - area[0]) * Q)); x < Math.min(w, Math.round((cx + hx - area[0]) * Q)); x++) if (a[y * w + x] < v) a[y * w + x] = v; }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, hTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, a);
  tiles = new Uint8Array(M.W * M.H * 4);
  M.route.forEach(([c, y], i) => { const n = M.route[i + 1] ?? M.route[i], p = M.route[i + 1] ? [c, y] : M.route[i - 1], d = DIRS.findIndex(q => q[0] === n[0] - p[0] && q[1] === n[1] - p[1]) + 1, o = (y * M.W + c) * 4; tiles[o + 2] = (d % 4 || (d === 4 ? 0 : 0)) * 64; tiles[o + 3] = i % 9; if (d === 4) tiles[o + 2] = 255; });
  const L = M.posts.length; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, cTex); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, CARD.w / 2, CARD.h / 2, L);
  M.posts.forEach((p, i) => { p.layer = i; layCard(p); });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY); if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 2048; c.height = 400; g.font = font(HEAVY, 330); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('明日方舟干员', 1024, 214, 2000); upload(3, titleTex, c, true);
}
// 一张牌在远处用小图，点开的那个人另用一张大图
const small = document.createElement('canvas'); small.width = CARD.w / 2; small.height = CARD.h / 2;
function layCard(p, img) { const g = small.getContext('2d'); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, small.width, small.height); g.drawImage(drawCard(p.op, img), 0, 0, small.width, small.height); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, cTex); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, p.layer, small.width, small.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, small); }
let bigFor = null; gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, CARD.w, CARD.h, 1);
function loadBig(p, img) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D_ARRAY, hTexBig); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, CARD.w, CARD.h, 1, gl.RGBA, gl.UNSIGNED_BYTE, drawCard(p.op, img)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); bigFor = p.layer; }
let nameAspect = 1; function loadName(n) { const c = drawName(n); nameAspect = c.width / c.height; upload(4, nameTex, c); }
function resize() { const d = Math.min(devicePixelRatio || 1, 1.5); view.w = innerWidth; view.h = innerHeight; for (const c of [glc, fxc]) { c.width = view.w * d; c.height = view.h * d; } fx.setTransform(d, 0, 0, d, 0, 0); gl.viewport(0, 0, glc.width, glc.height); }
const CW = .94, CH = 1.41; let FOGC = [.835, .85, .86], nameInk = 0;
let flash = 0;
function render(time, cards, bodies, naming) {
  aim(); FOGC = landMix('fog', cam.z, map.H); gl.clearColor(...FOGC, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
  const fogs = u => { gl.uniform3fv(u.eye, view.eye); gl.uniform4f(u.fogc, ...FOGC, cam.fog); gl.uniform2f(u.side, (map.W - 1) / 2, map.W / 2); };
  let { p, u } = world; gl.useProgram(p); gl.uniformMatrix4fv(u.m, false, view.m); fogs(u); gl.uniform3fv(u.sun, V3.unit(LIGHT)); gl.uniform1f(u.time, time); gl.uniform1f(u.flash, flash); gl.uniform4f(u.harea, ...area); gl.uniform4f(u.tarea, map.W, map.H, 0, 0); gl.uniform1i(u.hmap, 0); gl.uniform1i(u.tiles, 1);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, map.W, map.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, tiles); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  base.draw(); { const top = ray(view.w / 2, 0), z0 = top[1] < -.12 ? view.eye[2] - top[2] / top[1] * view.eye[1] - 7 : cam.z - 52; still.part(Math.max(z0, cam.z - 60), view.eye[2] + 3); } moving.set(bodies); moving.draw();
  gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(emptyVao);
  ({ p, u } = board); gl.useProgram(p); gl.uniformMatrix4fv(u.m, false, view.m); fogs(u); gl.uniform1i(u.cards, 2);
  const quad = (at, ax, ay) => { gl.uniform3fv(u.at, at); gl.uniform3fv(u.ax, ax); gl.uniform3fv(u.ay, ay); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  gl.depthMask(false); gl.uniform1f(u.mode, 3); gl.uniform1i(u.one, 3); gl.uniform1f(u.alpha, 1); gl.uniform3f(u.tint, .97, .98, .98); const tw = map.W * .98; quad([(map.W - 1) / 2, .012, 2.6], [tw, 0, 0], [0, 0, -tw * 400 / 2048 * 1.18]);
  const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), lean = cam.pitch * .42, right = [cy, 0, -sy], up = [-sy * Math.sin(lean), Math.cos(lean), -cy * Math.sin(lean)], bx = LIGHT[0] / LIGHT[1], bz = LIGHT[2] / LIGHT[1];
  gl.uniform1f(u.mode, 1); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  for (const k of cards) { gl.uniform1f(u.layer, k.layer); gl.uniform1f(u.alpha, k.alpha * clamp(1 - k.lift * .25, 0, 1)); const s = k.scale ?? 1; quad([k.x - bx * k.lift, k.y + .02, k.z - bz * k.lift], right.map(v => v * CW * s), [-bx * CH * s, .01, -bz * CH * s]); }
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (naming && naming.alpha > .003) { gl.disable(gl.DEPTH_TEST); gl.uniform1f(u.mode, 2); gl.uniform1i(u.one, 4); gl.uniform1f(u.alpha, naming.alpha); { const c = nameInk; gl.uniform3f(u.tint, mix(1, .08, c), mix(1, .09, c), mix(1, .1, c)); } const h = naming.h, w = h * nameAspect; quad(naming.at, right.map(v => v * w), up.map(v => v * h)); gl.enable(gl.DEPTH_TEST); }
  gl.depthMask(true); gl.uniform1f(u.mode, 0); gl.uniform1i(u.one, 3);
  for (const k of [...cards].sort((a, b) => a.z - b.z)) { const big = k.layer === bigFor; gl.uniform1i(u.cards, big ? 5 : 2); gl.uniform1f(u.layer, big ? 0 : k.layer); gl.uniform1f(u.alpha, k.alpha); gl.uniform1f(u.glow, k.glow ?? 0); gl.uniform3fv(u.tint, k.tint ?? [1, 1, 1]); const s = k.scale ?? 1; if (naming?.top === k) gl.disable(gl.DEPTH_TEST); quad([k.x, k.y + k.lift + .03, k.z], right.map(v => v * CW * s), up.map(v => v * CH * s)); gl.enable(gl.DEPTH_TEST); }
}
