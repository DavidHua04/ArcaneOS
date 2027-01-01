// 每个技能一段戏：ACTS[干员][技能名]。没写的会照技能说明里的字演一段通用的（见 acts.js 的 byWords）
const ACTS = {
  罪偶: {
    async 缚身(D) {
      D.light(); const es = [D.foe(3, 0, { hp: 5200 }), D.foe(4, 1), D.foe(4, -1)]; await wait(.6);
      es.slice(1).forEach(e => D.walk(e, 2, e.side, 5)); const e = es[0]; D.walk(e, 2, 0, .7); await wait(.7);
      const t = D.thread(D.head, () => at3(e)); await wait(.22, k => { t.k = k; }); spark(at3(e)); e.still = true;
      for (let i = 0; i < 3; i++) { await wait(1, k => { e.lift = .16 + Math.sin(k * 20) * .012; e.lean = Math.sin(k * 38) * .06; }); hurt(e, D.atk * .8 * .8, { show: true, keep: true }); }
      e.lean = 0; await wait(.25, k => { e.lift = .16 * (1 - k); t.k = 1 - k; }); t.cut(); await wait(.9);
    },
    async 牵尸(D) {
      D.light(); const a = D.foe(2, 0, { hp: 700 }), b = D.foe(4, 0, { hp: 6400 }), c = D.foe(4, 1, { hp: 6400 }); await wait(.6);
      bolt(D.head(), a, () => {}); await wait(.36); a.hp = 0; a.flash = .6; a.noBar = true; a.still = true; await wait(.4, k => { a.lean = -.45 * k; a.lift = -.12 * k; }); await wait(.5);
      const t = [-.12, 0, .12].map(o => D.thread(() => [a.x + o, a.y + 9, a.z], () => [a.x + o + a.lean * .5, a.y + a.lift + .7, a.z])); await wait(.35, k => t.forEach(x => { x.k = k; }));
      a.turned = true; await wait(.7, k => { const q = smooth(0, 1, k); a.lean = -.45 * (1 - q); a.lift = -.12 * (1 - q); }); ring(a.x, a.y, a.z, .9);
      await D.walk(a, 3.25, 0, 1.3); for (let i = 0; i < 4; i++) { const v = i % 2 ? c : b; slash(at3(v), [1, 0], '#fff'); a.lean = .2; hurt(v, 900, { show: true, keep: true }); await wait(.55, k => { a.lean = .2 * (1 - k); }); }
      await D.walk(a, 6, 0, 1.4); t.forEach(x => x.cut()); kill(a); await wait(.6);
    },
    async 垂线狱卒(D) {
      D.light(); await wait(.5); D.light(gridOf(D.p.op, 2)); D.card.glow = .25; ring(D.card.x, D.card.y, D.card.z, 4, '#fff', .9);
      const crew = [[2, 0], [3, 1], [3, -1]].map(([f, s], i) => { const [x, y, z] = D.spot(f, s), q = map.posts.filter(p => p !== D.p && !p.high)[i], k = { layer: q.layer, x, y, z, lift: 3, alpha: 0, scale: .8, glow: 0, tint: [1, 1, 1] }; ghosts.push(k); return k; });
      for (const k of crew) await wait(.3, u => { k.alpha = Math.min(1, u * 3); k.lift = 3 * (1 - u * u); });
      crew.forEach(k => ring(k.x, k.y, k.z, .9)); const es = [D.foe(5, 0), D.foe(4, 2), D.foe(4, -2)], ts = crew.map(k => D.thread(D.head, () => [k.x, k.y + k.lift + 1.1, k.z])); await wait(.3, u => ts.forEach(t => { t.k = u; }));
      for (let i = 0; i < 5; i++) { crew.forEach((k, j) => { const e = es[j]; slash(at3(e), [1, 0], '#fff', 1.25); hurt(e, 1290, { show: true, keep: true }); }); await wait(.62, u => crew.forEach((k, j) => { const e = es[j], q = Math.sin(Math.min(1, u * 3) * 3.14) * .22; k.glow = .5 * (1 - u); const [x, , z] = D.spot(...[[2, 0], [3, 1], [3, -1]][j]); k.x = x + (e.x - x) * q; k.z = z + (e.z - z) * q; })); }
      es.forEach(kill); await wait(.5); await wait(.55, u => crew.forEach(k => { k.lift = u * u * 4; k.alpha = 1 - u * u; })); ts.forEach(t => t.cut()); D.card.glow = 0; await wait(.3);
    },
  },
  关钏: {
    async 心御(D) {
      D.light(); let w = 100; D.gauge = () => ['威势', w]; D.bar = 1; const e = D.foe(1, 0, { size: 1.6, hp: 40000 }); await wait(.8);
      for (const [to, cost] of [[.42, 0], [0, 3], [0, 5]]) { await wait(.45, k => { e.lean = -.25 * k; }); const b0 = D.bar; await wait(.08, k => { e.lean = mix(-.25, .3, k); }); slash([D.card.x, D.card.y + .8, D.card.z], [-D.p.dir[0], -D.p.dir[1]], '#e0303a', 1.6); shake = .16; D.card.glow = .7;
        if (cost) { ring(D.card.x, D.card.y, D.card.z, 1.6, '#fff', .5); await wait(.35, k => { D.bar = mix(b0, .012, Math.min(1, k * 3)); D.card.glow = .7 * (1 - k); }); const w0 = w; await wait(.4, k => { w = Math.round(w0 - cost * k); }); } else await wait(.5, k => { D.bar = mix(b0, to, Math.min(1, k * 3)); D.card.glow = .7 * (1 - k); }); e.lean = 0; await wait(.35); }
      strike(D.p, e, { exact: 2600, show: true, big: 1.7 }); await wait(.9);
    },
    async 斩意(D) {
      D.light(); const w = 100, line = w * .04 * D.atk * 2; D.gauge = () => ['威势', w]; const es = [D.foe(1, 0, { hp: 4600 }), D.foe(2, 0, { hp: 6400 })]; es.forEach(e => { e.line = line / e.max; }); await wait(.9);
      for (let i = 0; i < 9 && es.some(e => !e.dead); i++) { const e = es.find(e => !e.dead), extra = i && es[0].dead ? line : 0; D.card.push = 1; D.card.pd = [D.p.dir[0], 0, D.p.dir[1]]; slash(at3(e), D.face(e), '#fff', 1.3); hurt(e, D.atk * 2 - 300 + extra, { show: true, keep: true }); if (e.hp < line) { await wait(.28); await cleave([e]); await wait(.5); if (!es[1].dead) D.walk(es[1], 1, 0, .6); await wait(.7); } else await wait(.8); }
      await wait(.5);
    },
    async 神威(D) {
      const G = gridOf(D.p.op, 2), es = G.filter(([f, s]) => f > 0 && !D.high(f, s)).filter((_, i, a) => a.length < 9 || i % 2 === 0).slice(0, 8).map(([f, s], i) => D.foe(f + ((i % 3) - 1) * .12, s + ((i % 2) - .5) * .16, { hp: 30000, size: .9 + (i % 4) * .12 })); let w = 100; D.gauge = () => ['威势', w]; D.light(G);
      await wait(1.5, k => { w = Math.round(100 + 300 * smooth(0, 1, k)); D.card.glow = .3 * k; es.forEach(e => { e.lean = Math.sin(now * 40 + e.seed) * .05 * k; }); }); pace = .12; await wait(.07); pace = 1;
      const o = [D.card.x, D.card.y + .3, D.card.z]; mark(.75, (g, k) => { const q = smooth(0, .3, k), a = 1 - smooth(.45, 1, k), P = (r, t) => { const [x, y] = turn(D.p.dir, [Math.cos(t) * r, Math.sin(t) * r]); return project(o[0] + x, o[1], o[2] + y); }; const T0 = -1.35, T1 = -1.35 + 2.7 * q; g.globalAlpha = a; for (const [r0, r1, c] of [[1.2, 5.2, 'rgba(255,255,255,.28)'], [3.5, 5.1, 'rgba(255,255,255,.6)'], [4.55, 5.05, '#fff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 30; i++) { const t = mix(T0, T1, i / 30), p = P(r1 * (1 - .12 * Math.abs(t)), t); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } for (let i = 30; i >= 0; i--) { const t = mix(T0, T1, i / 30), p = P(mix(r1 * (1 - .12 * Math.abs(t)), r0 * (1 - .12 * Math.abs(t)), Math.sin(i / 30 * 3.14)), t); g.lineTo(p[0], p[1]); } g.fill(); } });
      D.card.push = 1; D.card.pd = [D.p.dir[0], 0, D.p.dir[1]]; flash = .5; shake = .4; await wait(.14); flash = 0; D.card.glow = 0; const n = D.atk * 5 * .03 * 1000 - 150; es.forEach(e => number(e, n)); await cleave(es, 1.3); w = 410; await wait(1.1);
    },
  },
  里兹: {
    async 贪多(D) {
      D.light(); D.gauge = () => ['阻挡', es.filter(e => e.in).length]; const es = []; const slot = i => [.55 + (i / 3 | 0) * .34, ((i % 3) - 1) * .3 + (i / 3 | 0) % 2 * .1];
      for (let i = 0; i < 6; i++) { const e = D.foe(3.4, 0, { hp: 9000, size: .85 }); es.push(e); D.walk(e, ...slot(i), 1.1).then(() => { e.in = true; }, () => {}); await wait(.55); if (i % 2) { const inn = es.filter(e => e.in), n = inn.length; if (n) { sweep(D, 1.5); inn.forEach(e => hurt(e, Math.max(30, D.atk * (2 - .2 * n) - 100), { show: true, keep: true })); } await wait(.5); } }
      await wait(.7); for (let i = 0; i < 2; i++) { sweep(D, 1.8); es.forEach(e => hurt(e, D.atk * .8 - 100, { show: true, keep: true })); await wait(1.7 * .7); }
    },
    async 分心(D) {
      D.light(); const es = [[.7, -.34], [.9, 0], [.7, .34]].map(q => D.foe(...q, { hp: 12000 })); await wait(.7);
      for (let i = 0; i < 7; i++) { const e = es[[0, 2, 1, 2, 0, 1, 2][i]], [x, y, z] = at3(e); mark(.5, (g, k) => { const [a, b, s] = project(x, y, z), r = s * (.75 - .3 * smooth(0, .4, k)); g.globalAlpha = 1 - smooth(.7, 1, k); g.strokeStyle = '#fff'; g.lineWidth = 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(a + u * r, b + v * r * .55); g.lineTo(a + u * r, b + v * r); g.lineTo(a + u * r * .55, b + v * r); g.stroke(); } }); await wait(.24); D.card.push = 1; D.card.pd = V3.unit([D.face(e)[0], 0, D.face(e)[1]]); slash([x, y, z], D.face(e), '#fff', 1.4); hurt(e, D.atk * 1.4 * 1.4 - 100, { show: true, keep: true }); await wait(.62); }
      await wait(.4);
    },
    async 求成(D) {
      D.light(); let s = 0; D.gauge = () => ['停手', s.toFixed(1) + ' 秒']; const es = [D.foe(3.4, 0, { hp: 26000, size: 1.3 })]; D.walk(es[0], .85, 0, 2.6).catch(() => {});
      await wait(2.7, k => { s = 8 * k; D.card.glow = .25 * k; }); s = 8; ring(D.card.x, D.card.y, D.card.z, 1.8);
      let left = 4; D.gauge = () => ['加速', left.toFixed(1) + ' 秒']; for (let i = 0; i < 12; i++) { const e = es[0]; D.card.push = 1; D.card.pd = [D.p.dir[0], 0, D.p.dir[1]]; slash([e.x + (Math.random() - .5) * .3, e.y + .3 + Math.random() * .4, e.z], [Math.random() - .5, Math.random() - .5], '#fff', 1.3); hurt(e, D.atk * 1.8 - 100, { show: i % 2 === 0, keep: true }); await wait(1.7 / 3 * .6, k => { left = 4 * (1 - (i + k) / 12); }); }
      kill(es[0]); await wait(.8);
    },
  },
//MORE
};
