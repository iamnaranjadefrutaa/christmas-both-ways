/* ───────── Flow controller ─────────
   Intro → Package (knock) → Unboxing → Player → Letter, on one page with no reloads.
   Each scene lives in its own file; this only sequences them and fills in copy from config.js. */
window.App = (() => {
  const { tween, wait, ease, reduced } = window.XU;
  const C = window.CONFIG, T = C.timing;
  const $ = s => document.querySelector(s);
  const livePod = document.getElementById('pod');   // cached before the unboxing clones it

  function fillCopy() {
    document.title = C.copy.pageTitle;
    $('#playerTitle').textContent = C.copy.playerTitle;
    $('#playerSubtitle').textContent = C.copy.playerSubtitle;
    $('#wheelGuide').textContent = C.copy.wheelGuide;
    const sub = $('#wheelGuideSub');
    if (C.copy.wheelGuideSub) sub.textContent = C.copy.wheelGuideSub; else sub.remove();
    $('#letterCue').textContent = C.copy.letterCue;
    window.Letter.build();
  }

  function beforeUnbox() { /* hook: nothing needed yet */ }

  // Called once, after the package has completely left the screen.
  // Order: package gone → iPod appears (screen already on) → copy, hint, letter fade in.
  let handedOff = false;
  function handOff() {
    if (handedOff) return;
    handedOff = true;
    const ui = [$('#app header'), $('#hint'), $('#letter'), $('#footer')];
    ui.forEach(e => e && (e.style.opacity = 0));
    const pod = livePod;
    pod.style.opacity = 0;                       // hidden before the page becomes visible: no flash
    const rm = reduced();
    if (!rm) { pod.style.translate = '0 14px'; pod.style.scale = '.97'; }

    window.Package.teardown();                   // remove the 3D scene entirely
    document.documentElement.classList.remove('lock');
    document.body.classList.remove('is-unboxing');
    document.body.classList.add('is-player');
    scrollTo(0, 0);

    (async () => {
      await tween(T.podIn, k => {
        pod.style.opacity = k;
        if (!rm) { pod.style.translate = `0 ${(1 - k) * 14}px`; pod.style.scale = String(.97 + .03 * k); }
      }, ease.soft);
      pod.style.opacity = ''; pod.style.translate = ''; pod.style.scale = '';
      await tween(T.uiIn, k => ui.forEach(e => e && (e.style.opacity = k)), ease.out);
      ui.forEach(e => e && (e.style.opacity = ''));
      window.Letter.observe();
    })();
    watchMusic();
  }

  // Once music has been playing for a little while, the wheel hint gives way to a quiet pointer to the letter.
  function watchMusic() {
    const audio = window.PLAYER && window.PLAYER.audio; if (!audio) return;
    let heard = 0, last = null, shown = false;
    const hint = $('#hint');
    audio.addEventListener('timeupdate', () => {
      if (shown || audio.paused) { last = null; return; }
      const now = performance.now();
      if (last != null) heard += Math.min(1000, now - last);
      last = now;
      if (heard >= T.letterCueDelay) { shown = true; hint.classList.add('show-cue'); }
    });
    audio.addEventListener('pause', () => last = null);
    // reading the letter makes the cue redundant
    addEventListener('scroll', () => { if (scrollY > innerHeight * .4) hint.classList.add('cue-read'); }, { passive: true });
  }

  async function start() {
    try { console.info('Christmas gift build', C.build); } catch (e) {}
    fillCopy();
    // warm up what the next scenes need while the intro plays
    window.XU.loadImage(C.assets.lidTop);
    await window.Intro.play();
    document.body.classList.remove('is-intro');
    await window.Package.show();
  }

  // dev shortcut: #player skips straight to the player (for testing copy and layout)
  function devSkip() {
    document.body.classList.remove('is-intro');
    document.documentElement.classList.remove('lock');
    document.body.classList.add('is-player');
    fillCopy(); window.Letter.observe(); watchMusic();
  }

  const go = () => (/(^|[#&])player\b/.test(location.hash) ? devSkip() : start());
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();

  return { livePod, beforeUnbox, handOff };
})();
