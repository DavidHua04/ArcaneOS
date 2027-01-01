// 每间房：stage(w) 画出不动的陈设，交回会动的部分。坐标以地面为 y=0，往上是负数，w 是房间多宽
const eyes = (x, y, r = 2.6, gap = 7) => [-1, 1].map(s => `<circle cx="${x + s * gap / 2}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="1.1"/><circle cx="${x + s * gap / 2 + .5}" cy="${y + .4}" r="${r * .45}" fill="${INK}"/>`).join('');

/* ---------- 神圣烧烤架 ---------- */
const FOOD = {
  skewer: { body: line('M0 0V-46', 2.6, C.brown) + many(4, i => path(box(-8 + (i % 2), -42 + i * 9.4, 16, 8, 2.5), i % 2 ? C.orange : C.brown, 1.7)).join(''), eye: [0, -37], lie: 8 },
  wing: { body: path('M-3 0Q-15 -7 -12 -19Q-9 -29 1 -27Q3 -35 12 -38Q18 -37 15 -31Q9 -25 10 -15Q10 -3 -3 0Z', C.orange, 1.9) + line('M-7 -8Q-2 -5 3 -8M-7 -14Q-3 -12 0 -14', 1.2), eye: [0, -20], lie: 9 },
  corn: { body: line('M0 0V-8', 3, C.brown) + path('M-8 -8Q-11 -30 0 -42Q11 -30 8 -8Z', C.tan, 1.9) + line('M-3.5 -10V-34M3.5 -10V-34M-9 -16H9M-9.5 -23H9.5M-8 -30H8', 1), eye: [0, -27], lie: 8 },
  sausage: { body: path('M-7 -4Q-9 -22 -6 -36Q0 -43 6 -36Q9 -22 7 -4Q0 3 -7 -4Z', C.red, 1.9) + line('M-4 -8L4 -12M-4 -15L4 -19', 1.6), eye: [0, -29], lie: 7 },
};
// 能叫作烧烤架的东西
const RACKS = {
  grill: { w: 88, h: 60, art: line('M-30 -40L-38 0M30 -40L38 0M-34 -16H34', 3.4) + path('M-44 -58H44L36 -36H-36Z', C.dark, 2.2) + many(5, i => path(box(-29 + i * 12.5, -50, 7, 4), C.orange, 1)).join('') + line('M-47 -60H47M-36 -60V-57M-24 -60V-57M-12 -60V-57M0 -60V-57M12 -60V-57M24 -60V-57M36 -60V-57', 2.6) },
  cart: { w: 78, h: 66, art: path('M-34 -54H34L27 -22H-28Z', C.steel, 2) + line('M-32 -46H32M-30 -38H30M-29 -30H29M-22 -54L-19 -22M-10 -54L-9 -22M2 -54V-22M14 -54L12 -22M26 -54L21 -22M34 -54L43 -65H51M-28 -22L-24 -10H28L27 -22', 1.7) + path(oval(-20, -5, 5), C.dark, 2) + path(oval(22, -5, 5), C.dark, 2) },
  radiator: { w: 84, h: 62, art: many(7, i => path(box(-42 + i * 12, -58, 10, 50, 4.5), C.white, 1.9)).join('') + line('M-46 -16H-42M42 -16H56V0M-34 -8V0M34 -8V0', 3) },
};
const ROOMS = {};
ROOMS['神圣烧烤架'] = (g, w) => {
  const wide = w > 520, spots = [{ kind: 'grill', x: w * .4 }, { kind: 'cart', x: w * (wide ? .69 : .72) }, { kind: 'radiator', x: w * (wide ? .15 : .14) }], shelf = w - (wide ? 62 : 44), names = Object.keys(FOOD);
  g.append(svg('g', {}, path(box(shelf - 36, -156, 72, 156), '#c9b48b', 2.2) + many(3, i => line(`M${shelf - 36} ${-104 + i * 52 - (i === 2 ? 3 : 0)}H${shelf + 36}`, 3)).join('') + `<rect x="${shelf - 32}" y="-152" width="64" height="46" fill="#8d7a56" opacity=".35"/><rect x="${shelf - 32}" y="-101" width="64" height="47" fill="#8d7a56" opacity=".35"/><rect x="${shelf - 32}" y="-49" width="64" height="45" fill="#8d7a56" opacity=".35"/>`));
  const back = svg('g'), front = svg('g', { 'pointer-events': 'none' }); g.append(back, front); let holy = 0, chosen = 0, hits = 0, broke = -9, time = 0;
  for (const s of spots) {
    const r = RACKS[s.kind], half = side => { const id = 'cut' + s.kind + side, zig = [[0, -90], [-5, -60], [6, -46], [-5, -32], [5, -16], [0, 9]], far = side * 90; return `<clipPath id="${id}"><path d="${poly([...zig, [far, 9], [far, -90]])}"/></clipPath><g class="half"><g clip-path="url(#${id})">${r.art}</g></g>`; };
    s.g = svg('g', { class: 'hit', transform: `translate(${s.x} 0)` }, `<rect x="${-r.w / 2 - 6}" y="${-r.h - 10}" width="${r.w + 12}" height="${r.h + 10}" fill="transparent"/><g class="all">${half(-1)}${half(1)}<g class="cracks"></g></g>`); s.smoke = svg('g', { transform: `translate(${s.x} ${-r.h})` }); s.all = s.g.querySelector('.all'); s.halves = [...s.g.querySelectorAll('.half')]; s.cracks = s.g.querySelector('.cracks'); s.split = 0; s.want = 0; s.shake = 0; back.append(s.g, s.smoke);
    s.g.addEventListener('click', e => { if (spots[holy] !== s) return; e.stopPropagation(); strike(s, r); });
  }
  const foods = names.flatMap((kind, k) => many(wide ? 7 : 5, i => { const f = FOOD[kind], e = svg('g', {}, `<g>${f.body}<g class="eyes">${eyes(...f.eye)}</g></g>`); front.append(e); const row = k - 1; return { kind, k, i, e, turn: e.firstChild, look: e.querySelector('.eyes'), f, x: k ? shelf - 27 + i * (wide ? 4.4 : 6) : 0, y: k ? -107 + row * 52 - 4 + (k === 3 ? -2 : 0) : 0, a: k ? 78 + (i % 3) * 5 : 0, tilt: k ? 78 + (i % 3) * 5 : 0, phase: i * .37, wait: 0 }; }));
  const seats = foods.filter(f => !f.k).length, seat = f => { const s = spots[holy], side = f.i % 2 ? 1 : -1, d = RACKS[s.kind].w / 2 + 16 + (f.i >> 1) * (wide ? 29 : 25); let x = s.x + side * d, s2 = side; if (x < 14 || x > shelf - 46) { x = s.x - side * (d + (wide ? 74 : 40)); s2 = -side; } return [clamp(x, 14, shelf - 44), f.i % 3 === 2 ? -34 - (f.i % 2) * 14 : 0, s2]; };
  foods.forEach(f => { if (!f.k) { [f.x, f.y] = seat(f); } });
  function strike(s, r) {
    hits++; s.shake = 1; if (hits < 3) { seed = holy * 9 + hits * 5; let x = jit(r.w * .3), y = -r.h + 4, d = `M${N(x)} ${N(y)}`; for (let i = 0; i < 4; i++) d += `L${N(x += jit(9))} ${N(y += r.h * .17)}`; s.cracks.innerHTML += line(d, 2.4); return; }
    hits = 0; broke = time; s.want = 1; s.cracks.innerHTML = ''; holy = (holy + 1) % spots.length; const t = spots[holy]; t.want = 0; chosen = (chosen + 1) % names.length; for (const f of foods) { f.wait = f.k === chosen ? .55 + f.i * .09 : 0; if (f.k !== chosen) { f.tilt = 82 + (f.i % 3) * 6; f.fall = true; } }
  }
  const puffs = many(4, i => i / 4);
  return (t, dt) => {
    time = t; const s0 = spots[holy], since = t - broke;
    spots.forEach((s, i) => { s.split += (s.want - s.split) * Math.min(1, dt * 9); s.shake = Math.max(0, s.shake - dt * 2.6); s.all.setAttribute('transform', s.shake ? `translate(${N(Math.sin(t * 60) * 5 * s.shake)} 0)` : ''); s.halves.forEach((h, j) => h.setAttribute('transform', `translate(${N((j ? 1 : -1) * s.split * 7)} ${N(s.split * 3)}) rotate(${N((j ? 1 : -1) * s.split * 21)} ${(j ? 1 : -1) * 34} 0)`)); s.g.style.cursor = i === holy ? '' : 'inherit'; s.smoke.innerHTML = i === holy && since > .5 ? puffs.map(p => { const v = (t * .32 + p) % 1; return `<path d="${oval(Math.sin(v * 5 + p * 9) * 9, -v * 62 - 6, 3 + v * 9, 2.5 + v * 6)}" fill="none" stroke="${INK}" stroke-width="1.6" opacity="${v < .15 ? v / .15 : 1 - v}"/>`; }).join('') : ''; });
    for (const f of foods) {
      const live = f.k === chosen && since > f.wait; f.look.setAttribute('visibility', live ? 'visible' : 'hidden');
      if (live) { const guard = hits > 0 || s0.shake > 0, [hx, hy, side] = seat(f), tx = guard ? s0.x + (f.i - (seats - 1) / 2) * (wide ? 15 : 17) : hx, ty = guard ? -6 - (f.i % 2) * 24 : hy, dx = tx - f.x, v = Math.min(1, dt * (guard ? 7 : 3.4)); f.x += dx * v; f.y += (ty - f.y) * v; const walk = Math.abs(dx) > 3, bow = guard ? Math.sin(t * 22 + f.i) * 7 : walk ? Math.sin(t * 13 + f.i) * 13 : -side * 62 * ease((Math.sin(t * 1.5 - f.phase * .5) + .25) / .9), hop = walk ? -Math.abs(Math.sin(t * 13 + f.i)) * 7 : hy ? Math.sin(t * 2 + f.phase * 4) * 5 : 0; f.a += (bow - f.a) * Math.min(1, dt * 12); f.lift = hop; }
      else if (f.k !== chosen) { f.lift = 0; f.a += (f.tilt - f.a) * Math.min(1, dt * 11); if (f.fall) { f.v = (f.v ?? 0) + dt * 620; f.y = Math.min(onShelf(f) ? f.y : -2 - (f.i % 2) * 3, f.y + (onShelf(f) ? 0 : f.v * dt)); if (f.y >= -5) { f.fall = false; f.v = 0; } } }
      f.e.setAttribute('transform', `translate(${N(f.x)} ${N(f.y + (f.lift ?? 0))})`); f.turn.setAttribute('transform', `rotate(${N(f.a)}) ${Math.abs(f.a) > 70 ? `translate(${-f.f.lie * .8} 0)` : ''}`);
    }
  };
  function onShelf(f) { return f.x > shelf - 40; }
};

