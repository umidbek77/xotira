/* Bezak zarrachalar: sparkle, hearts, confetti, bubbles, petals */
window.Particles = (() => {
  const cv = document.getElementById('fx'), c = cv.getContext('2d');
  let list = [], kind = 'sparkle', last = 0;
  const PAL = {
    sparkle:  ['#ffffff', '#cfe4f6', '#9ec3df'],
    hearts:   ['#ffffff', '#f4dfe6', '#cfe4f6'],
    confetti: ['#ffffff', '#a9cbe6', '#f2d9df', '#f6e8b8', '#c7d7e4'],
    bubbles:  ['#ffffff', '#bcd8ee'],
    petals:   ['#ffffff', '#e6f0f8', '#f6e3e8']
  };
  const falls = () => kind === 'confetti' || kind === 'petals';
  const count = () => Math.round(Math.min(70, innerWidth / 22));

  function resize() {
    const k = devicePixelRatio || 1;
    cv.width = innerWidth * k; cv.height = innerHeight * k;
    c.setTransform(k, 0, 0, k, 0, 0);
  }
  function make(init) {
    const col = PAL[kind], big = kind === 'sparkle' ? 2.5 : 5;
    return {
      x: Math.random() * innerWidth,
      y: init ? Math.random() * innerHeight : (falls() ? -20 : innerHeight + 20),
      s: 3 + Math.random() * big, v: 14 + Math.random() * 30,
      ph: Math.random() * 6.28, col: col[Math.floor(Math.random() * col.length)]
    };
  }
  function setKind(k) {
    if (k === kind && list.length) return;
    kind = k; list = Array.from({ length: count() }, () => make(true));
  }

  function draw(p, t) {
    c.save(); c.translate(p.x, p.y);
    const a = .45 + .4 * Math.sin(t / 900 + p.ph);
    c.fillStyle = p.col; c.strokeStyle = p.col;
    if (kind === 'sparkle') {
      const s = p.s * 2.4; c.rotate(t / 4000 + p.ph); c.globalAlpha = a + .15;
      c.shadowColor = 'rgba(110,160,205,.9)'; c.shadowBlur = 10; c.beginPath();
      c.moveTo(0, -s); c.quadraticCurveTo(0, 0, s, 0); c.quadraticCurveTo(0, 0, 0, s);
      c.quadraticCurveTo(0, 0, -s, 0); c.quadraticCurveTo(0, 0, 0, -s); c.fill();
    } else if (kind === 'hearts') {
      const s = p.s * 2; c.rotate(Math.sin(t / 1200 + p.ph) * .4); c.globalAlpha = .75;
      c.shadowColor = 'rgba(110,160,205,.6)'; c.shadowBlur = 8; c.beginPath();
      c.moveTo(0, s * .35); c.bezierCurveTo(-s * 1.1, -s * .35, -s * .5, -s, 0, -s * .4);
      c.bezierCurveTo(s * .5, -s, s * 1.1, -s * .35, 0, s * .35); c.fill();
    } else if (kind === 'confetti') {
      c.rotate(t / 700 + p.ph); c.scale(1, Math.cos(t / 400 + p.ph)); c.globalAlpha = .9;
      c.fillRect(-p.s, -p.s / 2, p.s * 2, p.s);
    } else if (kind === 'bubbles') {
      const r = p.s * 2; c.globalAlpha = .55; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.stroke();
      c.globalAlpha = .8; c.beginPath(); c.arc(-r * .35, -r * .35, r * .18, 0, 6.283); c.fill();
    } else { // petals
      c.rotate(t / 1500 + p.ph); c.globalAlpha = .8; c.shadowColor = 'rgba(110,160,205,.4)'; c.shadowBlur = 6;
      c.beginPath(); c.ellipse(0, 0, p.s * 1.6, p.s * .8, 0, 0, 6.283); c.fill();
    }
    c.restore();
  }

  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 1000, .05); last = t;
    c.clearRect(0, 0, innerWidth, innerHeight);
    const dir = falls() ? 1 : -1;
    for (const p of list) {
      p.y += dir * p.v * dt; p.x += Math.sin(t / 1800 + p.ph) * .35;
      if (p.y < -30 || p.y > innerHeight + 30) Object.assign(p, make(false));
      draw(p, t);
    }
  }

  addEventListener('resize', resize);
  resize(); setKind('sparkle'); requestAnimationFrame(frame);
  return { setKind };
})();
