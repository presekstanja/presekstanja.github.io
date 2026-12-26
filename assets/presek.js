// Levo od reza: sirova tabela. Desno: isti novac u jasnim slojevima.
(() => {
  const box = document.getElementById('cut'), cv = box.querySelector('canvas'), c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const L = [['Prihodi', '#1F5C57', '#F3EEE5', .24], ['Nabavka', '#5E9C92', '#0E1B1A', .27], ['Zarade', '#B9DDD6', '#16201F', .2], ['Porezi', '#D8CDB8', '#16201F', .13], ['Dobit', '#F2C94C', '#16201F', .16]];
  let W, H, D, table, cut = .5, aim = null, t0 = performance.now(), on = true;
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261227);
  function makeTable() { // offscreen, crta se jednom
    table = document.createElement('canvas'); table.width = cv.width; table.height = cv.height;
    const g = table.getContext('2d'); g.scale(D, D); g.fillStyle = '#E9E2D5'; g.fillRect(0, 0, W, H);
    const fs = W < 600 ? 11 : 13, rh = fs * 1.95, cw = fs * 7.6; g.font = `500 ${fs}px "Hanken Grotesk",system-ui,sans-serif`; g.textAlign = 'right';
    for (let y = rh * .8, r = 0; y < H + rh; y += rh, r++) {
      g.strokeStyle = 'rgba(22,32,31,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y + rh * .32); g.lineTo(W, y + rh * .32); g.stroke();
      for (let x = cw * .9; x < W + cw; x += cw) { const n = Math.floor(rnd() * 98e5 + 1e4), neg = rnd() < .13; g.fillStyle = neg ? 'rgba(178,58,46,.75)' : `rgba(22,32,31,${.34 + rnd() * .34})`; g.fillText((neg ? '−' : '') + n.toLocaleString('de-DE'), x, y); }
    }
  }
  const wave = (x, i, t) => Math.sin(x * .0042 + i * .75 + t * .28) * H * .02 + Math.sin(x * .0105 - i * 1.2 + t * .17) * H * .009;
  function draw(now) {
    const t = still ? 0 : (now - t0) / 1000;
    const idle = .5 + Math.sin(t * .42 - .5) * .24, goal = aim ?? (still ? .42 : idle);
    cut += (goal - cut) * (still ? 1 : .07);
    const X = cut * W; c.setTransform(D, 0, 0, D, 0, 0); c.drawImage(table, 0, 0, W, H);
    c.save(); c.beginPath(); c.rect(X, 0, W - X, H); c.clip();
    let y = 0; const mid = [];
    L.forEach(([, col, , h], i) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(X, H);
      const top = x => i ? y * H + wave(x, i, t) : -2;
      for (let x = X; x <= W + 8; x += 8) c.lineTo(x, top(x)); c.lineTo(W + 8, H); c.fill();
      if (i) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; for (let k = 1; k < 4; k++) { c.globalAlpha = .55 - k * .13; c.beginPath(); for (let x = X; x <= W + 8; x += 8) c.lineTo(x, top(x) + k * H * h * .2); c.stroke(); } c.globalAlpha = 1; }
      mid.push((y + h / 2) * H); y += h;
    });
    const fs = Math.max(20, Math.min(W * .029, H * .095, 46)); c.font = `500 ${fs}px Newsreader,Georgia,serif`; c.textBaseline = 'middle';
    L.forEach(([n, , ink], i) => { c.fillStyle = ink; c.fillText(n, X + fs * 1.1, mid[i] + wave(X + 60, i + .5, t) * .7); });
    c.restore(); c.textBaseline = 'alphabetic';
    const gr = c.createLinearGradient(X - 46, 0, X, 0); gr.addColorStop(0, 'rgba(22,32,31,0)'); gr.addColorStop(1, 'rgba(22,32,31,.22)'); c.fillStyle = gr; c.fillRect(X - 46, 0, 46, H);
    c.fillStyle = '#B23A2E'; c.fillRect(X - 1.5, 0, 3, H);
    if (on && !still) requestAnimationFrame(draw);
  }
  function size() {
    W = box.clientWidth; H = box.clientHeight; D = Math.min(devicePixelRatio || 1, 3); cv.width = W * D; cv.height = H * D; makeTable(); if (still) draw(0);
  }
  const at = e => { aim = Math.max(.06, Math.min(.86, (e.clientX - box.getBoundingClientRect().left) / W)); if (still) draw(0); };
  box.addEventListener('pointermove', at); box.addEventListener('pointerdown', at); box.addEventListener('pointerleave', () => aim = null); box.addEventListener('pointercancel', () => aim = null);
  addEventListener('resize', size);
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was && !still) requestAnimationFrame(draw); }).observe(box);
  (document.fonts ? document.fonts.load('500 20px Newsreader').then(() => document.fonts.load('500 13px "Hanken Grotesk"')) : Promise.resolve()).finally(() => { size(); requestAnimationFrame(draw); });
})();