/* ---------- 逆丧尸 ---------- */
const BODY = { // 朝右站着的样子
  duck: { art: line('M-6 -14L-8 0H-2M5 -14L4 0H10', 3) + path('M-17 -26Q-18 -13 -2 -12Q15 -12 15 -27Q15 -38 9 -44L12 -62Q14 -70 22 -68L31 -63L21 -60L19 -42Q22 -30 15 -20', C.brown, 2) + line('M-12 -28Q-4 -20 5 -25M-10 -34Q-5 -30 0 -32', 1.5), eye: [19, -64], x: 1, lie: -16, h: 70 },
  chicken: { art: line('M-6 -12L-9 0M6 -12L8 0', 5, C.white) + line('M-6 -12L-9 0M6 -12L8 0', 1.4) + path('M-19 -24Q-20 -43 0 -44Q20 -43 19 -24Q15 -9 0 -9Q-15 -9 -19 -24Z', C.orange, 2) + path('M-15 -30Q-27 -30 -24 -19Q-16 -17 -13 -23M15 -30Q27 -30 24 -19Q16 -17 13 -23', C.orange, 1.8) + line('M-6 -34Q0 -38 6 -34', 1.4), lie: -14, h: 46 },
  fish: { art: path('M-9 0Q-1 -6 0 -13Q-13 -27 -9 -46Q-4 -60 3 -62Q12 -53 12 -40Q12 -24 4 -13Q6 -5 13 -1Q2 -3 -9 0Z', C.steel, 2) + line('M-4 -26L6 -31M-6 -34L8 -39M-4 -20L4 -23', 1.8, C.leaf), eye: [3, -51], x: 1, lie: -11, h: 62 },
};
const LIVE = {
  duck: line('M-3 -10L-4 0H2M5 -10V0H11', 2.4, C.orange) + path('M-23 -26Q-20 -9 0 -9Q17 -10 15 -25L14 -34Q20 -45 11 -48Q2 -49 3 -37Q3 -28 -6 -28Q-16 -27 -23 -26Z', C.white, 2) + path('M17 -42L29 -39L17 -36Z', C.orange, 1.6) + `<circle cx="12" cy="-42" r="1.8" fill="${INK}"/>` + line('M-12 -20Q-4 -14 5 -20', 1.5),
  chicken: line('M-3 -10L-4 0H3M5 -10V0H11', 2.2, C.orange) + path('M-22 -36Q-22 -9 0 -9Q17 -10 15 -28L15 -38Q16 -47 9 -47Q2 -46 2 -36Q-4 -27 -12 -30Q-17 -32 -22 -36Z', '#efe3cc', 2) + path('M4 -46Q3 -53 8 -50Q11 -56 13 -50Q18 -52 14 -45Z', C.red, 1.5) + path('M15 -42L23 -39L15 -37Z', C.orange, 1.4) + path('M14 -36Q19 -34 16 -29Q12 -31 14 -36Z', C.red, 1.2) + `<circle cx="11" cy="-41" r="1.7" fill="${INK}"/>`,
  fish: path('M-22 -4L-13 -12Q-2 -22 12 -14Q18 -10 19 -8Q12 1 -1 1Q-9 0 -13 -5L-23 -15Z', C.pink, 1.9) + `<circle cx="11" cy="-10" r="1.8" fill="${INK}"/>` + line('M3 -15Q-1 -8 3 -2', 1.3),
};
ROOMS['逆丧尸'] = (g, w) => {
  const wide = w > 520, table = w * (wide ? .46 : .5), half = wide ? 104 : 74, top = -66, cab = w - (wide ? 66 : 44), pen = wide ? 74 : 50, tank = wide ? 168 : 0, door = 0, tallest = wide ? 92 : 112;
  g.append(svg('g', {}, path(box(cab - 40, -tallest, 80, tallest), '#b98a55', 2.2) + line(`M${cab} ${4 - tallest}V-4M${cab - 6} -60V-50M${cab + 6} -60V-50M${cab - 36} ${4 - tallest}H${cab + 36}M${cab - 36} -5H${cab + 36}`, 1.8)));
  const coop = svg('g', {}, line(`M${pen - 40} 0V-58H${pen + 40}V0M${pen - 40} -4H${pen + 40}`, 3) + many(7, i => line(`M${pen - 30 + i * 10} -58V-4`, 1.3)).join('')), far = svg('g'), mid = svg('g'), near = svg('g', { 'pointer-events': 'none' });
  const pool = svg('g', {}, wide ? path(box(tank - 27, -52, 54, 52), '#a9c9bb', 2.2) + `<path d="M${tank - 26} -42q6.5 -5 13 0t13 0t13 0t13 0" fill="none" stroke="${INK}" stroke-width="1.6"/>` : path(box(pen + 48, -36, 40, 36), '#a9c9bb', 2) + line(`M${pen + 50} -28q4.5 -4 9 0t9 0t9 0t9 0`, 1.4)); const tx = wide ? tank : pen + 68;
  const board = svg('g', {}, path(poly([[table - half + 14, top], [table - half + 8, 0]], false), '', 5) + path(poly([[table + half - 14, top], [table + half - 8, 0]], false), '', 5) + path(`M${table - half} ${top}H${table + half}L${table + half + 3} ${top + 17}` + many(8, i => `q${-(half * 2 + 6) / 16} 9 ${-(half * 2 + 6) / 8} 0`).join('') + 'Z', C.white, 2.2) + line(`M${table - half + 4} ${top + 9}H${table + half - 4}`, 1.4, C.red));
  g.append(pool, far, board, coop, mid, near);
  const plates = ['fish', 'chicken', 'duck', 'fish', 'chicken'].slice(0, wide ? 5 : 4), gap = half * 2 / plates.length; plates.forEach((k, i) => board.insertAdjacentHTML('beforeend', path(oval(table - half + gap * (i + .5), top - 3, gap * .43, 4), C.white, 1.8)));
  const make = (kind, i, home) => { const b = BODY[kind], e = svg('g', { class: 'hit' }, `<rect x="-24" y="${-b.h - 6}" width="50" height="${b.h + 8}" fill="transparent"/><g>${b.art}${b.eye ? `<circle cx="${b.eye[0]}" cy="${b.eye[1]}" r="3" fill="#fff" stroke="${INK}" stroke-width="1.2"/>` : ''}<g class="bite"></g></g>`), z = { kind, i, e, b, turn: e.children[1], bite: e.querySelector('.bite'), home, x: home[0], y: home[1], a: -84, state: 'dish', since: 0, dir: 1, visitor: i < 0 }; mid.append(e); e.addEventListener('click', ev => { if (z.state !== 'walk') return; ev.stopPropagation(); z.marked = true; }); return z; };
  const guest = make('duck', -1, [-40, 0]); guest.state = 'walk'; guest.a = 0; const all = [guest, ...plates.map((k, i) => make(k, i, [table - half + gap * (i + .5) + BODY[k].lie * -.9 - (k === 'chicken' ? 0 : -4), top - 6]))];
  const homes = { duck: [pen - 17, -5], chicken: [pen + 19, -5], fish: [tx, wide ? -14 : -9] }, live = Object.entries(LIVE).map(([kind, art]) => { const e = svg('g', {}, `<g>${art}</g>`); (kind === 'fish' ? pool : far).append(e); return { kind, e, turn: e.firstChild, x: homes[kind][0], y: homes[kind][1], home: homes[kind], dir: 1, prey: null }; });
  const man = svg('g', {}, '<g></g>'); near.append(man); let up = true, mx = cab, my = -tallest, calmFor = 0;
  const person = (sit, t) => { const kick = Math.sin(t * 9) * 5, arm = Math.sin(t * 11) * 4; return (sit ? line(`M-7 -3L${N(-11 + kick)} 14L${N(-8 + kick * 1.6)} 27M7 -3L${N(11 - kick)} 14L${N(14 - kick * 1.6)} 27`, 7) : line(`M-5 -34L${N(-6 + kick)} 0H${N(-1 + kick)}M5 -34L${N(6 - kick)} 0H${N(11 - kick)}`, 7)) + `<g transform="translate(0 ${sit ? 0 : -34})">` + path('M-13 2Q-15 -30 -8 -38H8Q15 -30 13 2Z', C.white, 2) + line('M0 -36V1M-9 -14H-4', 1.5) + (sit ? path(`M-10 -33L-21 ${N(-44 + arm)}L-15 ${N(-55 + arm)}L-9 ${N(-52 + arm)}L-13 -44L-5 -34Z`, C.white, 1.8) + path(`M10 -33L21 ${N(-44 - arm)}L15 ${N(-55 - arm)}L9 ${N(-52 - arm)}L13 -44L5 -34Z`, C.white, 1.8) : path('M-12 -34L-18 -10L-11 -8L-7 -26Z', C.white, 1.8) + path('M12 -34L18 -10L11 -8L7 -26Z', C.white, 1.8)) + path(oval(0, -50, 10.5, 12), C.skin, 2) + path('M-11 -52Q-12 -65 0 -65Q12 -65 11 -52Q5 -58 -11 -52Z', INK, 1) + `<circle cx="-4" cy="-50" r="1.5" fill="${INK}"/><circle cx="4" cy="-50" r="1.5" fill="${INK}"/>` + (sit ? `<path d="${oval(0, -43.5, 2.6, 3.2)}" fill="${INK}"/>` : line('M-3 -44Q0 -42 3 -44', 1.4)) + '</g>'; };
  return (t, dt) => {
    const active = all.filter(z => z.state === 'walk'); calmFor = active.length ? 0 : calmFor + dt;
    for (const z of all) {
      z.since += dt; let hop = 0;
      if (z.state === 'walk') {
        const place = cab - 54 - (z.visitor ? 0 : z.i + 1) * (wide ? 25 : 17), dx = place - z.x, fast = wide ? 46 : 36; if (z.y < -1) { z.vy = (z.vy ?? -130) + dt * 520; z.y = Math.min(0, z.y + z.vy * dt); z.x += dt * 40; } else z.vy = undefined;
        if (z.y >= -1) { const wild = Math.abs(dx) < 4; if (!wild) z.x += Math.sign(dx) * Math.min(Math.abs(dx), fast * dt); z.dir = wild ? 1 : Math.sign(dx); z.a += ((wild ? Math.sin(t * 9 + z.i * 2) * 9 : Math.sin(t * 8 + z.i) * 13) - z.a) * Math.min(1, dt * 14); hop = -Math.abs(Math.sin(t * (wild ? 5 : 8) + z.i * 1.3)) * (wild ? 24 : 6); } else z.a += (0 - z.a) * Math.min(1, dt * 9);
        for (const o of all) if (o.state === 'dish' && !o.visitor && z.y > -4 && Math.abs(o.home[0] - z.x) < 10) { o.state = 'wake'; o.since = 0; }
      } else if (z.state === 'wake') { z.a += (Math.sin(t * 40) * 9 - 60 * (1 - ease(z.since / .7)) - z.a) * Math.min(1, dt * 16); if (z.since > .8) { z.state = 'walk'; z.vy = -130; } }
      else if (z.state === 'down') { z.a += (-88 * z.dir * z.dir - z.a) * Math.min(1, dt * 12); if (!z.visitor || 1) z.y += (0 - z.y) * Math.min(1, dt * 12); if (z.since > .4 && !z.bite.innerHTML) z.bite.innerHTML = `<path d="M-19 -33q7 2 6 7q7 0 5 6q5 3 1 8l-14 1Z" fill="${C.pink}" stroke="${INK}" stroke-width="1.6"/>`; }
      else if (z.state === 'carried') { const k = ease(z.since / .7); z.x = z.from[0] + (z.home[0] - z.from[0]) * k; z.y = z.from[1] + (z.home[1] - z.from[1]) * k - Math.sin(k * Math.PI) * 50; z.a += (-84 - z.a) * dt * 9; if (k >= 1) { z.state = 'dish'; z.bite.innerHTML = ''; z.dir = 1; } }
      z.e.setAttribute('transform', `translate(${N(z.x)} ${N(z.y + hop)}) scale(${z.dir < 0 ? -1 : 1} 1)`); z.turn.setAttribute('transform', `rotate(${N(z.a)}) ${z.a < -50 ? `translate(${-z.b.lie * -.7} 0)` : ''}`); z.e.style.cursor = z.state === 'walk' ? '' : 'inherit';
    }
    for (const a of live) { // 同种的活物跑过去咬一口
      if (!a.prey) { a.prey = all.find(z => z.marked && z.kind === a.kind && z.state === 'walk') ?? null; if (a.prey) (a.kind === 'fish' ? near : near).append(a.e); }
      const z = a.prey, goal = z ? [z.x - 26 * (z.x > a.x ? 1 : -1), a.kind === 'fish' ? -30 : 0] : a.home, dx = goal[0] - a.x, d = Math.abs(dx), run = d > 5; if (run) { a.x += Math.sign(dx) * Math.min(d, dt * 330); a.dir = Math.sign(dx); } a.y += (goal[1] - a.y) * Math.min(1, dt * 8); let lift = run ? -Math.abs(Math.sin(t * 17)) * (a.kind === 'fish' ? 26 : 11) : a.kind === 'fish' ? Math.sin(t * 2) * 2.5 : 0, tilt = run ? Math.sin(t * 17) * 10 : 0;
      if (z && !run) { a.dir = z.x > a.x ? 1 : -1; a.bite = (a.bite ?? 0) + dt; tilt = a.bite < .35 ? 24 : 0; if (a.bite > .2 && z.state === 'walk') { z.state = 'down'; z.since = 0; z.marked = false; } if (a.bite > .55) { a.bite = 0; a.prey = null; } } else if (!z && !run) { a.dir = Math.sin(t * .5 + a.home[0]) > 0 ? 1 : -1; if (a.kind !== 'fish') tilt = Math.max(0, Math.sin(t * 2.3 + a.home[0])) * 16; const nest = a.kind === 'fish' ? pool : far; if (a.e.parentNode !== nest) nest.append(a.e); }
      const cramped = a.kind === 'fish' && !z && !run ? wide ? .95 : .7 : 1; a.e.setAttribute('transform', `translate(${N(a.x)} ${N(a.y + lift)}) scale(${a.dir * cramped} ${cramped})`); a.turn.setAttribute('transform', `rotate(${N(tilt)})`);
    }
    // 人：有逆丧尸就蹲在柜子上，都倒下了才下来收拾
    if (active.length) { if (!up && !all.some(z => z.state === 'walk' && z.visitor && z.x < 20)) up = true; } else if (calmFor > 1.2) up = false;
    const down = all.filter(z => z.state === 'down'), goal = up ? cab : down.length ? down.reduce((a, z) => Math.abs(z.x - mx) < Math.abs(a.x - mx) ? z : a).x + 16 : table + half + (wide ? 34 : 16), dx = goal - mx; let walking = Math.abs(dx) > 3; if (walking) mx += Math.sign(dx) * Math.min(Math.abs(dx), dt * (up ? 260 : 80)); my += ((up && mx > cab - 60 ? -tallest : 0) - my) * Math.min(1, dt * 8);
    if (!up && !walking && down.length) { const z = down.find(z => Math.abs(z.x + 16 - mx) < 8); if (z) { z.state = 'carried'; z.since = 0; z.from = [z.x, z.y]; } }
    if (calmFor > 9 && all.every(z => z.state === 'dish')) { guest.state = 'walk'; guest.x = -40; guest.y = 0; guest.a = 0; }
    man.setAttribute('transform', `translate(${N(mx + (up ? Math.sin(t * 31) * 1.1 : 0))} ${N(my)})`); man.firstChild.innerHTML = person(my < -60, walking || up ? t : 0);
  };
};

/* ---------- 人 ---------- */
// arm：左右手往外抬的角度；step：迈步；mood：嘴
function human({ coat = C.white, hair = INK, legs = INK, size = 1, step = 0, arms = [14, 14], mood = 'flat', shades = false, bow = 0 } = {}) {
  const limb = (s, a) => `<g transform="translate(${s * 11} -64) rotate(${N(-s * a)})">${path('M-3.5 0Q0 -4 3.5 0L3 25H-3Z', coat, 1.8)}<circle cy="27" r="3.4" fill="${C.skin}" stroke="${INK}" stroke-width="1.5"/></g>`;
  return `<g transform="scale(${size})">` + line(`M-5 -34L${N(-6 + step)} 0H${N(-1 + step)}M5 -34L${N(6 - step)} 0H${N(11 - step)}`, 7, legs) + `<g transform="translate(0 -30) rotate(${bow}) translate(0 30)">` + limb(-1, arms[0]) + limb(1, arms[1]) + path('M-13 -30Q-15 -64 -8 -71H8Q15 -64 13 -30Z', coat, 2) + path(oval(0, -83, 10.5, 12), C.skin, 2) + path('M-11 -85Q-12 -98 0 -98Q12 -98 11 -85Q5 -91 -11 -85Z', hair, 1)
    + (shades ? path('M-10 -86H-1V-81Q-5 -78 -9 -81ZM1 -86H10L9 -81Q5 -78 1 -81Z', INK, 1) : `<circle cx="-4" cy="-83" r="1.5" fill="${INK}"/><circle cx="4" cy="-83" r="1.5" fill="${INK}"/>`) + line(mood === 'happy' ? 'M-4 -78Q0 -73 4 -78' : mood === 'sad' ? 'M-3 -76Q0 -79 3 -76' : 'M-3 -77H3', 1.4) + '</g></g>';
}
// 拖动：换算成房里的坐标；没有拖远就算点了一下
function drag(e, stage, { grab, move, drop, tap }) {
  e.style.touchAction = 'none'; let from = null, far = false;
  const pt = ev => { const m = stage.getScreenCTM().inverse(); return [ev.clientX * m.a + m.e, ev.clientY * m.d + m.f]; };
  e.addEventListener('pointerdown', ev => { if (grab && !grab()) return; from = pt(ev); far = false; e.setPointerCapture(ev.pointerId); });
  e.addEventListener('pointermove', ev => { if (!from) return; const p = pt(ev); if (Math.hypot(p[0] - from[0], p[1] - from[1]) > 4) far = true; if (far) move(p); });
  for (const k of ['pointerup', 'pointercancel']) e.addEventListener(k, () => { if (!from) return; from = null; drop?.(); if (!far) tap?.(); });
  e.addEventListener('click', ev => ev.stopPropagation());
}

