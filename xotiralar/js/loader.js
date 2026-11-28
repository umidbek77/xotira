/* Zip (yoki rasm fayllari) dan rasmlarni o'qish. Zip ichida papka ichida papka bo'lsa ham ishlaydi. */
window.Loader = (() => {
  const MAX = 100;
  const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', bmp: 'image/bmp' };
  const IMG = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;
  const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  let urls = [];

  async function readZip(file, out, onProgress) {
    if (typeof JSZip === 'undefined') throw new Error("JSZip yuklanmadi. js/vendor/jszip.min.js borligini tekshiring.");
    const zip = await JSZip.loadAsync(file);
    const all = Object.values(zip.files).filter(e => !e.dir);
    const entries = all.filter(e => {
      const base = e.name.split('/').pop();
      return IMG.test(base) && !base.startsWith('.') && !e.name.includes('__MACOSX');
    }).sort((a, b) => natural(a.name, b.name));
    if (!entries.length) {
      const sample = all.slice(0, 4).map(e => e.name).join(', ') || "bo'sh";
      throw new Error("Zip ichida rasm topilmadi. Ichida: " + sample);
    }
    const total = Math.min(entries.length, MAX - out.length);
    for (let i = 0; i < total; i++) {
      const e = entries[i], ext = e.name.split('.').pop().toLowerCase();
      const blob = await e.async('blob');
      out.push(URL.createObjectURL(new Blob([blob], { type: MIME[ext] || 'image/jpeg' })));
      onProgress(i + 1, total);
    }
  }

  // files: FileList. Qaytaradi: rasm URL lari massivi (eng ko'pi 100 ta)
  async function load(files, onProgress = () => {}) {
    revoke();
    const out = [];
    for (const f of [...files]) {
      if (out.length >= MAX) break;
      if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) await readZip(f, out, onProgress);
      else if (f.type.startsWith('image/')) { out.push(URL.createObjectURL(f)); onProgress(out.length, out.length); }
    }
    if (!out.length) throw new Error("Rasm topilmadi. Zip yoki rasm fayllarini tanlang.");
    urls = out;
    return out;
  }
  function revoke() { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; }

  return { load, revoke, MAX };
})();
