// 把每一瓣里的洞口摆开：互不压住、不出纸边，夹角小的靠近一些
export const GR = 1150, DL = Math.PI / 5; // 球半径，每瓣 36 度
const GW = GR * DL, Y0 = -640, Y1 = 1190, RUNS = 900;
const halfWidth = y => GW / 2 * Math.cos(y / GR);

let state = 11;
const random = () => {
  state = state + 0x6D2B79F5 | 0;
  let t = Math.imul(state ^ state >>> 15, 1 | state);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

// 把洞口推回纸边以内，返回还差多少
function keepInside(hole, p) {
  const margin = hole.r * 1.5 + 20;
  p.y = Math.min(Y1 - hole.r - 100, Math.max(Y0 + hole.r * 1.6, p.y));
  const room = Math.min(halfWidth(p.y - hole.r) - margin, halfWidth(p.y + hole.r) - margin, halfWidth(p.y + hole.r + 90) - hole.wide / 2 - 26);
  p.x = room < 0 ? 0 : Math.min(room, Math.max(-room, p.x));
  return Math.max(0, -room);
}

// angle(a, b) 返回两个洞口的夹角；结果写进每个洞口的 x、y
export function placeHoles(holes, angle) {
  const n = holes.length;
  let best = null;
  for (let run = 0; run < RUNS; run++) {
    const order = holes.map((_, i) => i).sort(() => random() - .5), P = [];
    order.forEach((i, k) => P[i] = { x: (k % 2 ? 1 : -1) * (run % 2 ? 1 : -1) * (60 + random() * 120), y: Y0 + 150 + (k + .5) / n * (Y1 - Y0 - 300) });
    let overlap;
    for (let step = 0; step < 160; step++) {
      overlap = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y || 1, d = Math.hypot(dx, dy);
        const need = (holes[i].r + holes[j].r) * 1.66 + 16 + Math.abs(dy / d) * 70;
        if (d >= need) continue;
        overlap += need - d;
        const f = (need - d) * .3;
        a.x += dx / d * f; a.y += dy / d * f; b.x -= dx / d * f; b.y -= dy / d * f;
      }
      P.forEach((p, i) => overlap += keepInside(holes[i], p) * 2);
    }
    let pull = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = angle(holes[i], holes[j]);
      if (a < 88) pull += (88 - a) / 8 * Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
    }
    const cost = overlap * 50 + pull + Math.abs(P.reduce((sum, p) => sum + p.x, 0));
    if (!best || cost < best.cost) best = { cost, overlap, P };
  }
  holes.forEach((hole, i) => { hole.x = Math.round(best.P[i].x); hole.y = Math.round(best.P[i].y); });
  if (best.overlap > 1) console.warn('这一瓣有点挤：' + holes.map(h => h.name).join('、'));
}
