// 流れ：始まりの画面 → タップ → 袋を破る → 光るカード（タップで次のカード）
// Flow: start screen → tap → tear the pack → shiny cards (tap for the next one)
(() => {
  const C = window.CARD, $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
  const lang = q.get('lang') || (/^ja/.test(navigator.language) ? 'ja' : 'en'), t = (o) => (o && (o[lang] || o.en || o.ja)) || '';
  document.documentElement.lang = lang;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const out = (k) => 1 - (1 - k) ** 3, inout = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2), back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
  const box = $('phone'), tap = $('tap'), hint = $('hint'), card = $('card'), inner = $('cardIn'), packEl = $('pack'), msg = $('msg'), sky = $('sky');
  let yearEl = $('year');
  // WebGL の絵が、ちゃんと画面に写るか。写らない機種では、ふつうの絵と文字に切り替える / fall back to plain pictures and text where WebGL does not show up
  const glOK = (() => { try { const c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = c.height = d.width = d.height = 4; const g = c.getContext('webgl'), x = d.getContext('2d'); g.clearColor(1, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); x.drawImage(c, 0, 0); return x.getImageData(1, 1, 1, 1).data[0] > 200; } catch { return false; } })();
  if (!glOK) for (const k of ['FOIL', 'KIRA', 'NUM3D', 'HNY3D', 'SHINE']) window[k] = () => null;
  const flat = (el, text) => { const p = document.createElement('p'); p.id = el.id; p.className = el.className + ' flat'; p.textContent = text; p.setAttribute('aria-hidden', 'true'); el.replaceWith(p); return p; };
  const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });

  // ---- 動き：ms かけて 0→1 を fn に渡す / run fn with 0→1 over ms
  const jobs = new Set(), move = (ms, fn, wait = 0) => new Promise((done) => { jobs.add({ ms: RM ? 1 : ms, fn, done, at: performance.now() + (RM ? 0 : wait) }); });
  const sleep = (ms) => move(ms, () => {});
  let mode = 'start', n = 0, busy = false, aim = null, lx = 0, ly = 0, flip = 0;

  sky.src = C.start; const pics = C.cards.map((c) => load(c.img));
  const stars = window.KIRA($('stars')), year = window.NUM3D(yearEl, C.from, C.to), shine = window.SHINE($('shine')); let words = null, pack = null;
  if (!year) yearEl = flat(yearEl, C.from);
  if (!shine) { $('shine').hidden = true; $('plain').hidden = false; }
  const say = (s) => { $('live').textContent = s; }, label = (s) => tap.setAttribute('aria-label', s), HINT = { start: 'TAP TO OPEN', pack: 'SWIPE TO TEAR', card: 'NEXT' };
  hint.textContent = HINT.start; label(lang === 'ja' ? 'タップして、カードをひらく' : 'Tap to open the card'); msg.textContent = t(C.message);

  async function put(i) { n = i % C.cards.length; const c = C.cards[n], im = await pics[n]; if (shine) shine.show(im); else $('plain').src = c.img; $('name').textContent = c.name; hint.textContent = `NEXT ${n + 1}/${C.cards.length}`; say(`${c.name}. ${t(c.alt)}`); }

  async function toPack() {
    mode = 'wait'; if (year) year.next(); else yearEl.textContent = C.to;
    packEl.width = Math.round(packEl.parentNode.clientWidth * 2); packEl.height = Math.round(packEl.width * 580 / 380); const im = await load(C.start); pack = window.PACK(packEl, im); packEl.hidden = false; packEl.style.opacity = 0;
    await sleep(1500); move(500, (k) => { hint.style.opacity = 1 - k; });
    move(700, (k) => { yearEl.style.transform = `translateY(${-inout(k) * 60}cqh)`; });
    move(900, (k) => { $('veil').style.opacity = inout(k); }, 150);
    await move(1000, (k) => { packEl.style.opacity = 1; packEl.style.transform = `translateY(${(1 - out(k)) * 90}cqh) rotate(${(1 - out(k)) * 8}deg)`; }, 250);
    hint.textContent = HINT.pack; hint.classList.add('dark'); label(lang === 'ja' ? '袋を破る' : 'Tear the pack'); move(300, (k) => { hint.style.opacity = k; }); mode = 'pack';
  }

  let torn = 0;
  async function tear(from) {
    if (mode !== 'pack') return; mode = 'wait'; await put(0);
    await move(Math.max(120, 620 * (1 - from)), (k) => { torn = from + (1 - from) * out(k); pack.pull(torn); });
    move(300, (k) => { hint.style.opacity = 1 - k; }); card.hidden = false; card.style.zIndex = 0;
    // カードは、はじめは袋の後ろ。せり上がったら、手前に出す
    packEl.style.zIndex = 1; let front = false;
    move(900, (k) => pack.tear(k), 60);
    await move(1300, (k) => {
      const up = clamp(k / .55), dn = clamp((k - .55) / .45); if (dn > 0 && !front) { front = true; card.style.zIndex = 2; }
      card.style.transform = `translateY(${(-out(up) * 31 + back(dn) * 31 * (dn > 0)).toFixed(2)}cqh) scale(${(.86 + .14 * out(dn)).toFixed(3)})`;
      packEl.style.transform = `translateY(${inout(clamp((k - .4) / .6)) * 110}cqh)`;
    }, 120);
    card.style.transform = ''; packEl.hidden = true; pack.stop(); if (year) year.stop(); yearEl.hidden = true;
    words = window.HNY3D($('words')); if (words) words.go(); else flat($('words'), 'HAPPY\nNEW YEAR');
    label(lang === 'ja' ? '次のカード' : 'Next card'); move(600, (k) => { msg.style.opacity = hint.style.opacity = k; }, 500); mode = 'card'; if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) $('tilt').hidden = false;
  }

  async function next() { if (busy || C.cards.length < 2) return; busy = true; await move(260, (k) => { flip = 90 * k * k; }); await put(n + 1); flip = -90; await move(420, (k) => { flip = -90 * (1 - back(k)); }); flip = 0; busy = false; }

  // ---- さわる / touch
  let down = null, moved = 0;
  const spot = (e) => { const r = packEl.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 380 - 40, y: (e.clientY - r.top) / r.height * 580 - 70 }; };
  tap.addEventListener('pointerdown', (e) => { moved = 0; down = { x: e.clientX, y: e.clientY, p: mode === 'pack' ? spot(e) : null, from: torn }; try { tap.setPointerCapture(e.pointerId); } catch { /* なくても動く */ } });
  tap.addEventListener('pointermove', (e) => {
    const r = box.getBoundingClientRect(); aim = [clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp(1 - (e.clientY - r.top) / r.height * 2, -1, 1)];
    if (down) moved = Math.max(moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
    if (down && down.p && mode === 'pack') { const s = spot(e); torn = Math.max(torn, clamp(down.from + (s.x - down.p.x) / 270)); pack.pull(torn); pack.lit(...aim); if (torn > .82) { down = null; tear(torn); } }
  });
  tap.addEventListener('pointerleave', () => { aim = null; }); addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') aim = null; down = down && { ...down, up: true }; });
  tap.addEventListener('click', () => {
    if (mode === 'start') toPack(); else if (mode === 'pack') { if (torn < .06) tear(torn); } else if (mode === 'card' && moved < 12) next();
  });

  // ---- スマホのかたむき。iPhone は許可がいるので、カードが出てから「TILT」を押してもらう / phone tilt (iPhone asks for permission)
  const D = window.DeviceOrientationEvent, tilt = $('tilt'), listen = () => addEventListener('deviceorientation', (e) => { if (e.gamma !== null) aim = [clamp(e.gamma / 28, -1, 1), clamp((e.beta - 45) / 28, -1, 1)]; });
  if (D && !D.requestPermission) listen();
  tilt.setAttribute('aria-label', lang === 'ja' ? 'スマホをかたむけて光らせる' : 'Tilt your phone to make it shine');
  tilt.addEventListener('click', () => { tilt.hidden = true; D.requestPermission().then((v) => { if (v === 'granted') listen(); }).catch(() => {}); });

  // ---- 毎コマ / every frame
  function frame(now) {
    for (const j of [...jobs]) { const k = clamp((now - j.at) / j.ms); if (now < j.at) continue; j.fn(k); if (k >= 1) { jobs.delete(j); j.done(); } }
    const idle = RM ? [.2, .2] : [Math.sin(now / 1500) * .55, Math.cos(now / 1900) * .45], to = aim || idle; lx += (to[0] - lx) * .1; ly += (to[1] - ly) * .1;
    if (!card.hidden) { inner.style.transform = `rotateX(${(ly * 11).toFixed(2)}deg) rotateY(${(lx * 14 + flip).toFixed(2)}deg)`; if (shine) shine.tilt(lx, ly); }
    if (mode === 'start' && !RM) hint.style.opacity = .78 + .22 * Math.cos(now / 420);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
