/* Tomosha pleyeri: rasmlar to'liq ekranda, effekt bilan almashadi. Pauza barcha animatsiyani to'xtatadi. */
window.Player = (() => {
  const $ = s => document.querySelector(s);
  const slides = $('#slides'), veil = $('#veil'), aud = $('#aud'), intro = $('#intro'), dock = $('#dock'), bPlay = $('#bPlay');
  const live = new Set();           // ishlayotgan animatsiyalar (pauza uchun)
  let run = 0, paused = false, cfg = null, lastFx = '';

  const track = a => { live.add(a); const d = () => live.delete(a); a.finished.then(d, d); return a; };
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Pauzaga mos kutish: pauza paytida vaqt yurmaydi
  const sleep = ms => new Promise(res => {
    const id = run; let left = ms, prev = performance.now();
    const f = t => {
      if (id !== run) return res();
      left -= paused ? 0 : Math.max(0, t - prev); prev = t;
      left <= 0 ? res() : requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });

  function makeSlide(src) {
    const s = document.createElement('div');
    s.className = 'slide';
    s.innerHTML = `<img class="bgb" src="${src}" alt=""><div class="ph"><img src="${src}" alt=""></div>`;
    return s;
  }

  // Sekin yaqinlashish (Ken Burns): rasm "jonli" ko'rinadi
  function kenBurns(s, ms) {
    const im = s.querySelector('.ph img'), dx = (Math.random() - .5) * 1.6, dy = (Math.random() - .5) * 1.6;
    s._kb = track(im.animate([
      { transform: 'scale(1) translate(0,0)' },
      { transform: `scale(${1.04 + Math.random() * .02}) translate(${dx}%,${dy}%)` }
    ], { duration: ms, easing: 'linear', fill: 'forwards' }));
  }

  async function firstIn(s, T) {
    const a = track(s.animate([
      { opacity: 0, filter: 'blur(10px) brightness(1.4)' },
      { opacity: 1, filter: 'blur(0) brightness(1)' }
    ], { duration: T, easing: 'ease-out' }));
    try { await a.finished; } catch (e) { /* bekor qilingan */ }
  }

  async function transition(a, b, T) {
    const name = cfg.fx === 'mix' ? (lastFx = Effects.pick(lastFx)) : cfg.fx;
    const E = Effects[name];
    if (E.cls) b.classList.add(E.cls);
    const opt = { duration: T, easing: E.ease || 'ease-in-out', fill: 'both' };
    const list = [track(a.animate(E.out, opt)), track(b.animate(E.in, opt))];
    const peak = E.veil * (isDark() ? .6 : 1);
    if (peak) list.push(track(veil.animate([{ opacity: 0 }, { opacity: peak, offset: .5 }, { opacity: 0 }], { duration: T, easing: 'ease-in-out' })));
    try { await Promise.all(list.map(x => x.finished)); } catch (e) { return; }
    if (E.cls) b.classList.remove(E.cls);
    list.forEach(x => x.cancel());
    a._kb && a._kb.cancel();
    a.remove();
  }

  async function loop(id) {
    let order = [], prev = null;
    if (cfg.names || cfg.title) {
      $('#iNames').textContent = cfg.names; $('#iTitle').textContent = cfg.title;
      intro.classList.add('show');
      await sleep(5500);
    }
    while (id === run) {
      if (!order.length) { order = cfg.photos.map((_, k) => k); if (cfg.shuffle) shuffle(order); }
      // Avval rasm dekodlanadi (ekranda ko'rinmaydi), keyin slayd qo'shilib, animatsiya shu zahoti boshlanadi
      const src = cfg.photos[order.shift()];
      const pre = new Image(); pre.src = src;
      await pre.decode().catch(() => {});
      if (id !== run) return;
      const s = makeSlide(src);
      slides.append(s);
      const T = cfg.t * 1000, H = cfg.h * 1000;
      kenBurns(s, T * 2 + H);
      intro.classList.remove('show');
      if (prev) await transition(prev, s, T); else await firstIn(s, T);
      if (id !== run) return;
      prev = s;
      await sleep(H);
    }
  }

  function setPaused(p) {
    paused = p;
    live.forEach(a => p ? a.pause() : a.play());
    if (aud.src && cfg && cfg.music) p ? aud.pause() : aud.play().catch(() => {});
    bPlay.textContent = p ? '▶' : '❚❚';
    bPlay.setAttribute('aria-label', p ? 'Davom etish' : 'Pauza');
  }

  function fadeInMusic() {
    if (!cfg.music) return;
    aud.src = cfg.music; aud.volume = 0; aud.play().catch(() => {});
    let v = 0; const iv = setInterval(() => { v = Math.min(v + .04, .85); aud.volume = v; if (v >= .85) clearInterval(iv); }, 150);
  }

  function start(c) {
    cfg = c; run++; paused = false; lastFx = '';
    slides.innerHTML = ''; live.clear();
    bPlay.textContent = '❚❚';
    $('#setup').hidden = true; $('#stage').hidden = false;
    document.body.classList.add('playing');
    Particles.setKind(c.kind);
    if (c.fs && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    fadeInMusic(); hintDock(); loop(run);
  }

  function stop() {
    run++; live.forEach(a => a.cancel()); live.clear();
    slides.innerHTML = ''; intro.classList.remove('show'); aud.pause();
    document.body.classList.remove('playing', 'idle');
    $('#stage').hidden = true; $('#setup').hidden = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  const toggleFull = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();

  /* ---- Boshqaruv paneli: hover bilan chiqadi, bosilgach 3 soniyadan keyin yo'qoladi ---- */
  let hideT, suppressed = false;
  const showDock = () => { clearTimeout(hideT); dock.classList.add('vis'); };
  const hideDock = () => dock.classList.remove('vis');
  function hintDock() { showDock(); hideT = setTimeout(hideDock, 3000); }
  dock.addEventListener('mouseenter', () => { if (!suppressed) showDock(); });
  dock.addEventListener('mouseleave', () => { suppressed = false; clearTimeout(hideT); hideDock(); });
  dock.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') hintDock(); });
  dock.addEventListener('click', e => {
    if (!e.target.closest('button')) return;
    clearTimeout(hideT);
    hideT = setTimeout(() => { hideDock(); suppressed = true; }, 3000);
  });
  bPlay.onclick = () => setPaused(!paused);
  $('#bFull').onclick = toggleFull;
  $('#bClose').onclick = stop;

  addEventListener('keydown', e => {
    if (!document.body.classList.contains('playing')) return;
    if (e.code === 'Space') { e.preventDefault(); setPaused(!paused); }
    else if (e.key.toLowerCase() === 'f') toggleFull();
    else if (e.key === 'Escape' && !document.fullscreenElement) stop();
  });

  // Harakatsiz sichqoncha 3 soniyadan keyin yashirinadi
  let idleT;
  addEventListener('mousemove', () => {
    if (!document.body.classList.contains('playing')) return;
    document.body.classList.remove('idle'); clearTimeout(idleT);
    idleT = setTimeout(() => document.body.classList.add('idle'), 3000);
  });

  return { start, stop };
})();
