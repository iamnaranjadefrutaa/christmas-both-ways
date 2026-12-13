/* ───────── Scene 01 · Christmas Intro ─────────
   "Merry Christmas." with a small Santa hat resting on the final lowercase s.
   0.0–0.5s in · 0.5–2.5s hold · 2.5–3.0s out (values in config.js → timing). */
window.Intro = (() => {
  const { tween, wait, ease, reduced, lerp } = window.XU;
  const T = window.CONFIG.timing;

  // Hand-drawn SVG hat: red felt cone flopping to the right, fur brim and pompom (soft edges via displacement).
  const HAT = `
<svg class="hat" viewBox="0 0 100 92" aria-hidden="true">
  <defs>
    <linearGradient id="hatRed" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e0393a"/><stop offset=".55" stop-color="#c41f24"/><stop offset="1" stop-color="#8f1217"/>
    </linearGradient>
    <linearGradient id="hatShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/>
    </linearGradient>
    <radialGradient id="fur" cx=".42" cy=".32" r=".75">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1f0ee"/><stop offset="1" stop-color="#d9d7d3"/>
    </radialGradient>
    <filter id="fluff" x="-20%" y="-30%" width="140%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3"/>
      <feDisplacementMap in="SourceGraphic" scale="3.2"/>
    </filter>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>
  </defs>
  <!-- contact shadow on the letter -->
  <ellipse cx="49" cy="84" rx="30" ry="4.2" fill="#000" opacity=".14" filter="url(#soft)"/>
  <!-- cone -->
  <path d="M19 70 C22 46 34 24 54 15 C66 9.5 79 11 87 21 C90 25 91.5 30 91 35
           C86 31 81 28.5 75 29.5 C70 30.5 67.5 36 69 44 C71 53 76 62 81 70 Z" fill="url(#hatRed)"/>
  <path d="M19 70 C22 46 34 24 54 15 C66 9.5 79 11 87 21 C90 25 91.5 30 91 35
           C86 31 81 28.5 75 29.5 C70 30.5 67.5 36 69 44 C71 53 76 62 81 70 Z" fill="url(#hatShade)"/>
  <!-- felt fold highlight -->
  <path d="M33 60 C35 44 44 30 57 22" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="3" stroke-linecap="round"/>
  <!-- fur brim -->
  <g filter="url(#fluff)">
    <path d="M14 72 Q50 61 86 72" fill="none" stroke="url(#fur)" stroke-width="14" stroke-linecap="round"/>
    <circle cx="91" cy="37" r="8.6" fill="url(#fur)"/>
  </g>
  <path d="M16 76.5 Q50 66 84 76.5" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="3" stroke-linecap="round"/>
</svg>`;

  function build() {
    const el = document.getElementById('introTitle');
    const text = window.CONFIG.copy.intro;
    const i = text.lastIndexOf('s');
    if (i < 0) { el.textContent = text; return el; }
    const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    el.innerHTML = esc(text.slice(0, i)) +
      `<span class="hat-s">s<i class="bl"></i><span class="hat-anchor">${HAT}</span></span>` + esc(text.slice(i + 1));
    placeHat(el);
    addEventListener('resize', () => placeHat(el));
    return el;
  }
  // Put the anchor exactly on the font's baseline so the hat sits on the x-height whatever font loaded.
  function placeHat(el) {
    const s = el.querySelector('.hat-s'); if (!s) return;
    s.querySelector('.hat-anchor').style.top = s.querySelector('.bl').offsetTop + 'px';
  }

  async function play() {
    const el = build();
    // wait for the Latin font (max 1.2s) so the type never swaps mid-animation
    try { await Promise.race([document.fonts.load('500 40px "Source Sans 3 Web"'), wait(1200)]); } catch (e) {}
    placeHat(el);
    let skip = false;
    const intro = document.getElementById('intro');
    const onTap = () => { skip = true; };
    intro.addEventListener('pointerdown', onTap, { once: true });
    const rm = reduced();
    const hat = el.querySelector('.hat');
    const hatBase = 'translateX(-50%) rotate(-7deg)';
    // 1) the words
    const words = tween(T.introIn, k => {
      el.style.opacity = k;
      if (!rm) { el.style.transform = `translateY(calc(.04em + ${lerp(10, 0, k)}px))`; el.style.filter = `blur(${lerp(5, 0, k)}px)`; }
    }, ease.out);
    // 2) then the hat settles onto the s, as if just placed there
    const hatDrop = hat ? wait(T.hatDelay).then(() => tween(T.hatIn, k => {
      hat.style.opacity = Math.min(1, k * 1.6);
      hat.style.transform = rm ? hatBase : `${hatBase} translateY(${lerp(-.18, 0, k)}em) rotate(${lerp(-6, 0, k)}deg)`;
    }, ease.soft)) : Promise.resolve();
    await Promise.all([words, hatDrop]);
    el.style.filter = '';
    if (hat) hat.style.transform = hatBase;
    // hold (a tap skips ahead)
    const t0 = performance.now(), hold = T.introHold - Math.max(0, T.hatDelay + T.hatIn - T.introIn);
    while (!skip && performance.now() - t0 < XU.dur(hold)) await wait(50);
    await tween(skip ? T.introOut * .6 : T.introOut, k => {
      el.style.opacity = 1 - k;
      if (!rm) el.style.transform = `translateY(calc(.04em - ${lerp(0, 4, k)}px))`;
    }, ease.inOut);
    intro.removeEventListener('pointerdown', onTap);
  }
  return { play, build };
})();
