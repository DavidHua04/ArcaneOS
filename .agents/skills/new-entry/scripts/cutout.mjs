// 抠掉纯色背景，存成透明的 webp
// node cutout.mjs 原图 输出.webp [--tolerance 70] [--holes 250] [--min 400] [--at x,y] [--keep x,y,半径]… [--preview 预览.jpg]
//   tolerance 和背景差多少以内算背景；holes 图里围起来的背景色大于多少像素才抠；min 小于多少像素的碎块丢掉
//   at 从哪里取背景色，不写就取左上角最多的颜色（提示词里要求那里留空）；keep 这一圈里不抠，可以写几次
import fs from 'node:fs';
import { open, nap } from './browser.mjs';
const args = process.argv.slice(2), opts = { keep: [] }, files = [];
for (let i = 0; i < args.length; i++) { if (!args[i].startsWith('--')) { files.push(args[i]); continue; } const k = args[i].slice(2), v = args[++i]; if (k === 'keep') opts.keep.push(v.split(',').map(Number)); else opts[k] = v; }
const [input, output] = files; if (!output) { console.log('用法：node cutout.mjs 原图 输出.webp [--tolerance 70] …'); process.exit(1); }
const ext = input.split('.').pop().toLowerCase(), source = `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${fs.readFileSync(input).toString('base64')}`;
const C = { t: +(opts.tolerance ?? 70), holes: +(opts.holes ?? 250), min: +(opts.min ?? 400), at: opts.at?.split(',').map(Number) ?? null, keep: opts.keep };
const b = await open(1100, 1100);
try {
  const r = await b.js(`(async C=>{
    const im=new Image();im.src=${JSON.stringify(source)};await im.decode();const W=im.naturalWidth,H=im.naturalHeight,n=W*H,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,W,H),d=D.data;
    let bg;if(C.at){const i=(C.at[1]*W+C.at[0])*4;bg=[d[i],d[i+1],d[i+2]]}else{const tally=new Map();const put=(x,y)=>{const i=(y*W+x)*4,k=(d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4),q=tally.get(k)??[0,0,0,0];for(let j=0;j<3;j++)q[j]+=d[i+j];q[3]++;tally.set(k,q)};for(let y=0;y<H*.22;y+=2)for(let x=0;x<W*.3;x+=2)put(x,y);const q=[...tally.values()].sort((a,b)=>b[3]-a[3])[0];bg=q.slice(0,3).map(v=>v/q[3])}
    const far=new Float32Array(n);for(let i=0;i<n;i++)far[i]=Math.hypot(d[i*4]-bg[0],d[i*4+1]-bg[1],d[i*4+2]-bg[2]);for(const [x,y,r] of C.keep)for(let v=Math.max(0,y-r);v<=Math.min(H-1,y+r);v++)for(let u=Math.max(0,x-r);u<=Math.min(W-1,x+r);u++)if(Math.hypot(u-x,v-y)<=r)far[v*W+u]=999;
    const groups=test=>{const id=new Int32Array(n).fill(-1),size=[],edge=[],q=new Int32Array(n);for(let s=0;s<n;s++){if(id[s]>=0||!test(s))continue;let a=0,z=0,e=false;q[z++]=s;id[s]=size.length;while(a<z){const p=q[a++],x=p%W;if(!x||x===W-1||p<W||p>=n-W)e=true;for(const t of [p-W,p+W,x?p-1:-1,x<W-1?p+1:-1])if(t>=0&&t<n&&id[t]<0&&test(t)){id[t]=size.length;q[z++]=t}}size.push(z);edge.push(e)}return{id,size,edge}};
    const B=groups(i=>far[i]<C.t),out=new Uint8Array(n);for(let i=0;i<n;i++)if(B.id[i]>=0&&(B.edge[B.id[i]]||B.size[B.id[i]]>C.holes))out[i]=1;const F=groups(i=>!out[i]);for(let i=0;i<n;i++)if(!out[i]&&F.size[F.id[i]]<C.min)out[i]=1;
    for(let i=0;i<n;i++){if(out[i]){d[i*4+3]=0;continue}const x=i%W;let near=false;for(const t of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1,i-2*W,i+2*W])if(t>=0&&t<n&&out[t])near=true;if(!near||far[i]===999)continue;const a=Math.max(.15,Math.min(1,far[i]/(C.t*2.2)));for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,(d[i*4+j]-bg[j]*(1-a))/a));d[i*4+3]=a*255}
    g.putImageData(D,0,0);return{W,H,bg:bg.map(Math.round),kept:F.size.filter(s=>s>=C.min).length,clear:Math.round(out.reduce((a,v)=>a+v,0)/n*100),url:c.toDataURL('image/webp',.88)}
  })(${JSON.stringify(C)})`);
  fs.writeFileSync(output, Buffer.from(r.url.split(',')[1], 'base64')); console.log(`${r.W}x${r.H}，背景色 ${r.bg}，抠掉 ${r.clear}%，留下 ${r.kept} 块，已存 ${output}`);
  // 预览：放在两种底色上，看边缘有没有残留
  if (opts.preview) { await b.js(`document.body.style.cssText='margin:0;display:flex;align-items:flex-start';document.body.innerHTML=['#1b1e22','#f3f1ea'].map(c=>'<img style="width:50%;background:'+c+'" src="${r.url}">').join('');0`); await nap(400); fs.writeFileSync(opts.preview, Buffer.from(await b.grab({ x: 0, y: 0, width: 1100, height: Math.ceil(550 * r.H / r.W), scale: 1 }), 'base64')); }
} finally { await b.close(); }
process.exit(0);