/* ---------- 圣光瘟疫 ---------- */
ROOMS['圣光瘟疫'] = (g, w) => {
  const wide = w > 520, R = wide ? 118 : 64, id = 'dark' + Math.round(w), pot = col => path('M-12 -18H12L9 0H-9Z', col, 1.9) + path(box(-14, -23, 28, 6, 2), col, 1.8);
  const leaf = (x, y, a, z, col) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${z})">${path('M0 0Q-8 -10 0 -24Q8 -10 0 0Z', col, 1.7) + line('M0 -3V-17', 1.1)}</g>`, bloom = (x, y, z, col) => at(x, y, z, many(6, i => `<g transform="rotate(${i * 60})">${path(oval(0, -7, 4, 6), col, 1.6)}</g>`).join('') + path(oval(0, 0, 4), C.orange, 1.6));
  // 每样东西：k 从 0（病着、枯着）到 1（好了）
  const ART = {
    fern: k => line(`M0 -20Q${N(9 * (1 - k))} -44 ${N(24 * (1 - k))} ${N(-38 - 28 * k)}`, 3, k > .5 ? C.leaf : '#8a6b45') + leaf(3, -34, 64 - 14 * k, .5 + k * .5, k > .5 ? C.leaf : '#a88a5c') + leaf(-1, -30, -110 + 60 * k, .5 + k * .5, k > .5 ? C.leaf : '#a88a5c') + (k > .3 ? bloom(24 * (1 - k), -38 - 28 * k, k, C.white) : path(oval(26, -34, 4, 5), '#a88a5c', 1.5)) + pot(C.orange),
    rose: k => [-1, 0, 1].map(s => line(`M0 -20Q${s * 6} -36 ${N(s * (12 + 7 * (1 - k)))} ${N(-34 - (s ? 12 : 26) * k)}`, 2.4, k > .5 ? C.leaf : '#8a6b45') + (k > .3 ? bloom(s * (12 + 7 * (1 - k)), -34 - (s ? 12 : 26) * k, .8 * k, C.pink) : path(oval(s * 19, -31, 3.5, 4.5), '#a88a5c', 1.4))).join('') + pot('#b9b8ab'),
    lame: (k, t) => (k < .6 ? line('M-19 -52L-23 0M-24 -52H-14', 3.4, C.brown) : '') + human({ coat: '#b9c4b4', arms: k > .6 ? [150 + Math.sin(t * 5) * 14, 150 - Math.sin(t * 5) * 14] : [30, 8], mood: k > .6 ? 'happy' : 'sad', bow: k > .6 ? 0 : -7, shades: k > .95 }) + (k < .6 ? path('M-11 -94L10 -90L11 -84L-11 -88Z', C.white, 1.5) + path(box(3, -20, 7, 17, 2), C.white, 1.6) + line('M3 -14H10M3 -9H10', 1.1) : ''),
    cat: (k, t) => k < .5 ? path('M-22 0Q-25 -14 -6 -15Q14 -16 20 -7Q24 0 18 0Z', '#c9a06c', 1.9) + path('M9 -8Q8 -18 13 -21L15 -16H20L23 -21Q28 -12 24 -6Q16 -1 9 -8Z', '#c9a06c', 1.8) + line('M13 -10L16 -8M16 -10L13 -8M20 -10L23 -8M23 -10L20 -8M-20 -3Q-32 -3 -30 -10', 1.5) : line(`M-14 -10Q-26 -14 ${N(-24 + Math.sin(t * 4) * 5)} -36`, 4.5) + path('M-15 0Q-19 -24 0 -26Q14 -24 12 0Z', '#c9a06c', 1.9) + path('M-8 -28Q-11 -40 -6 -46L-2 -40H7L11 -46Q17 -34 12 -27Q2 -20 -8 -28Z', '#c9a06c', 1.8) + line('M-3 -34Q-1 -37 1 -34M6 -34Q8 -37 10 -34M2 -30H5', 1.4),
    bed: (k, t) => line('M-42 -34V-4M42 -22V-4', 3.6) + path(oval(-40, -4, 4), C.dark, 1.6) + path(oval(40, -4, 4), C.dark, 1.6) + path(box(-44, -24, 88, 8), C.steel, 2) + (k > .02 ? `<g transform="translate(-18 ${N(4 - k * 2)}) rotate(${N(-78 * (1 - ease(k * 1.3)))} 0 -26)"><g transform="translate(0 7)"><clipPath id="sit${Math.round(w)}"><rect x="-40" y="-120" width="80" height="88"/></clipPath><g clip-path="url(#sit${Math.round(w)})">${human({ coat: '#dfe3d6', arms: k > .9 ? [150 + Math.sin(t * 6) * 16, 20] : [10, 10], mood: 'happy' })}</g></g></g>` + path('M-34 -24Q-30 -38 -6 -36Q20 -38 42 -28V-22H-34Z', C.white, 2) : path('M-43 -24Q-42 -40 -30 -38Q-22 -34 -8 -38Q18 -36 30 -34Q40 -40 42 -24Z', C.white, 2) + line('M-24 -34Q-20 -28 -22 -25M2 -36Q6 -30 4 -25M26 -33Q24 -28 27 -25', 1.3)),
  };
  const far = svg('g'), beings = svg('g'), rays = svg('g', { 'pointer-events': 'none' }), set = [];
  g.append(far, beings);
  const add = (kind, x, lit, art) => { const e = svg('g', { class: 'hit' }, `<rect x="${kind === 'bed' ? -46 : -26}" y="-100" width="${kind === 'bed' ? 92 : 52}" height="104" fill="transparent"/><g></g>`), o = { kind, x, home: x, y: 0, k: lit ? 1 : 0, lit, sum: 0, e, art, body: e.lastChild, first: lit, held: false, hop: 0 }; beings.append(e); set.push(o); drag(e, g, { grab: () => !o.away, move: p => { o.held = true; o.x = clamp(p[0], 16, w - 16); o.y = clamp(p[1] + 34, -46, 0); }, drop: () => { o.held = false; }, tap: () => { o.hop = 1; } }); return o; };
  const folk = [[wide ? 62 : 34, { coat: C.pink, hair: C.brown }], [wide ? 108 : 66, { coat: C.green, hair: INK, size: .74 }]]; folk.forEach(([x, look], i) => add('folk', x, true, (k, t) => human({ ...look, arms: [20 + Math.sin(t * 2 + i) * 8, 20 - Math.sin(t * 2 + i) * 8], mood: 'happy' })));
  for (const [kind, x] of wide ? [['fern', .39], ['lame', .52], ['rose', .645], ['cat', .755], ['bed', .905]] : [['fern', .41], ['lame', .55], ['rose', .68], ['bed', .86]]) add(kind, w * x, false, ART[kind]);
  // 屋里没开灯，只有他们亮着
  g.append(svg('g', { 'pointer-events': 'none' }, `<mask id="${id}" maskUnits="userSpaceOnUse" x="-50" y="-900" width="${w + 100}" height="${wide ? 980 : 917}"><rect x="-50" y="-900" width="${w + 100}" height="${wide ? 980 : 917}" fill="#fff"/><g></g></mask><rect x="-50" y="-900" width="${w + 100}" height="${wide ? 980 : 917}" fill="#1f2a28" opacity=".74" mask="url(#${id})"/>`), rays); const holes = g.querySelector('mask g'); let full = 0;
  const light = (o, x) => o.k > .5 && !o.away ? Math.max(0, 1 - Math.abs(o.x - x) / R) : 0;
  return (t, dt) => {
    const cured = set.every(o => o.k >= 1); full = cured ? full + dt : 0; if (full > 13) { full = 0; for (const o of set) if (!o.first) { o.away = 1; } } let spots = '', beams = '';
    for (const o of set) {
      if (o.away) { const goal = o.away === 1 ? -70 : o.home, d = goal - o.x; o.x += Math.sign(d) * Math.min(Math.abs(d), dt * 190); o.y = -Math.abs(Math.sin(t * 11 + o.home)) * (o.kind === 'bed' ? 0 : 9); if (Math.abs(d) < 1) { if (o.away === 1) { o.away = 2; o.k = 0; o.lit = false; o.sum = 0; } else { o.away = 0; o.y = 0; } } }
      else {
        if (!o.held) o.y += (0 - o.y) * Math.min(1, dt * 13); if (o.k < 1 && !o.lit) { const sum = set.reduce((a, q) => a + (q === o ? 0 : light(q, o.x)), 0), need = o.kind === 'bed' ? 1.9 : .12; o.sum = sum > need ? o.sum + dt : Math.max(0, o.sum - dt); if (o.sum > .5) o.lit = true; } // 刚死的人要足够亮才救得回来
        if (o.lit) o.k = Math.min(1, o.k + dt * .8);
      }
      o.hop = Math.max(0, o.hop - dt * 2.4); const y = o.y - Math.sin(o.hop * Math.PI) * 16; o.e.setAttribute('transform', `translate(${N(o.x)} ${N(y)})`); const quick = o.k > 0 && o.k < 1 || ['folk', 'lame', 'cat', 'bed'].includes(o.kind) && o.k >= .5; if (quick || o.drawn !== o.k) { o.body.innerHTML = o.art(o.k, t); o.drawn = o.k; }
      if (o.k > 0 && !(o.away === 2)) { const cx = o.x, cy = y - (o.kind === 'cat' ? 22 : o.kind === 'bed' ? 44 : 46), r = R * ease(o.k) * (1 + Math.sin(t * 1.3 + o.home) * .025); for (const [z, a] of [[1, .42], [.72, .55], [.44, 1]]) spots += `<circle cx="${N(cx)}" cy="${N(cy)}" r="${N(r * z)}" fill="#000" opacity="${a}"/>`; beams += many(14, i => { const a = i / 14 * TURN + t * .16, u = Math.cos(a), v = Math.sin(a), p = r * (i % 2 ? .52 : .6), q = r * (i % 2 ? .68 : .86); const mx = cx + u * (p + q) / 2; return cy + v * q > -3 || set.some(c => c !== o && c.k > .5 && Math.abs(c.x - mx) < R * .42) ? '' : `M${N(cx + u * p)} ${N(cy + v * p)}L${N(cx + u * q)} ${N(cy + v * q)}`; }).join(''); }
    }
    holes.innerHTML = spots; rays.innerHTML = line(beams, 2.2, '#fbf7e6');
  };
};
const TURN = Math.PI * 2;

