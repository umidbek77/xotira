/* Boshlang'ich forma: fayllar, uslub, vaqt, tema */
(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  let photos = [], musicURL = null, preset = Presets[0];

  /* ---- Yorug' / qorong'i rejim ---- */
  const sw = $('#themeSw');
  sw.checked = root.dataset.theme === 'dark';
  sw.onchange = () => {
    root.dataset.theme = sw.checked ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* private rejim */ }
  };

  /* ---- Uslublar (dropdown) ---- */
  const sel = $('#preset');
  sel.innerHTML = Presets.map(p => `<option value="${p.id}">${p.icon}  ${p.name}</option>`).join('');
  const rT = $('#rT'), rH = $('#rH');
  const fmt = () => { $('#oT').textContent = (+rT.value) + ' s'; $('#oH').textContent = (+rH.value) + ' s'; };
  rT.oninput = rH.oninput = fmt;

  function pick(id) {
    preset = Presets.find(p => p.id === id);
    sel.value = id;
    $('#presetDesc').textContent = preset.desc;
    rT.value = preset.t; rH.value = preset.h; fmt();
    Particles.setKind(preset.p);
  }
  sel.onchange = () => pick(sel.value);
  pick(preset.id);

  /* ---- Fayllar ---- */
  const status = (t, err) => { const s = $('#status'); s.textContent = t; s.className = err ? 'err' : ''; };
  const progress = p => { const b = $('#bar'); b.style.opacity = p == null ? 0 : 1; b.firstElementChild.style.width = (p || 0) + '%'; };

  async function onImages(files) {
    if (!files || !files.length) return;
    $('#go').disabled = true; $('#dzImg').classList.remove('ok');
    try {
      photos = await Loader.load(files, (i, n) => { progress(i / n * 100); status(`Zipdan ochilmoqda… ${i} / ${n}`); });
      status(photos.length + " ta rasm tayyor" + (photos.length >= Loader.MAX ? " (eng ko'pi 100 ta)" : ''));
      $('#dzImg').classList.add('ok');
      $('#dzImg b').textContent = photos.length + ' ta rasm yuklandi';
      $('#thumbs').innerHTML = photos.slice(0, 8).map(u => `<img src="${u}" alt="">`).join('');
      $('#go').disabled = false;
    } catch (err) {
      console.error(err); photos = []; status(err.message || "Faylni o'qib bo'lmadi", true);
    }
    setTimeout(() => progress(null), 600);
  }
  function onAudio(f) {
    if (!f) return;
    if (musicURL) URL.revokeObjectURL(musicURL);
    musicURL = URL.createObjectURL(f);
    $('#dzAud').classList.add('ok');
    $('#dzAud b').textContent = '♪ ' + f.name.replace(/\.[^.]+$/, '');
  }
  function wire(zone, input, fn) {
    input.addEventListener('change', () => fn(input.files));
    ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove('over'); }));
    zone.addEventListener('drop', e => fn(e.dataTransfer.files));
  }
  wire($('#dzImg'), $('#fImg'), onImages);
  wire($('#dzAud'), $('#fAud'), fl => onAudio(fl[0]));

  /* ---- Boshlash ---- */
  $('#go').onclick = () => {
    if (!photos.length) return;
    Player.start({
      photos, music: musicURL, fx: preset.fx, kind: preset.p,
      t: +rT.value, h: +rH.value,
      shuffle: $('#shuf').checked, fs: $('#fsStart').checked,
      names: $('#inNames').value.trim(), title: $('#inTitle').value.trim()
    });
  };
})();
