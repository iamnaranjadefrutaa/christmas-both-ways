/* Small shared helpers: tweening, easing, timing. No dependencies. */
window.XU = (() => {
  const T = window.CONFIG.timing;
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const dur = ms => ms / (T.speed || 1);
  const ease = {
    linear: t => t,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    // Apple-like: quick start, very long soft landing
    soft: t => 1 - Math.pow(1 - t, 4),
    sine: t => -(Math.cos(Math.PI * t) - 1) / 2
  };
  /** tween(ms, fn(k, rawT), easing) → Promise. fn receives eased 0→1. */
  function tween(ms, fn, e = ease.inOut) {
    ms = dur(ms);
    return new Promise(res => {
      if (ms <= 0) { fn(1, 1); return res(); }
      const t0 = performance.now();
      (function step(now) {
        const t = Math.min(1, (now - t0) / ms);
        fn(e(t), t);
        t < 1 ? requestAnimationFrame(step) : res();
      })(t0);
    });
  }
  const wait = ms => new Promise(r => setTimeout(r, dur(ms)));
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const loadImage = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(i); i.src = src; });
  return { tween, wait, lerp, clamp, ease, reduced, dur, loadImage };
})();
