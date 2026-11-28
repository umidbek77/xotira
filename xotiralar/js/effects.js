/* Almashish effektlari va kecha uslublari (presetlar).
   Har bir effekt: out (eski rasm), in (yangi rasm), veil (oq parda kuchi 0..1). */
(() => {
  const CLEAR = { filter: 'none', transform: 'none' };

  // Oq parda orqali: eski rasm avval so'nadi, keyin yangisi paydo bo'ladi
  const veilSeq = (hide, show, veil) => ({
    veil,
    out: [{ opacity: 1, ...CLEAR }, { opacity: 0, ...hide, offset: .55 }, { opacity: 0, ...hide }],
    in:  [{ opacity: 0, ...show }, { opacity: 0, ...show, offset: .45 }, { opacity: 1, ...CLEAR }]
  });

  // Ustma-ust: yangi rasm tepadan paydo bo'ladi, eskisi oxirida ketadi
  const cross = (outTo, inFrom, veil) => ({
    veil,
    out: [{ opacity: 1, ...CLEAR }, { opacity: .95, offset: .65 }, { opacity: 0, ...outTo }],
    in:  [{ opacity: 0, ...inFrom }, { opacity: 1, offset: .6 }, { opacity: 1, ...CLEAR }]
  });

  const E = {
    dissolve: veilSeq({ filter: 'blur(10px)' }, { filter: 'blur(10px)' }, .8),
    bloom:    veilSeq({ filter: 'brightness(2.2)', transform: 'scale(1.08)' },
                      { filter: 'brightness(2.2)', transform: 'scale(.93)' }, 1),
    zoom:     cross({ filter: 'blur(16px)', transform: 'scale(1.35)' },
                    { filter: 'blur(16px)', transform: 'scale(.72)' }, .3),
    polaroid: cross({ transform: 'translateY(-8%) rotate(6deg) scale(.9)' },
                    { transform: 'translateY(10%) rotate(-6deg) scale(.88)' }, .3),
    drift:    cross({ transform: 'translateX(-8%)', filter: 'blur(4px)' },
                    { transform: 'translateX(8%)', filter: 'blur(4px)' }, .45),
    iris: {
      cls: 'iris', veil: .15, ease: 'cubic-bezier(.5,0,.2,1)',
      out: [{ filter: 'brightness(1)', transform: 'scale(1)' }, { filter: 'brightness(.75)', transform: 'scale(1.05)' }],
      in:  [{ '--r': '0%' }, { '--r': '140%' }]
    }
  };

  const names = Object.keys(E);
  E.names = names;
  // Aralash rejim: oldingisidan boshqa effektni tanlaydi
  E.pick = prev => { let n; do { n = names[Math.floor(Math.random() * names.length)]; } while (n === prev && names.length > 1); return n; };
  window.Effects = E;

  // t = almashish (s), h = rasm ko'rinish vaqti (s), p = zarracha turi
  window.Presets = [
    { id: 'memories', icon: '✦', name: 'Xotiralar',          desc: 'Yumshoq oq tuman ichida',        fx: 'dissolve', p: 'sparkle',  t: 3,   h: 5 },
    { id: 'wedding',  icon: '♡', name: "To'y kechasi",        desc: "Nurli, mayin yorug'lik to'lqini", fx: 'bloom',    p: 'hearts',   t: 4,   h: 6 },
    { id: 'birthday', icon: '✺', name: "Tug'ilgan kun",       desc: 'Quvnoq polaroid va konfetti',    fx: 'polaroid', p: 'confetti', t: 2,   h: 4 },
    { id: 'party',    icon: '❖', name: 'Bazm',               desc: "Jo'shqin yaqinlashuv",           fx: 'zoom',     p: 'bubbles',  t: 2,   h: 4 },
    { id: 'team',     icon: '◎', name: 'Jamoa ziyofati',      desc: 'Silliq doira ochilishi',         fx: 'iris',     p: 'sparkle',  t: 3,   h: 5 },
    { id: 'friends',  icon: '❀', name: "Bolalik va do'stlar", desc: 'Mayin siljish, iliq xotira',     fx: 'drift',    p: 'petals',   t: 3,   h: 5 },
    { id: 'mix',      icon: '∞', name: 'Aralash',            desc: 'Hammasidan navbatma-navbat',     fx: 'mix',      p: 'sparkle',  t: 3,   h: 5 }
  ];
})();