/* ---------- 死亡上帝 ---------- */
ROOMS['死亡上帝'] = (g, w, high) => {
  const wide = w > 520, lampX = w * (wide ? .47 : .5), clock = [w * (wide ? .13 : .14), -138], tally = [w * (wide ? .8 : .8), -138], id = 'night' + Math.round(w);
  const dead = {}, order = []; let time = 0, power = 0, casting = 0, people = 8231046517, grew = 0; // dead：什么死了，还剩多久
  const kill = what => { if (dead[what]) { delete dead[what]; order.splice(order.indexOf(what), 1); return; } dead[what] = 10; order.push(what); if (order.length > 2) delete dead[order.shift()]; casting = 1.1; grew = Math.min(1, grew + .34); }; // 力量有限：同时只撑得住两件，第三件会顶掉最早的那件
  const wall = svg('g'), things = svg('g'), lamp = svg('g', { class: 'hit' }), god = svg('g', { 'pointer-events': 'none' }); g.append(wall, things);
  const dial = svg('g', { class: 'hit', transform: `translate(${clock[0]} ${clock[1]})` }, path(oval(0, 0, 20), C.white, 2.4) + many(12, i => { const a = i / 12 * TURN; return line(`M${N(Math.cos(a) * 14)} ${N(Math.sin(a) * 14)}L${N(Math.cos(a) * 17)} ${N(Math.sin(a) * 17)}`, 1.5); }).join('') + '<g></g>'), board = svg('g', { transform: `translate(${tally[0]} ${tally[1]}) scale(${wide ? 1 : .84})` }, path(box(-66, -15, 132, 30, 3), C.dark, 2.2) + many(10, i => path(box(-61 + i * 12.3, -10, 11, 20, 1.5), C.white, 1.2, 0)).join('') + `<g font-family="SimHei, 'Heiti SC', sans-serif" font-size="15" text-anchor="middle" fill="${INK}">${many(10, i => `<text x="${-55.5 + i * 12.3}" y="5.4"></text>`).join('')}</g>`); wall.append(dial, board); const digits = [...board.querySelectorAll('text')];
  lamp.innerHTML = `<rect x="-30" y="-175" width="60" height="60" fill="transparent"/>` + line('M0 -900V-158', 2.2) + path('M-7 -158H7L24 -136H-24Z', C.red, 2.1) + path('M-9 -135a9 8 0 0 0 18 0Z', '#fff6da', 1.8); lamp.setAttribute('transform', `translate(${lampX} 0)`); wall.append(lamp);
  // 花、果树、摇篮
  const flower = col => many(5, i => `<g transform="translate(0 -44) rotate(${i * 72})">${path(oval(0, -7.5, 5, 7), col, 1.6)}</g>`).join('') + path(`${oval(0, -44, 4)}`, C.tan, 1.5), soil = path('M-13 -17H13L10 0H-10Z', C.orange, 1.9) + path(box(-15, -22, 30, 6, 2), C.orange, 1.8);
  const KIND = {
    flower: o => `<g class="up">${line('M0 -20V-40M0 -26Q-10 -28 -12 -36M0 -24Q10 -26 12 -32', 2.4, C.leaf) + flower(o.col)}</g>` + soil,
    apple: () => line('M0 -16V-52M0 -38L-12 -54M0 -36L13 -52', 4, C.brown) + path('M-30 -52Q-36 -76 -14 -82Q2 -96 20 -82Q38 -74 29 -54Q14 -42 0 -48Q-16 -42 -30 -52Z', C.leaf, 2.1) + [[-17, -62], [15, -68]].map(p => path(oval(...p, 5), C.red, 1.6)).join('') + path('M-16 -18H16L12 0H-12Z', '#b9b8ab', 1.9),
    crib: () => line('M-26 -2Q0 9 26 -2', 3.4) + path('M-27 -30H27L22 -6H-22Z', '#c98f58', 2) + line('M-14 -30V-6M0 -30V-6M14 -30V-6', 1.4),
    baby: () => path('M-15 -30Q-14 -40 0 -39Q18 -39 20 -30Z', C.white, 1.8) + path(oval(-11, -39, 7.5), C.skin, 1.8) + line('M-14 -39Q-13 -41 -11.500 -39M-9 -39Q-8 -41 -6.500 -39M-11 -35.500H-9M-11 -46Q-8 -50 -10 -51', 1.2),
    fruit: () => line('M0 -9Q1 -14 5 -15', 1.8) + path('M0 -10Q-9 -14 -9 -5Q-8 3 0 1Q8 3 9 -5Q9 -14 0 -10Z', C.red, 1.9),
  };
  const items = []; const put = (kind, x, y = 0, more = {}) => { const o = { kind, x, y, f: 0, a: 0, seed: items.length * 1.7, ...more }; o.e = svg('g', kind === 'fruit' ? { class: 'hit' } : {}, (kind === 'fruit' ? '<rect x="-15" y="-22" width="30" height="30" fill="transparent"/>' : '') + KIND[kind](o)); things.append(o.e); items.push(o); return o; };
  const cols = [C.pink, C.white, C.red, C.pink, C.white]; (wide ? [.06, .13, .41, .585, .95] : [.07, .47, .95]).forEach((x, i) => put('flower', w * x, 0, { col: cols[i], grow: i % 3 ? 1 : .6 })); const tree = put('apple', w * (wide ? .255 : .26)); const cribs = wide ? [.68, .775, .87] : [.645, .8]; cribs.forEach(x => { put('baby', w * x, 0, { rock: x * 9 }); put('crib', w * x, 0, { rock: x * 9 }); });
  const fruit = put('fruit', tree.x + 3, -52), pages = { light: lamp, time: dial, weight: fruit.e }; for (const k in pages) pages[k].addEventListener('click', ev => { ev.stopPropagation(); kill(k); });
  g.append(god, svg('rect', { x: -50, y: -900, width: w + 100, height: wide ? 980 : 917, fill: '#1c1f24', opacity: 0, 'pointer-events': 'none', class: 'night' })); const night = g.querySelector('.night'); let gx = w * .3, dir = 1, stop = 0, goal = 0, local = 0, dim = 0, fv = 0;
  const tour = items.filter(o => o.kind === 'flower' || o.kind === 'crib').sort((a, b) => a.x - b.x);
  // 他：黑袍、骷髅脸，系着围裙，拎着洒水壶
  const figure = (t, walk, pour, cast) => { const s = walk ? Math.sin(t * 7) * 3 : 0; return path(`M-21 0Q-22 -52 -15 -72Q-14 -100 2 -101Q17 -99 16 -72Q23 -50 ${N(23 + s)} 0Q14 -5 8 0Q0 -5 -7 0Q-14 -5 -21 0Z`, '#34302f', 2.2) + path('M-9 -62H12L16 -14Q3 -9 -12 -14Z', C.pink, 1.9) + [[-3, -46], [7, -36], [-4, -26], [8, -20]].map(p => path(oval(...p, 2.6), C.white, 1)).join('') + path('M-8 -84Q-8 -96 4 -96Q15 -95 14 -84Q14 -78 11 -77V-71H-2V-77Q-7 -78 -8 -84Z', C.white, 1.9) + `<circle cx="1" cy="-84" r="3" fill="${INK}"/><circle cx="10" cy="-84" r="2.8" fill="${INK}"/>` + line('M2 -76V-72M5.500 -76V-72M9 -76V-72', 1.1)
    + (cast ? `<g transform="translate(10 -62) rotate(-52)">${path('M-2 -6Q14 -6 24 -4V5Q12 8 -2 7Z', '#34302f', 1.9) + line('M25 0H36M25 -2L31 -6M25 3L30 6', 3, INK) + line('M25 0H36M25 -2L31 -6M25 3L30 6', 1.6, C.white)}</g>` : `<g transform="translate(10 -60) rotate(${pour ? 16 : 34})">${path('M-2 -6Q14 -6 24 -4V5Q12 8 -2 7Z', '#34302f', 1.9)}<g transform="translate(27 2) rotate(${pour ? 12 : -34})">${path('M-7 -2H9V15H-7Z', C.green, 1.9) + path('M9 10L22 -1L25 2L9 15Z', C.green, 1.7) + line('M-5 -2Q1 -13 7 -2', 2.2)}</g></g>`); };
  return (t, dt) => {
    time = t; for (const k in dead) if ((dead[k] -= dt) <= 0) { delete dead[k]; order.splice(order.indexOf(k), 1); } if (!dead.time) { local += dt; people += dt * 2.6; } casting = Math.max(0, casting - dt); grew = Math.max(0, grew - dt * .02);
    const target = tour[goal], at0 = target.x - 44 * dir, d = at0 - gx, walk = !casting && Math.abs(d) > 2 && !stop; if (walk) gx += Math.sign(d) * Math.min(Math.abs(d), dt * 34); else if (!casting) { stop += dt; if (stop > 2.6) { stop = 0; const n = goal + dir; if (n < 0 || n >= tour.length) dir = -dir; goal = clamp(goal + dir, 0, tour.length - 1); } } const pour = stop > .3 && stop < 2.1 && target.kind === 'flower'; if (pour) target.grow = Math.min(1.25, target.grow + dt * .16);
    dim += ((dead.light ? .68 : 0) - dim) * Math.min(1, dt * 7); night.setAttribute('opacity', N(dim * 100) / 100); lamp.lastChild.setAttribute('fill-opacity', 1); const free = !!dead.weight;
    dial.lastChild.innerHTML = `<g transform="rotate(${N(local * 6)})">${line('M0 3V-13', 2)}</g><g transform="rotate(${N(local * .5 + 40)})">${line('M0 2V-9', 3)}</g><circle r="2.4" fill="${C.red}"/>`; const s = String(Math.floor(people)).padStart(10, '0'); digits.forEach((e, i) => { if (e.textContent !== s[i]) e.textContent = s[i]; });
    for (const o of items) {
      if (!dead.time) o.f += ((free ? 1 : 0) - o.f) * Math.min(1, dt * (free ? 1.1 : 5)); const lift = o.kind === 'baby' ? 66 : o.kind === 'fruit' ? 34 : 34 + (o.seed * 13) % 34, b = Math.sin(local * 1.1 + o.seed) * 7 * o.f, turn = o.f * Math.sin(local * .5 + o.seed) * (o.kind === 'apple' ? 9 : 26), rock = o.rock ? Math.sin(local * 1.8 + o.rock) * 5 * (1 - o.f) : 0; if (o.kind === 'fruit') { if (!free && !dead.time) o.fall = Math.min(0, (o.fall ?? 0) + (fv += dt * 320) * dt); }
      o.e.setAttribute('transform', `translate(${N(o.x + o.f * Math.sin(local * .4 + o.seed * 2) * 9)} ${N(o.y - lift * o.f + b)}) rotate(${N(turn + rock)} 0 ${o.f > .1 ? -24 : 0})`); if (o.kind === 'flower') o.e.querySelector('.up').setAttribute('transform', `translate(0 ${N(-20 + 20 * o.grow)}) scale(${N(o.grow * 100) / 100})`); if (o.kind === 'flower' && o.grow > 1 && !pour) o.grow -= dt * .012;
    }
    let drops = ''; if (pour) for (let i = 0; i < 6; i++) { const v = (t * 1.5 + i / 6) % 1; drops += free ? `<circle cx="${N(50 + v * 26 + i)}" cy="${N(-56 - v * 26 + (i % 3) * 7)}" r="2.4" fill="${C.white}" stroke="${INK}" stroke-width="1.2"/>` : line(`M${N(48 + v * 7 + (i % 3) * 3)} ${N(-52 + v * 26)}v5`, 1.7, C.white); }
    const big = 1 + grew * .22; god.setAttribute('transform', `translate(${N(gx)} ${N(walk ? -Math.abs(Math.sin(t * 7)) * 2 : 0)}) scale(${N(dir * big * 100) / 100} ${N(big * 100) / 100})`); god.innerHTML = figure(t, walk, pour, casting > 0) + drops;
  };
};

