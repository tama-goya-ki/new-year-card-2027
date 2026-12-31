// 袋。上の端をなぞった分だけ、帯がめくれて破れる / The pack: the strip peels off as far as you swipe
//   PACK(canvas, 絵の img) → { pull(0〜1)：どこまで破れたか, tear(0〜1)：破れたあと（帯が飛んで、袋が下がる）, stop() }
window.PACK = (cv, img) => {
  const W = 300, H = 440, LINE = 62, STEP = 5, g = cv.getContext('2d');
  // 袋の銀紙は foil.js が描く。WebGL が使えないときは、絵をそのまま使う
  const paper = document.createElement('canvas'); paper.width = W * 2.4; paper.height = H * 2.4;
  const foil = window.FOIL && window.FOIL(paper, img); let pull = 0, gone = 0;
  // 破れ目のぎざぎざ
  const edge = (x) => LINE + 2.2 * Math.sin(x * .19) + 1.6 * Math.sin(x * .53 + 1) + 1.1 * Math.sin(x * 1.7 + 2);
  const cut = (from, to, up) => { g.beginPath(); g.moveTo(from, up ? -4 : H + 4); for (let x = from; x <= to; x += 2) g.lineTo(x, edge(x) + (up ? .6 : 0)); g.lineTo(to, edge(to)); g.lineTo(to, up ? -4 : H + 4); g.closePath(); g.clip(); };
  const put = () => { if (foil) g.drawImage(paper, 0, 0, W, H); else { g.drawImage(img, 0, 0, W, H); if (!pull) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(6, LINE); g.lineTo(W - 6, LINE); g.stroke(); } } };
  function draw() {
    const D = cv.width / (W + 80); g.setTransform(D, 0, 0, D, 40 * D, 70 * D); g.clearRect(-40, -70, W + 80, H + 200);
    // 下の袋
    g.save(); g.translate(0, gone * gone * 60); cut(0, W, false); put(); g.restore();
    const tip = pull * W;
    // 破れ目からもれる光
    if (pull > 0 && gone < 1) { g.save(); g.globalAlpha = (1 - gone) * Math.min(1, pull * 4); g.globalCompositeOperation = 'lighter'; for (let x = 0; x < tip; x += STEP) { const k = Math.min(1, (tip - x) / 70), y = edge(x), v = g.createLinearGradient(0, y + 6, 0, y - 46 * k - 4); v.addColorStop(0, `hsla(${200 + x * .5} 100% 88% / .85)`); v.addColorStop(1, `hsla(${200 + x * .5} 100% 80% / 0)`); g.fillStyle = v; g.fillRect(x, y - 46 * k - 4, STEP + .4, 46 * k + 10); } g.restore(); }
    // 上の帯：まだ破れていない所はそのまま、破れた所は、はしへ行くほどめくれる。細い短冊に分けて、少しずつ持ち上げる
    if (gone < 1) {
      g.save(); g.globalAlpha = 1 - gone ** 3; g.translate(W * gone * .7, -190 * gone + 120 * gone * gone); g.rotate(gone * .9);
      if (tip < W) { g.save(); cut(Math.max(0, tip - .5), W, true); put(); g.restore(); }
      for (let x = Math.floor((tip - .01) / STEP) * STEP; x >= 0 && tip > 0; x -= STEP) {
        const far = Math.max(0, tip - x), lift = 34 * (1 - Math.exp(-far / 90)) + far * .05, lean = -.28 * Math.min(1, far / 120);
        g.save(); g.translate(x, -lift); g.transform(1, lean, 0, 1 - .22 * Math.min(1, far / 100), 0, 0); g.translate(-x, 0); cut(x, Math.min(tip, x + STEP + .7), true); put(); g.fillStyle = `rgba(255,255,255,${.3 * Math.min(1, far / 80)})`; g.fillRect(x, -4, STEP + .7, LINE + 12); g.restore();
      }
      g.restore();
    }
  }
  if (foil) foil.on(draw); else if (img.complete) draw(); else img.addEventListener('load', draw, { once: true });
  return { W, H, LINE, lit: (x, y) => foil && foil.lit(x, y), pull(v) { pull = v; if (!foil) draw(); }, tear(v) { gone = v; if (!foil) draw(); }, stop() { if (foil) foil.stop(); } };
};
