// 路径页右上角的洞口：和球面上同一个起点的版画一样，深度是这条路写到的地方
{
  const canvas = document.querySelector('[data-hole]'), hole = JSON.parse(canvas.dataset.hole), c = canvas.getContext('2d');
  const paint = () => {
    const size = canvas.clientWidth, k = Math.min(devicePixelRatio || 1, 2), r = size * .27;
    if (!size) return;
    canvas.width = canvas.height = size * k;
    c.setTransform(k, 0, 0, k, size / 2 * k, size / 2 * k);
    c.lineCap = 'round'; c.fillStyle = c.strokeStyle = INK; c.globalAlpha = .92;
    seed = hole.seed; U = r * .165; FAR = size * .5 - U * 2.4; OK = () => true;
    motif(hole.name)(c, r); rimHatch(c, r); c.globalAlpha = 1; punch(c, [0, 0, r]);
    c.globalCompositeOperation = 'destination-over';
    // 井画在纸的后面，裁成洞口的大小
    const under = el('canvas'), u = under.getContext('2d'); under.width = under.height = size * k; u.setTransform(k, 0, 0, k, size / 2 * k, size / 2 * k);
    u.beginPath(); u.arc(0, 0, r * 1.01, 0, TAU); u.clip(); well(u, hole, 0, 0, r, 1, -r * .3, r * .22);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(under, 0, 0); c.globalCompositeOperation = 'source-over';
  };
  paint();
  let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(paint, 200); });
}