/* ---------- 自燃宣言 ---------- */
// 红字是从持有者那里直接得来的，想到就着；黑字是转述的，想多少遍都没事
ROOMS['自燃宣言'] = (g, w) => {
  const wide = w > 520, wallX = w * (wide ? .735 : .755), readX = wide ? 94 : 58, micX = readX + (wide ? 44 : 35), hornX = wide ? 206 : 112, hornY = wide ? -146 : -168, high = hornY - 18;
  const callX = wallX - (wide ? 62 : 55), farX = wallX + (wide ? 64 : 55), phoneY = -84, phones = [wallX - 22, wallX + 22];
  const cable = [[micX, -86], [micX, high], [hornX - 14, high], [hornX - 14, hornY]], wire = [[phones[0], phoneY - 12], [phones[0], high], [phones[1], high], [phones[1], phoneY - 12]];
  const along = (pts, k) => { const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = clamp(k, 0, 1) * lens.reduce((a, b) => a + b, 0), i = 0; while (i < lens.length - 1 && d > lens[i]) d -= lens[i++]; const u = d / lens[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; };
  // 那句话：认得出是一行字，认不出写的什么
  const GLYPHS = ['M-3 -3H2L-1 0.500H3M-2 4L0 0.500', 'M-2.500 -4V3Q0 5 3 2M-2.500 -1L3 -3M1 -0.500V1', 'M-3 -2Q0 -5 3 -2M0 -3V1L-3 4M0 1L3 2.500', 'M3 -3.500L-3 -1.500L3 0.500L-3 3.500M0 2H3', 'M-3 -3.500V1M0 -4V4H3M-3 -1H2M-3 3.500H-2'];
  const glyph = (i, x, y, col, halo) => `<g transform="translate(${N(x)} ${N(y)})">${halo ? line(GLYPHS[i], 4.6, C.white) : ''}${line(GLYPHS[i], 1.5, col)}</g>`, sentence = (x, y, col) => many(5, i => glyph(i, x + (i - 2) * 8.4, y, col)).join('');
  const stream = (k, route, col) => many(5, i => { const u = k * 1.3 - i * .075; return u > 0 && u < 1 ? glyph(i, ...route(u), col, true) : ''; }).join('');
  /* 不动的陈设 */
  const phone = (x, s) => at(x, phoneY, 1, path(box(-8, -12, 16, 25, 2), C.dark, 2) + path(oval(0, 4, 4.6), C.white, 1.4) + line(`M${-s * 8} -8h${-s * 3}`, 2));
  g.append(svg('g', { 'pointer-events': 'none' }, `<rect x="${wallX + 5}" y="-900" width="${w}" height="900" fill="${C.tan}" opacity=".3"/>` + line(poly(cable, false), 2.4) + line(poly(wire, false), 2) + path(box(wallX - 6, -900, 12, 900), '#8f8b80', 2.2, 0)
    + `<g transform="translate(${hornX} ${hornY}) rotate(9)">${path(box(-20, -8, 14, 16, 2), C.dark, 2) + path('M-6 -5L16 -15V15L-6 5Z', C.steel, 2.1) + path(oval(16, 0, 4.5, 15), C.dark, 2)}</g>` + path(box(micX - 4.5, -88, 9, 9, 1), C.dark, 1.8) + path(oval(micX, -75, 6, 7), C.steel, 2) + line(`M${micX - 5} -77H${micX + 5}M${micX - 5} -73H${micX + 5}`, 1)
    + phone(phones[0], 1) + phone(phones[1], -1) + (wide ? at(w - 32, 0, 1, line('M-19 -36L-21 0M19 -36L21 0', 3.4) + path(box(-25, -41, 50, 6), C.brown, 2) + path('M-10 -56H3V-41H-10Z', C.white, 1.8) + line('M3 -53Q9 -52 8 -48Q7 -45 3 -45', 1.8)) : '')));

  const crowd = svg('g'), over = svg('g', { 'pointer-events': 'none' }); g.append(crowd);
  const people = [], add = (x, look, more = {}) => { const p = { x, look, k: 0, on: false, burnt: 0, soot: 0, knows: false, thought: null, idle: 0, wait: 6.5 + people.length * 1.9, hold: 1.5, hop: 0, n: people.length, ...more }; p.e = svg('g', { class: 'hit', transform: `translate(${N(x)} 0)` }, '<rect x="-24" y="-104" width="48" height="106" fill="transparent"/><g></g>'); p.body = p.e.lastChild; crowd.append(p.e); people.push(p); p.e.addEventListener('click', ev => { ev.stopPropagation(); p.hop = 1; (p.tap ?? recall)(p); }); return p; };
  const reader = add(readX, { coat: C.white, hair: C.brown }, { hold: 3, tap: () => read() });
  (wide ? [[272, { coat: C.pink, hair: INK }], [342, { coat: '#9fb7c0', hair: C.brown }]] : [[162, { coat: C.pink, hair: INK }]]).forEach(([x, look]) => add(x, look));
  const caller = add(callX, { coat: '#d9cf9f', hair: INK }, { hold: 3, wait: 4.2, tap: p => p.knows ? call() : recall(p) });
  const far = add(farX, { coat: '#b9c4b4', hair: C.brown }, { immune: true });
  const guard = { x: wide ? 176 : 112, home: wide ? 176 : 112, dir: 1, spray: 0, hop: 0, e: svg('g', { class: 'hit' }) }; guard.e.addEventListener('click', ev => { ev.stopPropagation(); guard.hop = 1; }); g.append(guard.e, over);

  let reading = -1, calling = -1, nextRead = 1.3;
  const ignite = p => { p.knows = true; p.idle = 0; if (!p.on) { p.on = true; p.burnt = 0; p.flash = 1; } };
  const recall = p => { if (p.on || p.thought?.line) return; p.thought = p.knows ? { line: true, t: 0 } : { toy: p.n % TOYS.length, t: 0 }; };
  const read = () => { if (reading < 0 && !reader.on) { reading = 0; reader.thought = null; } };
  const call = () => { if (calling < 0 && !caller.on) { calling = 0; caller.thought = { line: true, t: 0 }; far.thought = null; } };
  // 灭了火以后拼命去想的别的东西
  const TOYS = [at(0, 11, .5, LIVE.duck), at(0, 11, .54, FOOD.corn.body), at(0, 11, .5, LIVE.chicken), at(1, 6, .8, LIVE.fish)];
  const bubble = (p, inner) => at(clamp(p.x, 30, w - 30), -137, 1, path('M-22 11Q-31 8 -27 -1Q-29 -13 -15 -12Q-7 -19 3 -14Q15 -18 20 -10Q31 -8 27 2Q29 11 18 11Q8 15 0 12Q-12 15 -22 11Z', C.white, 1.9) + path(oval(-5, 18, 3), C.white, 1.5) + path(oval(-2, 24, 1.8), C.white, 1.3) + inner);
  // 一圈火舌，只描外轮廓
  const fire = (half, h, n, t, s) => { const step = half * 1.7 / n; let d = `M${-half} 0C${N(-half * 1.35)} ${N(-h * .2)} ${N(-half * 1.1)} ${N(-h * .32)} ${N(-half * .85)} ${N(-h * .38)}`; for (let i = 0; i < n; i++) { const x = -half * .85 + step * i, m = (x + step / 2) / half, top = h * (1 - .42 * m * m) * (.87 + .13 * Math.sin(t * 13 + i * 2.3 + s)), tip = x + step * .5 + Math.sin(t * 8 + i * 1.7 + s) * step * .3, low = i < n - 1 ? h * (.5 + .08 * Math.sin(t * 9 + i * 3 + s)) : h * .38; d += `C${N(x - step * .12)} ${N(-top * .7)} ${N(tip - step * .1)} ${N(-top * .78)} ${N(tip)} ${N(-top)}C${N(tip + step * .12)} ${N(-top * .8)} ${N(x + step * 1.15)} ${N(-top * .72)} ${N(x + step)} ${N(-low)}`; } return d + `C${N(half * 1.1)} ${N(-h * .32)} ${N(half * 1.35)} ${N(-h * .2)} ${half} 0Z`; };
  const scroll = k => { const h = 7 + 43 * k; return at(-36, -60, 1, (k > .05 ? path(box(-11, 0, 22, h), '#c99a5f', 1.9) : '') + many(5, i => 9 + i * 8.2 < h - 3 ? glyph(i, 0, 9 + i * 8.2, '#a82a1c') : '').join('') + path(box(-14, -4, 28, 7, 3), '#b07f47', 1.9) + path(box(-14, h - 3, 28, 7, 3), '#b07f47', 1.9)) + path(oval(-36, -56, 3.4), C.skin, 1.5); };
  let unroll = 0;
  const draw = (p, t) => {
    const q = Math.floor(t * 12) / 12, b = p.k, s = p.n * 2.1, wave = Math.sin(t * 17 + s) * 16, panic = p.on && b > .25, onPhone = p === caller && calling >= 0 || p === far && far.phone, shrug = p === far && p.thought?.line;
    const arms = panic ? [142 + wave, 142 - wave] : [14 + Math.sin(t * 1.6 + s) * 3, 14 - Math.sin(t * 1.6 + s) * 3]; if (p === reader) arms[0] = 72; if (onPhone) arms[p === caller ? 1 : 0] = 164; if (shrug) arms[1] = 62 + Math.sin(t * 3) * 6;
    const coat = p.soot > .5 ? p.sooty ??= '#' + [1, 3, 5].map(i => Math.round(parseInt(p.look.coat.slice(i, i + 2), 16) * .6 + 18).toString(16).padStart(2, '0')).join('') : p.look.coat; let out = '';
    if (b > .03) out += path(fire(31 * (.5 + b * .5), 132 * b, 3, q, s), C.red, 2.1) + path(fire(23 * (.5 + b * .5), 100 * b, 3, q, s + 3), C.orange, 0);
    out += human({ ...p.look, coat, arms, step: panic ? Math.sin(t * 19 + s) * 5 : 0, mood: panic || p.soot > .5 && !shrug ? 'sad' : 'flat' });
    if (p.soot > .5) out += `<path d="${oval(-6, -79, 3, 2)}${oval(6, -87, 2.600, 1.8)}${oval(-5, -52, 4, 5)}${oval(6, -41, 3.500, 3)}" fill="${INK}" opacity=".5"/>` + line('M-7 -96L-11 -103M-2 -98L-3 -106M3 -98L6 -105M8 -95L13 -101', 2);
    if (p === reader) out += scroll(unroll);
    if (onPhone) { const d = p === caller ? 1 : -1; out += path(box(d * 15 - 3, -93, 6, 19, 3), C.dark, 1.7) + path(oval(d * 18, -87, 3.4), C.skin, 1.4) + line(`M${d * 15} -74q${d * 3} 17 ${N(Math.abs(phones[0] - callX) * d - d * 8)} ${-4}`, 1.5); }
    if (b > .03) out += at(-9, 2, 1, path(fire(13, 46 * b, 3, q, s + 1), C.orange, 1.7) + path(fire(7, 25 * b, 2, q, s + 5), '#f0c86a', 0)) + at(11, 2, 1, path(fire(11, 34 * b, 2, q, s + 4), C.orange, 1.7) + path(fire(6, 18 * b, 2, q, s + 2), '#f0c86a', 0));
    if (p.flash > 0) out += line(many(10, i => { const a = i / 10 * TURN + .3, r = 48 + (1 - p.flash) * 16; return `M${N(Math.cos(a) * r * .8)} ${N(-54 + Math.sin(a) * r)}l${N(Math.cos(a) * 9)} ${N(Math.sin(a) * 9)}`; }).join(''), 2.4, C.red);
    if (!p.on && p.soot > .5 && p.idle < 4) out += many(3, i => { const v = (t * .45 + i / 3) % 1; return `<path d="${oval(Math.sin(v * 5 + i * 2) * 6 + (i - 1) * 5, -102 - v * 24, 2 + v * 5, 2 + v * 4)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity="${N((v < .2 ? v * 5 : 1 - v) * (1 - p.idle / 4))}"/>`; }).join('');
    p.body.innerHTML = out; p.e.setAttribute('transform', `translate(${N(p.x)} ${N(-Math.sin(p.hop * Math.PI) * 9)})`);
  };
  return (t, dt) => {
    let words = '', clouds = '';
    /* 念：展开纸卷的人先着，话沿着电线进喇叭，听见的都着 */
    if (reading < 0 && !reader.on && (nextRead -= dt) <= 0) read();
    if (reading >= 0) {
      reading += dt; if (reading > .6 && !reader.lit) { reader.lit = true; ignite(reader); }
      const k = (reading - .9) / 1.5; if (k > 0) words += stream(k, u => along(cable, u), C.red); const ears = people.filter(p => p !== reader && !p.immune), v = (reading - 2.1) / 1.2;
      if (v > 0 && v < 1.1) { for (const p of ears) words += stream(v, u => [hornX + 20 + (p.x - hornX - 20) * u, hornY + 4 + (-90 - hornY) * u * u], C.red); words += line(many(3, i => `M${hornX + 27 + i * 8} ${hornY - 9 - i * 3}q${5 + i} ${12 + i * 3} ${-1 - i} ${23 + i * 6}`).join(''), 2); }
      if (reading > 3.1 && !reader.heard) { reader.heard = true; for (const p of ears) { p.thought = null; ignite(p); } } if (reading > 4) { reading = -1; reader.lit = reader.heard = false; nextRead = 27; }
    }
    unroll += ((reading >= 0 ? 1 : 0) - unroll) * Math.min(1, dt * 8);
    /* 转述：打电话的人要先想起来，所以自己又着了；电话那头没事 */
    if (calling >= 0) { calling += dt; far.phone = calling > .5; const k = (calling - 1) / 1.6; if (k > 0) words += stream(k, u => along(wire, u), INK); if (calling > 2.5 && !far.thought) { far.knows = true; far.thought = { line: true, t: 0 }; } if (calling > 4.2) { calling = -1; far.phone = false; } }
    for (const p of people) {
      p.hop = Math.max(0, p.hop - dt * 3.2); p.flash = Math.max(0, (p.flash ?? 0) - dt * 2.6);
      if (p.on) { p.burnt += dt; if (p.burnt > .8) p.soot = 1; if (!p.wet) p.k = Math.min(1, p.k + dt * 4.5); }
      else { p.k = Math.max(0, p.k - dt * 3); if (p.knows && !p.immune && !p.thought && !(p === reader && reading >= 0) && !(p === caller && calling >= 0)) { p.idle += dt; if (p.idle > p.wait - 3.4) { p.toy = ((p.toy ?? p.n) + 1) % TOYS.length; p.thought = { toy: p.toy, t: 0, slip: true }; } } }
      const th = p.thought; if (th) {
        th.t += dt; if (th.line) { clouds += bubble(p, sentence(0, -1, p.immune ? INK : C.red)); if (!p.immune && th.t > .6) ignite(p); if (th.t > (p.immune ? 4 : 1.3)) p.thought = null; }
        else { clouds += bubble(p, TOYS[th.toy]); if (th.t > (th.slip ? 2.8 : 1.6)) { p.thought = null; if (th.slip) p === caller ? call() : recall(p); } }
      }
      p.wet = false;
    }
    /* 戴着耳罩的人听不见，所以没事。谁烧得久先救谁 */
    const hot = people.filter(p => p.on && p.burnt > p.hold && !(p === reader && reading >= 0)); if (!guard.to?.on) guard.to = hot.sort((a, b) => b.burnt - a.burnt)[0] ?? null;
    const z = guard.to, reach = wide ? 46 : 40; if (z && !guard.side) guard.side = z.x < 80 ? 1 : z === caller ? -1 : guard.x < z.x ? -1 : 1; if (!z) guard.side = 0; const goal = z ? z.x + guard.side * reach : guard.home, d = goal - guard.x, walk = Math.abs(d) > 2; if (walk) { guard.x += Math.sign(d) * Math.min(Math.abs(d), dt * 125); guard.dir = Math.sign(d); } else if (z) guard.dir = -guard.side; else guard.dir = 1;
    const spraying = z && !walk; if (spraying) { z.wet = true; z.k = Math.max(0, z.k - dt * 1.15); if (z.k <= 0) { z.on = false; z.idle = 0; guard.to = null; guard.side = 0; } }
    guard.hop = Math.max(0, guard.hop - dt * 3.2); guard.e.setAttribute('transform', `translate(${N(guard.x)} ${N(-Math.sin(guard.hop * Math.PI) * 9)}) scale(${guard.dir} 1)`);
    guard.e.innerHTML = '<rect x="-20" y="-104" width="44" height="106" fill="transparent"/>' + human({ coat: '#5f6a6b', hair: C.brown, arms: [16, spraying ? 74 : 30], step: walk ? Math.sin(t * 13) * 7 : 0 }) + line('M-13 -42H13', 4, '#f0c86a') + line('M-12 -86Q-13 -102 0 -102Q13 -102 12 -86', 3.4) + path(box(-16, -91, 7, 15, 3), C.red, 1.9) + path(box(9, -91, 7, 15, 3), C.red, 1.9)
      + path(box(-22, -42, 12, 27, 4), C.red, 2) + line('M-16 -42V-47H-10', 2.6) + line(spraying ? 'M-10 -47Q8 -34 33 -56' : 'M-10 -47Q4 -28 22 -40', 2.4) + (spraying ? path('M31 -60L42 -65V-50L32 -53Z', C.dark, 1.7) : path('M20 -44L30 -40L26 -32L18 -37Z', C.dark, 1.7));
    if (spraying) words += many(18, i => { const v = (t * 2.4 + i / 18) % 1, x = guard.x + guard.dir * (43 + v * 36), y = -57 + ((i * 5 + Math.floor(t * 2.4 + i / 18) * 3) % 13 - 6) * v * 7; return `<path d="${oval(x, y, 2.5 + v * 5.5, 2.2 + v * 4.6)}" fill="${C.white}" stroke="${INK}" stroke-width="1.2"/>`; }).join('');
    for (const p of people) draw(p, t); over.innerHTML = words + clouds;
  };
};

/* ---------- 恒温蝴蝶 ---------- */
// 牌子上的数会跟着地方变；被最初那只碰到的一刻，数就定住了
ROOMS['恒温蝴蝶'] = (g, w) => {
  const wide = w > 520, top = wide ? -150 : -214, ice = wide ? [20, 112] : [12, 88], iceTop = wide ? -124 : -128, lampX = w - (wide ? 92 : 58), lampY = wide ? -128 : -150, pots = wide ? [196, 300, 404] : [150, 232], manX = w - 176;
  const bloom = (col, k) => line('M0 -18V-46M0 -28Q-11 -30 -14 -40M0 -24Q11 -27 13 -36', 2.6, C.leaf) + many(6, i => `<g transform="translate(0 -52) rotate(${i * 60})">${path(oval(0, -8, 4.6, 7), col, 1.6)}</g>`).join('') + path(oval(0, -52, 4.4), C.tan, 1.5) + path('M-13 -18H13L10 0H-10Z', C.orange, 1.9) + path(box(-15, -23, 30, 6, 2), C.orange, 1.8);
  const mesh = many(Math.ceil(w / 26) + 1, i => `M${i * 26} -900V0`).join('') + many(36, i => `M0 ${-i * 26}H${w}`).join('');
  g.append(svg('g', { 'pointer-events': 'none' }, line(mesh, .8, 'rgb(42 39 36 / .17)')
    + path(box(ice[0], iceTop, ice[1] - ice[0], -iceTop), '#b9d3d8', 2.4) + path(box(ice[0] - 5, iceTop - 9, ice[1] - ice[0] + 10, 11, 3), C.steel, 2.2) + path(`M${ice[0] + 3} -34L${ice[1] + 20} 0H${ice[0] + 3}Z`, C.white, 2) + line(many(5, i => `M${ice[0] + 10 + i * 15} ${iceTop + 4}v${7 + (i * 7) % 9}`).join(''), 2.6, C.white)
    + at((ice[0] + ice[1]) / 2, iceTop + 34, 1, line('M0 -11V11M-9.500 -5.500L9.500 5.500M-9.500 5.500L9.500 -5.500M-3 -10L0 -7L3 -10M-3 10L0 7L3 10', 2, C.white))
    + `<path d="M${lampX - 18} ${lampY + 16}L${lampX - (wide ? 64 : 46)} 0H${lampX + (wide ? 64 : 46)}L${lampX + 18} ${lampY + 16}Z" fill="#f0a05a" opacity=".5"/>` + line(`M${lampX} -900V${lampY - 12}`, 2.4)));
  const potG = pots.map((x, i) => { const e = svg('g', { transform: `translate(${x} 0)`, 'pointer-events': 'none' }, bloom([C.pink, C.white, C.red][i]) + `<g class="rime" opacity="0">${many(6, k => `<g transform="translate(0 -52) rotate(${k * 60})">${path(oval(0, -8, 4.6, 7), '#eef6f8', 1.6)}</g>`).join('') + path(oval(0, -52, 4.4), '#dcebf0', 1.5) + line('M0 -18V-44M0 -28Q-11 -30 -14 -40M0 -24Q11 -27 13 -36', 3, '#eef6f8')}</g>`); g.append(e); return { x, y: -62, rime: 0, e: e.querySelector('.rime') }; });
  const lampE = svg('g', { transform: `translate(${lampX} ${lampY})`, 'pointer-events': 'none' }, path('M-8 -12H8L24 14H-24Z', C.red, 2.1) + path('M-11 15a11 10 0 0 0 22 0Z', '#ffe2b0', 1.8) + `<g class="rime" opacity="0">${path('M-8 -12H8L24 14H-24Z', '#eef6f8', 2.1) + line('M-20 15v8M-12 15v12M14 15v9M21 15v6', 2.6, C.white)}</g>`); g.append(lampE); const shade = { x: lampX, y: lampY - 18, rime: 0, e: lampE.querySelector('.rime') }, perches = [...potG, shade];
  const man = svg('g', { 'pointer-events': 'none' }); if (wide) g.append(man); const mist = svg('g', { 'pointer-events': 'none' }), sky = svg('g'); g.append(mist, sky);
  const WING = 'M0 -2C5 -17 20 -22 22 -14C23 -5 12 1 0 2Z', HIND = 'M0 1C12 0 18 7 12 14C7 18 2 11 0 5Z';
  const wings = (col, edge, first) => `<g class="wing">${[-1, 1].map(s => `<g transform="scale(${s} 1)">${path(WING, edge, 1.7, .8) + path(HIND, edge, 1.7, .8) + `<path d="M0 -1C5 -13 16 -17 17.500 -12C18 -5 10 0 0 1ZM0 2C10 1 14 7 9.500 11C6 13 2 9 0 4Z" fill="${col}"/>` + (first ? many(4, i => `<circle cx="${[16.5, 17.5, 15.5, 12][i]}" cy="${[-14, -10, -6, 9][i]}" r="1.1" fill="#8fc1d8"/>`).join('') + line('M3 -6L13 -13M4 -3L15 -8M3 4L9 9', 1, '#eef6f8') : line('M2 -4L13 -11M3 5L8 9', 1))}</g>`).join('')}</g>` + path(oval(0, 0, 2, 7.5), first ? '#dcebf0' : INK, 1.2, 0) + line('M-1 -7Q-3 -13 -7 -14M1 -7Q3 -13 7 -14', 1.2);
  const KINDS = [[C.orange, '#3b3530'], [C.white, '#c9c2a6'], ['#e5bd55', '#8d5330'], ['#9fb7c0', '#4d5f68']], all = [], flakes = []; let hatch = 0, time = 0;
  const near = (x, y) => x > ice[0] && x < ice[1] + 2 && y > iceTop && y < 0 ? 253 : Math.abs(x - lampX) < (wide ? 50 : 40) && y > lampY + 10 ? 314 : 293;
  const roam = b => { const r = Math.random(); b.to = r < .27 ? [ice[0] + 22 + Math.random() * 46, iceTop + 46 + Math.random() * 30] : r < .54 ? [lampX - 26 + Math.random() * 52, -44 - Math.random() * 46] : [ice[1] + 40 + Math.random() * (w - ice[1] - 150), top + 22 + Math.random() * 84]; b.rest = .5 + Math.random() * 2; };
  const add = (first, x, y) => { const look = first ? ['#5a2b2b', '#efe2b8'] : KINDS[hatch++ % KINDS.length], e = svg('g', { class: 'hit' }, `<rect x="-26" y="-26" width="52" height="58" fill="transparent"/><g class="fly">${wings(...look, first)}</g><g class="ring"></g><g class="tag" transform="translate(0 25)"><rect x="${wide ? -17 : -20}" y="${wide ? -7.5 : -9}" width="${wide ? 34 : 40}" height="${wide ? 15 : 18}" rx="2" stroke="${INK}" stroke-width="1.4"/><text y="${wide ? 4.2 : 5}" text-anchor="middle" font-family="SimHei, 'Heiti SC', sans-serif" font-size="${wide ? 11.5 : 14}"></text></g>`), b = { first, x, y, e, fly: e.querySelector('.fly'), wing: e.querySelector('.wing'), tag: e.querySelector('rect + text') ?? e.querySelector('text'), plate: e.querySelector('.tag rect'), sign: e.querySelector('.tag'), up: 0, ring: e.querySelector('.ring'), k: first ? 100 : 293, lock: first, age: 0, life: 34 + Math.random() * 16, seed: Math.random() * 9, flash: 0, grow: first ? 1 : 0, tilt: 0, rest: 0, to: [x, y - 20] }; sky.append(e); all.push(b); sky.append(all[0].e);
    drag(e, g, { grab: () => !b.dead, move: p => { b.held = true; b.x = clamp(p[0], 14, w - 14); b.y = clamp(p[1], top, -16); }, drop: () => { b.held = false; b.numb = false; b.rest = 0; b.to = [b.x, b.y]; }, tap: () => { b.rest = 0; b.numb = false; b.first ? b.goal = null : roam(b); } }); return b; };
  const origin = add(true, pots[0], -62), most = wide ? 5 : 3; many(most, i => { const b = add(false, w * (.35 + i * .11), -70 - (i * 37) % 60); b.grow = 1; b.life += i * 7; roam(b); }); let turn = 0;
  const touch = b => { b.lock = true; b.flash = 1; if (b.numb) { b.numb = false; roam(b); } b.life = Math.max(b.life, b.age + 17); };
  return (t, dt) => {
    time = t;
    for (const b of all) {
      b.age += dt; b.grow = Math.min(1, b.grow + dt * 1.6); b.flash = Math.max(0, b.flash - dt * 1.3); let speed = b.first ? 62 : 46, still = false;
      if (b.first) { // 停一会儿，再去碰一只还没被碰过的；都碰完了就在花和灯之间来回
        if (!b.held) { if (b.goal?.dead || b.goal?.lock) b.goal = null; if (b.rest > 0) { b.rest -= dt; still = true; } else if (!b.goal) { const free = all.filter(o => !o.lock && !o.dead && !o.numb && o.grow >= 1), want = turn++ % 2 ? free.sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0] : null; b.goal = want ?? perches[(turn * 2 + (turn >> 2)) % perches.length]; }
          if (b.goal) { b.to = [b.goal.x, b.goal.y]; if (b.goal.rime != null && Math.hypot(b.x - b.goal.x, b.y - b.goal.y) < 4) { b.goal = null; b.rest = 4.2; still = true; } } }
        for (const o of all) if (!o.lock && !o.dead && Math.hypot(o.x - b.x, o.y - b.y) < 25) { touch(o); if (b.goal === o) { b.goal = null; b.rest = .01; } }
      } else {
        if (!b.lock) { b.k += (near(b.x, b.y) + (b.numb ? 0 : 4) - b.k) * Math.min(1, dt * .75); if (b.k < 264 && !b.held) b.numb = true; if (b.numb && b.k > 286) { b.numb = false; roam(b); } }
        if (!b.dead && b.age > b.life && !b.held) { b.dead = true; b.age = 0; b.lock = false; }
        if (b.dead) { b.k += (293 - b.k) * Math.min(1, dt * .8); b.y += (-7 - b.y) * Math.min(1, dt * 1.6); b.x += Math.sin(b.age * 3) * dt * 12; still = true; }
        else if (b.numb) { still = true; const onTray = b.x < ice[1] + 22, slope = -34 + (b.x - ice[0]) / (ice[1] + 20 - ice[0]) * 34 - 6, floor = onTray ? Math.min(-6, slope) : -6; b.y = Math.min(floor, b.y + dt * 90); if (b.y >= floor - 1 && b.x < ice[1] + 46) { b.x += dt * 21; b.y = onTray ? Math.min(-6, slope) : -6; } }
        else if (!b.held && Math.hypot(b.to[0] - b.x, b.to[1] - b.y) < 6) { b.rest -= dt; if (b.rest < 0) roam(b); }
      }
      if (!b.held && !still) { const dx = b.to[0] - b.x, dy = b.to[1] - b.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, speed * dt); b.x += dx / d * v + Math.cos(t * 3.1 + b.seed) * dt * 9; b.y += dy / d * v + Math.sin(t * 5 + b.seed) * dt * 17; b.tilt += (clamp(dx * .5, -24, 24) - b.tilt) * Math.min(1, dt * 4); } else b.tilt += ((b.numb || b.dead ? 78 : 0) - b.tilt) * Math.min(1, dt * 5);
      if (!b.held && !still) for (const o of all) { const dx = b.x - o.x, dy = (b.y - o.y) * .8, d = Math.hypot(dx, dy); if (o !== b && o !== b.goal && b !== o.goal && d < 46 && d > .1) { b.x += dx / d * (46 - d) * dt * 2.6; b.y += dy / d * (46 - d) * dt * 2.6; } } // 互相让一让，牌子才看得清
      b.x = clamp(b.x, 20, w - 20); b.y = clamp(b.y, top, -5); b.up += ((b.y > -36 ? 1 : 0) - b.up) * Math.min(1, dt * 9); b.sign.setAttribute('transform', `translate(0 ${N(25 - 48 * b.up)})`); const flap = b.numb || b.dead ? .28 : still ? .62 + Math.sin(t * 1.7 + b.seed) * .36 : .6 + Math.sin(t * 24 + b.seed) * .4;
      b.e.setAttribute('transform', `translate(${N(b.x)} ${N(b.y)})`); b.fly.setAttribute('transform', `rotate(${N(b.tilt)}) scale(${N(b.grow * 100) / 100})`); b.wing.setAttribute('transform', `scale(${N(flap * 100) / 100} 1)`); b.e.setAttribute('opacity', b.dead ? N(clamp(5 - b.age, 0, 1)) : 1);
      const s = Math.round(b.k) + 'K'; if (b.tag.textContent !== s) b.tag.textContent = s; const set = b.first ? 2 : b.lock ? 1 : 0; if (b.set !== set) { b.set = set; b.plate.setAttribute('fill', [C.white, C.red, '#3f6d86'][set]); b.tag.setAttribute('fill', set ? '#fff' : INK); }
      b.ring.innerHTML = b.flash > 0 ? `<path d="${oval(0, 0, 20 + (1 - b.flash) * 16)}" fill="none" stroke="${C.white}" stroke-width="${N(b.flash * 5)}"/>` : '';
    }
    for (let i = all.length; i--;) if (all[i].dead && all[i].age > 5) { all[i].e.remove(); all.splice(i, 1); const p = pots[hatch % pots.length]; roam(add(false, p, -40)); } // 新羽化的都是普通的
    for (const p of perches) { const on = Math.hypot(origin.x - p.x, origin.y - p.y) < 12; p.rime = clamp(p.rime + (on ? dt * .5 : -dt * .12), 0, 1); p.e.setAttribute('opacity', N(p.rime * 100) / 100); }
    if (flakes.length < 46) flakes.push({ x: origin.x + (Math.random() - .5) * 26, y: origin.y + 4, v: 12 + Math.random() * 16, t: 0, snow: Math.random() < .3, s: Math.random() * 6 }); let fog = '';
    for (let i = flakes.length; i--;) { const f = flakes[i]; f.t += dt; f.y = Math.min(-3, f.y + f.v * dt); f.x += Math.sin(f.t * 2 + f.s) * dt * 7; const k = f.t / 2.4; if (k >= 1) { flakes.splice(i, 1); continue; } fog += f.snow ? line(`M${N(f.x - 2.6)} ${N(f.y)}h5.200M${N(f.x)} ${N(f.y - 2.6)}v5.200`, 1.5, '#fff') : `<ellipse cx="${N(f.x)}" cy="${N(f.y)}" rx="${N(4 + k * 13)}" ry="${N(3 + k * 5)}" fill="#f4f8f6" opacity="${N((1 - k) * 42) / 100}"/>`; } mist.innerHTML = fog;
    if (wide) { const look = clamp((origin.x - manX) / 40, -6, 6); man.setAttribute('transform', `translate(${manX} 0)`); man.innerHTML = human({ hair: C.brown, arms: [56, 30 + Math.sin(t * 7) * 4], bow: N(look * .6), mood: 'happy' }) + at(-22, -50, 1, path('M-9 -12L7 -8L4 8L-12 4Z', C.white, 1.7) + line('M-6 -7L3 -5M-7 -3L2 -1', 1.1)); }
  };
};

/* ---------- 斩铁剑 ---------- */
// 传送带送来一样，就斩一样。秤上少掉的就是铁
ROOMS['斩铁剑'] = (g, w) => {
  const wide = w > 520, tx = w * (wide ? .47 : .56), gap = wide ? 156 : 142, belt = -30, manX = tx - (wide ? 92 : 88), STEEL = '#8f938f';
  const drop = (k, h) => Math.min(h, k * k * 520); // k 是斩中以后过了几秒，-1 是还没斩
  const ITEMS_ = [
    { kg: [50, 0], stab: true, draw: (k, hurt) => k < 0 ? path('M-34 -44H30Q42 -44 46 -36Q34 -30 20 -28L14 -14L24 -6V0H-22V-6L-12 -14L-14 -28Q-30 -30 -34 -44Z', C.dark, 2.3) + line('M-30 -40H28', 1.4, STEEL) + (hurt ? path(oval(-27, -36, 2.6), C.white, 1) : '') : '' },
    { kg: [24, 23.2], draw: k => many(9, i => { const r = Math.floor(i / 3), c = i % 3; return path(box(-32 + c * 21 + (r % 2 ? 4 : 0), -14 - r * 13, 20, 12), k < 0 ? C.red : '#e6dcc4', 1.8); }).join('') + (k < 0 ? '' : many(12, i => { const x = -36 + (i * 29) % 76, y = -38 + (i * 13) % 34; return `<circle cx="${N(x + Math.sin(i) * k * 5)}" cy="${N(Math.min(-1.5, y + drop(k, 60)))}" r="${1.2 + i % 3 * .6}" fill="#e6dcc4" stroke="${INK}" stroke-width=".9"/>`; }).join('')) },
    { kg: [14.2, 3.6], draw: k => { const d = k < 0 ? 0 : k, flat = d ? 1 - ease(d * 2.4) * .8 : 1, wheel = x => `<g transform="translate(${x + (d ? Math.sign(x) * ease(d * 2) * 6 : 0)} 0) scale(1 ${N(flat * 100) / 100})">${line(oval(0, -17, 15), 5)}${k < 0 ? line(many(6, i => { const a = i * 1.047; return `M0 -17L${N(Math.cos(a) * 13)} ${N(-17 + Math.sin(a) * 13)}`; }).join(''), 1) : ''}</g>`; return wheel(-27) + wheel(27) + (k < 0 ? line('M-27 -17L-12 -42H17L-2 -17ZM-12 -42L-2 -17M27 -17L15 -50H22M-12 -42L-15 -52', 3.6, C.red) + line('M-27 -17L-12 -42H17L-2 -17ZM-12 -42L-2 -17M27 -17L15 -50H22M-12 -42L-15 -52', 1.2) : '') + at(-15, -53 + drop(d, 49), 1, path('M-9 -3Q0 -6 9 -2Q5 3 -6 2Z', C.brown, 1.8), '') + at(25, -50 + drop(d, 47), 1, path(box(-5, -3, 11, 6, 3), C.dark, 1.7)); } },
    { kg: [.5, .4], draw: k => { const s = k < 0 ? 0 : ease((k - 1.1) * 2.2), a = 17 + s * 17, h = 46 - s * 30; return k < 0 ? path(box(-19, -50, 38, 50, 3), C.steel, 2.2) + line('M-19 -44H19M-19 -6H19', 1.5) + path(box(-19, -39, 38, 28), C.white, 1.5) + at(0, -15, .9, path('M0 0Q-11 -10 0 -24Q11 -10 0 0Z', C.leaf, 1.7) + line('M0 2V-17', 1.2)) : path(`M${N(-a)} 0Q${N(-a - 2)} ${N(-h * .6)} ${N(-a * .8)} ${N(-h)}Q0 ${N(-h - 5)} ${N(a * .8)} ${N(-h)}Q${N(a + 2)} ${N(-h * .6)} ${N(a)} 0Z`, C.leaf, 2) + line(many(5, i => `M${N((-.7 + i * .33) * a)} ${N(-h * (.3 + i % 2 * .35))}q5 -5 9 0`).join(''), 1.4); } },
    { kg: [18, 18], draw: k => path(box(-6, -66, 12, 66), C.tan, 2.1) + path(box(-26, -50, 52, 9, 3), C.tan, 2) + path(oval(0, -74, 11, 12), C.tan, 2) + line('M-4 -76h1M4 -76h1M-3 -69H3M-2 -60V-54M2 -36V-18', 1.5) + path('M-16 0L-6 -12H6L16 0Z', C.brown, 2) + (k < 0 ? '' : line('M-7 -36L7 -27', 3.4) + line('M-6 -35L6 -27.500', 1.4, '#f3dfae')) },
    { kg: [2, .6], draw: k => k < 0 ? path('M-27 -32H27L23 0H-23Z', '#c3c9c6', 2.2) + line('M-30 -32H30M-27 -25H-36V-16H-26M27 -25H36V-16H26', 2.6) + path('M-24 -34Q0 -46 24 -34Z', '#c3c9c6', 2) + path(oval(0, -43, 4), C.dark, 1.6) + line('M-17 -24L-15 -8', 2.4, C.white) : `<g transform="translate(0 ${N(-26 + drop(k, 26))})">${path('M-17 0Q-7 -9 1 -8Q11 -8 17 0Z', '#aeb9ba', 1.8) + line('M-7 -4h2M1 -5h2M7 -2h2', 1.6, C.white)}</g>` },
  ];
  g.append(svg('g', { 'pointer-events': 'none' }, path(box(-20, belt, w + 40, 13, 6), C.brown, 2.2) + many(Math.ceil(w / 62) + 1, i => line(`M${i * 62 + 12} ${belt + 13}V0`, 5) + line(`M${i * 62 + 12} ${belt + 13}V0`, 2, C.tan)).join('')));
  const ribs = svg('g', { 'pointer-events': 'none' }), goods = svg('g', { class: 'hit' }), board = svg('g', { 'pointer-events': 'none', transform: `translate(${N(tx)} ${wide ? -137 : -166})` }, line(`M0 15V${wide ? 24 : 30}`, 2) + path(box(-44, -15, 88, 30, 3), C.dark, 2.2) + path(box(-38, -10, 76, 20, 1.5), C.white, 1.3, 0) + `<text y="5.800" text-anchor="middle" font-family="SimHei, 'Heiti SC', sans-serif" font-size="16" fill="${INK}"></text>`), man = svg('g', { class: 'hit' }), watch = svg('g', { 'pointer-events': 'none' }), fx = svg('g', { 'pointer-events': 'none' });
  g.append(ribs, board, goods, fx); if (wide) g.append(watch); g.append(man); const text = board.querySelector('text');
  let at0 = 0, pos = 0, stage = 'rest', s = .2, cut = -1, poked = false, kg = ITEMS_[0].kg[0], stumble = 0, hurry = false; const n = ITEMS_.length, item = i => ITEMS_[((i % n) + n) % n]; const go = ev => { ev.stopPropagation(); hurry = true; }; goods.addEventListener('click', go); man.addEventListener('click', go);
  const next = (name) => { stage = name; s = 0; };
  const sword = a => `<g transform="rotate(${N(a)})">` + path('M-2.600 -8L-2.200 -66L0 -73L2.200 -66L2.600 -8Z', '#dfe4e1', 1.7, .6) + line('M0 -12V-62', .9) + path(box(-9, -9, 18, 4, 1.5), C.dark, 1.6) + path(box(-2.5, -5, 5, 13, 1.5), C.brown, 1.5) + path(oval(0, 10, 3), C.dark, 1.4) + '</g>';
  return (t, dt) => {
    s += dt; const it = item(at0); let arm = 42, blade = 6, step = 0, lean = 0, bow = 0;
    if (stage === 'rest' && (s > 1.4 || hurry && s > .1)) { hurry = false; next(it.stab && !poked ? 'stab' : 'raise'); }
    if (stage === 'stab') { const k = s < .45 ? ease(s / .45) * .0 : s < .62 ? ease((s - .45) / .17) : 1 - ease((s - .95) / .4); arm = 68 + 14 * k; blade = 92 - 86 * (1 - ease(s / .3)) - 86 * ease((s - 1.3) / .4); lean = -16 + 26 * k; if (s > .6) poked = true; if (s > 1.7) next('raise'); } // 刺不算
    if (stage === 'raise') { const k = ease(s / .42); arm = 42 + 112 * k; blade = 6 - 38 * k; bow = -5 * k; if (s > .6) next('cut'); }
    if (stage === 'cut') { const k = ease(s / .13); arm = 154 - 92 * k; blade = -32 + 134 * k; bow = -5 + 15 * k; if (s > .09 && cut < 0) { cut = 0; stumble = it.kg[0] - it.kg[1] > 9 ? 1 : 0; } if (s > .5) next('after'); }
    if (stage === 'after') { const k = ease((s - .5) / .6); arm = 62 - 20 * k; blade = 102 - 96 * k; if (s > 2.6 || hurry && s > .7) { hurry = false; next('move'); } }
    if (stage === 'move') { pos = at0 + ease(s / 1.3); if (s > 1.3) { at0++; pos = at0; cut = -1; poked = false; kg = item(at0).kg[0]; next('rest'); } }
    if (cut >= 0) { cut += dt; kg += (it.kg[1] - kg) * Math.min(1, dt * 14); } stumble = Math.max(0, stumble - dt * .9); const trip = Math.sin(stumble * Math.PI); bow += trip * 17; lean += trip * 15; step = trip * 9; blade -= trip * 46;
    const shown = (stage === 'move' ? 0 : Math.max(0, kg)).toFixed(1) + ' kg'; if (text.textContent !== shown) text.textContent = shown;
    let out = ''; for (let i = at0 - 2; i < at0 + 5; i++) { const x = tx + (i - pos) * gap; if (x < -60 || x > w + 60 || i < 0) continue; const k = i < at0 ? 9 : i === at0 ? cut : -1; out += at(x, belt - 1, 1, item(i).draw(k, i === at0 && poked)) + `<rect x="${N(x - 42)}" y="${belt - 86}" width="84" height="86" fill="transparent"/>`; } goods.innerHTML = out;
    const off = ((pos * gap) % 26 + 26) % 26; ribs.innerHTML = line(many(Math.ceil(w / 26) + 2, i => `M${N(i * 26 - off)} ${belt + 3}v7`).join(''), 1.5);
    let f = ''; if (stage === 'cut' && s < .3) f += `<path d="M${N(manX + 30)} -128Q${N(manX + 128)} -112 ${N(manX + 100)} -34Q${N(manX + 104)} -98 ${N(manX + 30)} -128Z" fill="#fff" opacity="${N((1 - s / .3) * 10) / 10}"/>`; // 空气冲进铁留下的空位
    if (cut >= 0 && cut < .32 && it.kg[0] - it.kg[1] > .3) { const k = cut / .42, cy = belt - 24; f += line(many(14, i => { const a = i / 14 * TURN, r = 64 * (1 - k) + 6, q = r + 15 * (1 - k); return `M${N(tx + Math.cos(a) * q)} ${N(cy + Math.sin(a) * q * .72)}L${N(tx + Math.cos(a) * r)} ${N(cy + Math.sin(a) * r * .72)}`; }).join(''), 2.4, C.white); }
    if (stage === 'stab' && s > .6 && s < .85) f += line(many(6, i => { const a = Math.PI * (.6 + i * .16), r = 7 + (s - .6) * 50; return `M${N(tx - 31 + Math.cos(a) * r)} ${N(belt - 37 + Math.sin(a) * r)}l${N(Math.cos(a) * 7)} ${N(Math.sin(a) * 7)}`; }).join(''), 2.2, '#ffd98a'); fx.innerHTML = f;
    const r = arm * Math.PI / 180, hx = 11 + 27 * Math.sin(r), hy = -64 + 27 * Math.cos(r); man.setAttribute('transform', `translate(${N(manX + lean)} 0)`);
    man.innerHTML = '<rect x="-24" y="-104" width="52" height="106" fill="transparent"/>' + `<g transform="translate(0 -30) rotate(${N(bow)}) translate(0 30)">${at(hx, hy, 1, sword(blade))}</g>` + human({ coat: '#6f7f86', hair: INK, arms: [18 + trip * 90, arm], step, bow: N(bow), mood: trip > .3 ? 'sad' : 'flat' }) + line('M-12 -44H12', 3.4, C.red);
    if (wide) { const gasp = cut >= 0 && cut < 1.2 && it.kg[0] !== it.kg[1]; watch.setAttribute('transform', `translate(${w - 52} 0)`); watch.innerHTML = human({ hair: C.brown, arms: [56, gasp ? 128 : 30 + Math.sin(t * 7) * 4], bow: gasp ? 6 : 0 }) + at(-21, -50, 1, path('M-9 -12L7 -8L4 8L-12 4Z', C.white, 1.7) + line('M-6 -7L3 -5M-7 -3L2 -1', 1.1)); }
  };
};

/* ---------- 时间线收束器 ---------- */
// 红线是收束器所在的那一条。按下去，别的都没了；砸掉它，它就到别的线上去，等那边的人按
ROOMS['时间线收束器'] = (g, w) => {
  const wide = w > 520, count = wide ? 10 : 8, zoom = wide ? 1.34 : 1.5, manX = wide ? 66 : 44, px = manX + (wide ? 50 : 46), rootX = px + 19, rootY = wide ? -76 : -84, endX = w - (wide ? 104 : 106), hi = wide ? -146 : -212, lo = -14, COATS = [C.white, C.pink, '#9fb7c0', '#d9cf9f', C.orange, '#b9c4b4'], HAIRS = [INK, C.brown, '#b9853f', '#8f8b80'], WALLS = ['#d9e3d3', '#f0d9b8', '#c9d9e0', '#ecd0c8'], pick = (L, not) => { const M = L.filter(v => v !== not); return M[Math.random() * M.length | 0]; };
  let here = { coat: C.white, hair: INK, wall: WALLS[0], plant: 0 }; const other = o => { const n = { ...o, coat: pick(COATS, o.coat) }; if (Math.random() < .7) n.hair = pick(HAIRS, o.hair); if (Math.random() < .7) n.wall = pick(WALLS, o.wall); if (Math.random() < .6) n.plant = (o.plant + 1 + (Math.random() * 2 | 0)) % 3; return n; };
  const PLANT = [line('M0 -12V-30M0 -18Q-9 -21 -11 -30M0 -16Q9 -19 11 -28', 2.4, C.leaf) + many(5, i => `<g transform="translate(0 -34) rotate(${i * 72})">${path(oval(0, -5, 3.4, 5), C.red, 1.3)}</g>`).join(''), path('M-7 -12V-34Q-7 -42 0 -42Q7 -42 7 -34V-12Z', C.leaf, 1.8) + line('M-7 -22H-13V-31M7 -26H13V-35', 3.4, C.leaf) + line('M-3 -34v3M3 -28v3M-2 -20v3', 1.2), line('M0 -12Q-3 -22 -13 -20M0 -12Q2 -28 -6 -38M0 -12Q4 -26 12 -34M0 -12Q6 -18 15 -17', 3, C.leaf)], POT = path('M-10 -13H10L7 0H-7Z', C.orange, 1.7);
  const room = svg('g'), tint = svg('rect', { x: -2, y: -900, width: rootX + 14, height: 900, opacity: .5 }), body = svg('g', { class: 'hit' }), panel = svg('g', { class: 'hit' }), tree = svg('g', { 'pointer-events': 'none' }); room.append(tint, body, panel); g.append(room, tree);
  const KEY = many(6, i => [-8 + (i % 2) * 16, -20 + (i >> 1) * 15]), HOT = 3; // 六个键，红的是它
  let edges = [], leaves = [], own = 0, age = 0, state = 'grow', s = 0, pressed = 0, dull = [0, 0, 0, 0, 0, 0], broken = 0, hammer = 0, round = 0, order = null, line0 = null;
  const plant = () => { // 长出一棵新的树
    edges = []; leaves = many(count, i => ({ x: endX + (i % 2 ? (wide ? 46 : 50) : 0), y: lo - 2 + (hi - lo + (wide ? 2 : 10)) * (i + .5) / count, world: other(here), i })); own = 1 + Math.random() * (count - 2) | 0; leaves[own].world = { ...here }; age = 0;
    const grow = (a, b, x, y, t0) => { if (b - a === 1) { const q = leaves[a]; edges.push({ a, b, x, y, u: q.x, v: q.y, t0, t1: 5.4 + (a % 3) * .3 }); return; } const m = b - a === 2 ? a + 1 : a + Math.round((b - a) * (.38 + Math.random() * .24)), depth = Math.log2(count / (b - a)), u = rootX + (endX - rootX - 34) * clamp((depth + 1) / (Math.log2(count) + .35) + jit(.03), .1, .93); for (const [p, q] of [[a, m], [m, b]]) { const v = q - p === 1 && u > endX - 60 ? leaves[p].y : (leaves[p].y + leaves[q - 1].y) / 2; if (q - p === 1) { grow(p, q, x, y, t0); continue; } edges.push({ a: p, b: q, x, y, u, v, t0, t1: t0 + 1.25 }); grow(p, q, u, v, t0 + 1.25); } }; grow(0, count, rootX, rootY, .3);
  }; plant();
  const press = () => { if (state === 'grow' && age > 1) { state = 'press'; s = 0; } }, smash = () => { if (state === 'grow' && age > 1.5) { state = 'smash'; s = 0; } };
  body.addEventListener('click', ev => { ev.stopPropagation(); press(); }); panel.addEventListener('click', ev => { ev.stopPropagation(); const k = ev.target.dataset?.key; if (k == null) smash(); else if (+k === HOT) press(); else dull[k] = 1; });
  const curve = (e, flat = 0) => { const y = mix_(e.y, rootY, flat), v = mix_(e.v, rootY, flat), m = (e.u - e.x) * .5; return `M${N(e.x)} ${N(y)}C${N(e.x + m)} ${N(y)} ${N(e.u - m)} ${N(v)} ${N(e.u)} ${N(v)}`; }, mix_ = (a, b, k) => a + (b - a) * k;
  const mini = (q, hot, k) => { const o = q.world; return at(q.x + 14 * zoom, q.y, N(k * zoom * 100) / 100, path(box(-14, -9.5, 28, 19, 1.5), hot ? C.red : '#8f8b80', 1.5, 0) + `<rect x="-11.500" y="-7" width="23" height="14" fill="${o.wall}" stroke="${INK}" stroke-width=".9"/><clipPath id="mini${q.i}"><rect x="-11.500" y="-7" width="23" height="14"/></clipPath><g clip-path="url(#mini${q.i})">${at(-4, 7.5, .17, human({ coat: o.coat, hair: o.hair }))}${at(6.5, 7, .3, POT + PLANT[o.plant])}</g>` + (hot ? `<circle cx="1.500" cy="-1" r="2.300" fill="${C.red}" stroke="${INK}" stroke-width=".8"/>` : '')); };
  return (t, dt) => {
    s += dt; if (state === 'grow') { age += dt; if (age > 10.5) { round++; state = round % 3 === 2 ? 'smash' : 'press'; s = 0; } }
    dull = dull.map(v => Math.max(0, v - dt * 3)); let hot = own, flat = 0, pull = 1, only = false, gone = false, arm = 24 + Math.sin(t * 1.6) * 3, bow = 0; pressed = Math.max(0, pressed - dt * 2);
    if (state === 'press') { const k = ease(s / .45); arm = 24 + 62 * k; bow = 6 * k; if (s > .5) { only = true; pressed = 1; } if (s > .5) { const r = 1 - ease((s - 1.9) / .5); arm = 86 * r + 24 * (1 - r); bow = 6 * r; flat = ease((s - 2) / .7); pull = 1 - ease((s - 2.7) / .7); } if (s > 3.5) { state = 'grow'; plant(); } }
    if (state === 'smash') { if (!order) { do order = { to: Math.random() * count | 0 }; while (Math.abs(order.to - own) < 3); } const k = s < .7 ? ease(s / .7) : s < .84 ? 1 - ease((s - .7) / .14) : 0; arm = 74 + 84 * k; bow = -8 * k; hammer = s < 1.7 ? 1 : 0; if (s > .82) { if (!order.done) broken = 1; hot = order.to; } if (s > 1.7) { arm = 24; bow = 0; }
      if (s > 5) { only = true; gone = s < 6.1; if (!order.done && s > 5.05) { order.done = true; here = { ...leaves[order.to].world }; broken = 0; } flat = ease((s - 6.4) / .7); pull = 1 - ease((s - 7.1) / .7); } if (s > 7.9) { state = 'grow'; order = null; plant(); } }
    /* 线和线上的世界 */
    let ink = '', red = '', boxes = ''; const clock = state === 'grow' ? age : Math.max(age, 0); for (const e of edges) { const on = hot >= e.a && hot < e.b; if (only && !on) continue; const k = clamp((clock - e.t0) / (e.t1 - e.t0), 0, 1); if (k <= 0) continue; const dash = k < 1 ? ` pathLength="1" stroke-dasharray="${N(k * 100) / 100} 2"` : ''; const one = (c, width) => `<path d="${curve(e, only ? flat : 0)}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="${k < 1 ? 'butt' : 'round'}"${dash}/>`; if (on) red += one(INK, 5.6) + one(C.red, 3.2); else ink += one(INK, 2); }
    if (!only) for (const e of edges) { const k = clock - e.t1 - .2; if (k > 0 && e.b - e.a > 1) ink += line(many(3, i => `M${N(e.u)} ${N(e.v)}q${N(12 * Math.min(1, k))} ${N((i - 1) * 5)} ${N(Math.min(1, k) * (20 + i * 6))} ${N((i - 1) * 13 * Math.min(1, k))}`).join(''), 1, 'rgb(42 39 36 / .5)'); }
    for (const q of leaves) { if (only && q.i !== hot) continue; const k = ease((clock - 5.5 - (q.i % 3) * .3) * 3); if (k > .02) { const y = only ? mix_(q.y, rootY, flat) : q.y; boxes += mini({ ...q, y }, q.i === hot, k * (only ? clamp(pull * 3, 0, 1) : 1)); } }
    const clip = only && pull < 1 ? `<clipPath id="pull${Math.round(w)}"><rect x="${rootX - 4}" y="-900" width="${N((w - rootX) * pull + 2)}" height="980"/></clipPath><g clip-path="url(#pull${Math.round(w)})">` : '<g>'; tree.innerHTML = clip + ink + red + boxes + '</g>';
    /* 这间屋子 */
    room.setAttribute('visibility', gone ? 'hidden' : 'visible'); tint.setAttribute('fill', here.wall);
    const r = arm * Math.PI / 180, hx = 11 + 27 * Math.sin(r), hy = -64 + 27 * Math.cos(r); body.setAttribute('transform', `translate(${manX} 0)`); body.innerHTML = (wide ? at(-42, 0, 1, POT + PLANT[here.plant]) : at(-29, 0, .8, POT + PLANT[here.plant])) + '<rect x="-22" y="-104" width="38" height="106" fill="transparent"/>' + (hammer ? `<g transform="rotate(${bow} 0 -30)">${at(hx, hy, 1, `<g transform="rotate(${N(-(arm - 96) * .9 + 20)})">` + line('M0 4V-24', 4.6) + line('M0 4V-24', 2.2, C.tan) + path(box(-10, -33, 20, 12, 2), C.dark, 1.8) + '</g>')}</g>` : '') + human({ coat: here.coat, hair: here.hair, arms: [18, arm], bow });
    const shock = state === 'smash' && s > .82 && s < 1.5 ? (s - .82) / .68 : 0; panel.setAttribute('transform', `translate(${px} -76)`);
    panel.innerHTML = line('M0 34V76M-13 76H13', 4.6) + path(box(-18, -35, 36, 70, 3), broken ? '#77746b' : C.steel, 2.3) + (broken ? line('M-16 -24L-4 -12L-9 2L5 10L0 32M-4 -12L14 -22M5 10L16 4', 2) + KEY.map(([x, y], i) => i % 3 ? path(oval(x + (i % 2 ? 3 : -2), y + 3, 4.6), '#a9a498', 1.5) : line(`M${x} ${y}q3 6 -2 10`, 1.4, C.red)).join('') : KEY.map(([x, y], i) => { const on = i === HOT, d = on ? pressed : dull[i]; return `<g transform="translate(${x} ${N(y + d * 1.8)})">${path(oval(0, 0, on ? 6.4 : 5.4), on ? C.red : '#cfcab8', on ? 2 : 1.5, d > .2 ? 0 : 1.2) + (on ? line('M-2.800 -3Q-1 -4.600 1.500 -4', 1.4, '#f6c9b8') : '')}<circle r="8" fill="transparent" data-key="${i}"/></g>`; }).join('') + path(box(-8, -32, 16, 5, 1), C.dark, 1.2)) + (shock ? many(9, i => { const a = -2.6 + i * .5, d = shock * 54; return path(poly([[-3, -3], [4, -1], [0, 4]]), i % 3 ? '#cfcab8' : C.red, 1.3, 0).replace(/<path/g, `<path transform="translate(${N(Math.cos(a) * d)} ${N(Math.sin(a) * d + shock * shock * 74)}) rotate(${Math.round(shock * 400 + i * 40)})"`); }).join('') : '') + (pressed > .2 ? `<path d="${oval(KEY[HOT][0], KEY[HOT][1], 10 + (1 - pressed) * 26)}" fill="none" stroke="${C.red}" stroke-width="${N(pressed * 4)}"/>` : '');
  };
};

/* ---------- 还没有专门画过的 ---------- */
// 盖着布的东西，围着隔离栏，旁边有人记录。形状按名字变；戳它一下，布底下会动
const plain = name => (g, w) => {
  let n = 7; for (const ch of name) n = (n * 31 + ch.codePointAt(0)) % 99991; seed = n + 1; const x = w * .5, a = 34 + rnd() * 26, h = 62 + rnd() * 46, k = 2 + Math.floor(rnd() * 3), bumps = many(k, i => [(-a * .7) + (a * 1.4) * i / (k - 1), h * (.72 + rnd() * .28)]), post = px => path(box(px - 3, -44, 6, 44), C.white, 1.8) + line(`M${px - 3} -34H${px + 3}M${px - 3} -20H${px + 3}`, 4, C.red) + path(oval(px, -47, 5), C.red, 1.7);
  const cloth = q => { let d = `M${N(-a - 10)} 0Q${N(-a - 4)} ${N(-h * .5)} ${N(bumps[0][0] - 9)} ${N(-bumps[0][1] * .92)}`; bumps.forEach(([u, v], i) => { const y = v + q * Math.sin(i * 2 + q * 9) * 9; d += `Q${N(u)} ${N(-y - 9)} ${N(u + 9)} ${N(-y * .93)}`; if (bumps[i + 1]) d += `Q${N((u + bumps[i + 1][0]) / 2)} ${N(-Math.min(v, bumps[i + 1][1]) * .74)} ${N(bumps[i + 1][0] - 9)} ${N(-bumps[i + 1][1] * .92)}`; }); return path(d + `Q${N(a + 6)} ${N(-h * .4)} ${N(a + 12)} 0` + many(6, () => `q${N(-(a * 2 + 22) / 12)} -7 ${N(-(a * 2 + 22) / 6)} 0`).join('') + 'Z', '#d9d5c4', 2.2) + line(bumps.map(([u, v]) => `M${N(u - 3)} ${N(-v * .8)}Q${N(u - 9)} ${N(-v * .4)} ${N(u - 5)} -10`).join(''), 1.4); };
  g.append(svg('g', {}, path(box(x - a - 26, -9, a * 2 + 52, 9), '#b9b8ab', 2))); const e = svg('g', { class: 'hit', transform: `translate(${x} -9)` }); g.append(e); const gap = a + 58; g.append(svg('g', { 'pointer-events': 'none' }, [-1, 0, 1].map(s => post(x + s * gap)).join('') + line(`M${N(x - gap + 3)} -36q${N(gap / 2 - 3)} 13 ${N(gap - 6)} 0M${N(x + 3)} -36q${N(gap / 2 - 3)} 13 ${N(gap - 6)} 0`, 3, C.red))); const man = svg('g', { 'pointer-events': 'none' }); g.append(man);
  let stir = 0; e.addEventListener('click', ev => { ev.stopPropagation(); stir = 1; }); let shown = -1; return (t, dt) => { stir = Math.max(0, stir - dt * .9); const breath = (Math.sin(t * .9) > .96 ? .12 : 0) + stir, q = N(breath * 10) / 10; if (q !== shown) { e.innerHTML = cloth(breath); shown = q; } const back = stir > .2 ? 10 : 0; man.setAttribute('transform', `translate(${N(x + gap + 44 + back)} 0)`); man.innerHTML = human({ arms: [58, 34 + Math.sin(t * 6) * 5], mood: stir > .2 ? 'sad' : 'flat', bow: stir > .2 ? 8 : 0 }) + at(-20, -50, 1, path('M-9 -12L7 -8L4 8L-12 4Z', C.white, 1.7) + line('M-6 -7L3 -5M-7 -3L2 -1', 1.1)); };
};
