/* ───────── Scene 02–04 · Package · Knock · 3D Unboxing ─────────
   CSS 3D box built from independent parts:
     #lid   (top print + 4 walls)        #base (4 outer walls, rim, inner walls, tray)
     #ipod  (clone of the live player + metal sides)   #floor (contact + ambient shadow)
   Lighting is computed per frame from each face's orientation (fixed key light, upper right).
   Knock: N-2 shakes → 1 lid peek → open (N = CONFIG.knock.count).                     */
window.Package = (() => {
  const { tween, wait, ease, reduced, lerp, clamp } = window.XU;
  const C = window.CONFIG, T = C.timing, K = C.knock;
  const $ = s => document.querySelector(s);

  // Box proportions (units). Retail iPod classic box: portrait lid, shallow depth.
  const BOX = { W: 96, L: 150, H: 40, lidWall: .86, inset: .6, podW: .62, pivot: .5 };
  const POSE0 = { rx: 54, rz: 52 };   // the reference photo's three-quarter view
  const POSE1 = { rx: 30, rz: 0 };    // "near front" for opening
  const LIGHT = norm([.45, -.5, .74]); // toward the key light, view space (y down, z to viewer)

  let u = 2, P = 1600, cy = 0;
  const pose = { rx: POSE0.rx, rz: POSE0.rz, shake: 0, z: 0, tx: 0, ty: 0 };
  const lid = { z: 0, y: 0, tilt: 0, op: 1 };
  const pod = { x: 0, y: 0, z: 0, op: 1, sideOp: 1, on: false };
  let packOp = 1;
  let faces = [];          // {el, n:[x,y,z], grp}
  let els = {};            // groups
  let podEl = null, podH = 0, podW = 0, liveCloneAspect = 1;
  let knocks = 0, lastKnock = 0, busy = false, state = 'idle';
  let flat = false;
  let resolveOpened;

  /* ───── geometry ───── */
  function norm(v) { const l = Math.hypot(...v); return v.map(x => x / l); }
  const D = deg => deg * Math.PI / 180;
  function toView(n) { // apply cam rotateZ(rz) then rotateX(rx)
    const a = D(pose.rz + pose.shake), b = D(pose.rx);
    let [x, y, z] = n;
    [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    [y, z] = [y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)];
    return [x, y, z];
  }

  // orientation presets: transform suffix that turns a flat div into a face with the given outward normal
  const ORIENT = {
    '+z': '', '-z': 'rotateY(180deg)',
    '+y': 'rotateX(-90deg)', '-y': 'rotateX(90deg) rotateZ(180deg)',
    '+x': 'rotateY(90deg) rotateZ(-90deg)', '-x': 'rotateY(-90deg) rotateZ(90deg)'
  };
  const NORMAL = { '+z': [0, 0, 1], '-z': [0, 0, -1], '+y': [0, 1, 0], '-y': [0, -1, 0], '+x': [1, 0, 0], '-x': [-1, 0, 0] };

  function face(grp, cls, o, spec) {
    const el = document.createElement('div');
    el.className = 'f ' + cls;
    grp.appendChild(el);
    const f = { el, o, n: NORMAL[o], spec };
    faces.push(f);
    return f;
  }
  function place(f) {
    const [w, h, x, y, z] = f.spec().map(v => v * u);
    const s = f.el.style;
    s.width = w + 'px'; s.height = h + 'px';
    s.transform = `translate3d(${x - w / 2}px,${y - h / 2}px,${z}px) ${ORIENT[f.o]}`;
  }

  function build() {
    const cam = $('#cam');
    cam.innerHTML = '';
    faces = [];
    const g = cls => { const d = document.createElement('div'); d.className = 'g ' + cls; cam.appendChild(d); return d; };
    els.floor = g('floor-g'); els.base = g('base'); els.lid = g('lid'); els.ipod = g('ipod');
    const { W, L, H, lidWall, inset } = BOX;
    const hl = H * lidWall, zl = H - hl / 2;
    const Wb = W - 2 * inset, Lb = L - 2 * inset, Hb = H - .4, th = .7, Ht = Hb - 3.2;

    // floor shadow
    const fl = face(els.floor, 'floor', '+z', () => [W - 2, L - 2, 0, 0, .05]);
    fl.el.innerHTML = '<i class="amb"></i><i class="ctc"></i>'; fl.noShade = true;

    // base: outer walls
    face(els.base, 'paper wall base-wall', '+y', () => [Wb, Hb, 0, Lb / 2, Hb / 2]);
    face(els.base, 'paper wall base-wall', '-y', () => [Wb, Hb, 0, -Lb / 2, Hb / 2]);
    face(els.base, 'paper wall base-wall', '+x', () => [Lb, Hb, Wb / 2, 0, Hb / 2]);
    face(els.base, 'paper wall base-wall', '-x', () => [Lb, Hb, -Wb / 2, 0, Hb / 2]);
    // rim (top edge of the base walls)
    face(els.base, 'rim', '+z', () => [Wb, th, 0, Lb / 2 - th / 2, Hb]);
    face(els.base, 'rim', '+z', () => [Wb, th, 0, -Lb / 2 + th / 2, Hb]);
    face(els.base, 'rim', '+z', () => [th, Lb - 2 * th, Wb / 2 - th / 2, 0, Hb]);
    face(els.base, 'rim', '+z', () => [th, Lb - 2 * th, -Wb / 2 + th / 2, 0, Hb]);
    // inner walls (face inward) between tray and rim
    const ih = Hb - Ht, iz = Ht + ih / 2;
    face(els.base, 'paper inner', '-y', () => [Wb - 2 * th, ih, 0, Lb / 2 - th, iz]);
    face(els.base, 'paper inner', '+y', () => [Wb - 2 * th, ih, 0, -Lb / 2 + th, iz]);
    face(els.base, 'paper inner', '-x', () => [Lb - 2 * th, ih, Wb / 2 - th, 0, iz]);
    face(els.base, 'paper inner', '+x', () => [Lb - 2 * th, ih, -Wb / 2 + th, 0, iz]);
    // tray
    const tray = face(els.base, 'paper tray', '+z', () => [Wb - 2 * th, Lb - 2 * th, 0, 0, Ht]);
    tray.el.innerHTML = '<div class="recess"></div>';
    els.recess = tray.el.firstChild;
    BOX.trayZ = Ht;

    // lid
    const top = face(els.lid, 'lid-top', '+z', () => [W, L, 0, 0, H]);
    els.lidTop = top.el;
    face(els.lid, 'paper wall lid-wall', '+y', () => [W, hl, 0, L / 2, zl]).el.innerHTML = `<span class="badge"></span>`;
    face(els.lid, 'paper wall lid-wall', '-y', () => [W, hl, 0, -L / 2, zl]);
    face(els.lid, 'paper wall lid-wall', '+x', () => [L, hl, W / 2, 0, zl]).el.innerHTML = `<span class="side-print"></span>`;
    face(els.lid, 'paper wall lid-wall', '-x', () => [L, hl, -W / 2, 0, zl]);
    cam.querySelector('.side-print').textContent = C.copy.boxSide || '';
    const badge = cam.querySelector('.badge');
    if (C.copy.boxBadge) badge.textContent = C.copy.boxBadge; else badge.remove();
    els.lid.querySelectorAll('.f').forEach(e => e.dataset.part = 'lid');
  }

  // Box + hint are one group, centred in the visible area (inside the safe areas).
  // The box's projected bounds are measured, so the centring is exact whatever the screen.
  const HINT_GAP = () => clamp(innerHeight * .035, 20, 36);
  function layout() {
    const vw = innerWidth, vh = innerHeight;
    const sa = safeAreas();
    const availH = vh - sa.top - sa.bottom;
    // fit the three-quarter view: its footprint is about the box diagonal wide and ~1.25W tall
    u = clamp(Math.min(vw * .84 / 178, availH * .46 / 150), 1.5, 2.7);
    P = Math.max(1200, Math.min(2200, vh * 2));
    if (state === 'opening' || state === 'done') { faces.forEach(place); if (podEl) sizePod(); apply(); return; }
    setCy(sa.top + availH / 2);
    const sp = $('#cam .side-print'); if (sp) sp.style.fontSize = (BOX.H * BOX.lidWall * u * .42) + 'px';
    const bg = $('#cam .badge'); if (bg) bg.style.fontSize = (BOX.H * BOX.lidWall * u * .15) + 'px';
    $('#cam').style.setProperty('--u', u + 'px');
    if (els.recess) { els.recess.style.width = (BOX.W * BOX.podW + 3) * u + 'px'; els.recess.style.height = (BOX.W * BOX.podW / liveCloneAspect + 3) * u + 'px'; }
    faces.forEach(place);
    if (podEl) sizePod();
    // measure at the resting pose, then shift so [box + gap + hint] sits in the middle
    const keep = { z: pose.z, shake: pose.shake, rx: pose.rx, rz: pose.rz };
    Object.assign(pose, { z: 0, shake: 0, rx: POSE0.rx, rz: POSE0.rz }); apply();
    const b = boxBounds();
    Object.assign(pose, keep); apply();
    const hint = document.getElementById('knockHint');
    const hintH = hint.offsetHeight || 20, gap = HINT_GAP();
    const groupH = (b.bottom - b.top) + gap + hintH;
    const top = sa.top + (availH - groupH) / 2;
    const shift = top - b.top;
    setCy(cy + shift);
    hint.style.setProperty('--hintY', (b.bottom + shift + gap) + 'px');
    apply();
  }
  function setCy(v) {
    cy = Math.round(v);
    const st = $('#stage').style;
    st.setProperty('--persp', P + 'px'); st.setProperty('--cy', cy + 'px');
    $('#cam').style.setProperty('--cy', cy + 'px');
  }
  function boxBounds() {
    let t = Infinity, b = -Infinity;
    for (const f of faces) {
      if (f.noShade || f.el.dataset.part === 'pod') continue;
      const r = f.el.getBoundingClientRect();
      if (!r.height) continue;
      t = Math.min(t, r.top); b = Math.max(b, r.bottom);
    }
    return { top: t, bottom: b };
  }
  function safeAreas() {
    const probe = document.getElementById('saProbe');
    if (!probe) return { top: 0, bottom: 0 };
    const cs = getComputedStyle(probe);
    return { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 };
  }

  /* ───── per-frame state → transforms + light ───── */
  function apply() {
    const piv = BOX.H * BOX.pivot * u;
    $('#cam').style.transform =
      `translate3d(${pose.tx}px,${pose.ty}px,${pose.z}px) rotateX(${pose.rx}deg) rotateZ(${pose.rz + pose.shake}deg) translate3d(0,0,${-piv}px)`;
    // lid hinge at its near (+y) top edge, so a peek lifts the far end a little more
    const L2 = BOX.L / 2 * u, H = BOX.H * u;
    els.lid.style.transform =
      `translate3d(0,${lid.y * u}px,${lid.z * u}px) translate3d(0,${L2}px,${H}px) rotateX(${-lid.tilt}deg) translate3d(0,${-L2}px,${-H}px)`;
    if (podEl) els.ipod.style.transform = `translate3d(${pod.x}px,${pod.y}px,${pod.z}px)`;
    for (const f of faces) {
      if (f.noShade) continue;
      const v = toView(f.n);
      const d = Math.max(0, v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2]);
      const sh = (f.el.classList.contains('inner') ? .10 : 0) + .27 * Math.pow(1 - d, 1.15);
      f.el.style.setProperty('--sh', sh.toFixed(3));
      const op = f.el.dataset.part === 'lid' ? packOp * lid.op : f.el.dataset.part === 'pod' ? pod.sideOp : packOp;
      if (f._op !== op) { f.el.style.opacity = op; f._op = op; }
    }
  }

  /* ───── the iPod inside: a clone of the live player ───── */
  function makePod() {
    const live = window.App.livePod;
    const clone = live.cloneNode(true);
    clone.classList.add('pod-clone');
    clone.removeAttribute('aria-label');
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    clone.querySelectorAll('[id]').forEach(n => n.setAttribute('data-clone-of', n.id));
    clone.querySelector('#lcd').insertAdjacentHTML('beforeend', '<div class="lcd-off"></div>');
    els.ipod.appendChild(clone);
    podEl = clone;
    sizePod();
    // metal sides (thickness ≈ 17% of width, inset by the corner radius)
    const t = () => podW * .17 / u, r = () => podW * .07 / u, w = () => podW / u, h = () => podH / u;
    const side = (o, spec) => { const f = face(els.ipod, 'pod-side', o, spec); f.el.dataset.part = 'pod'; place(f); };
    side('+y', () => [w() - 2 * r(), t(), 0, h() / 2, -t() / 2]);
    side('-y', () => [w() - 2 * r(), t(), 0, -h() / 2, -t() / 2]);
    side('+x', () => [h() - 2 * r(), t(), w() / 2, 0, -t() / 2]);
    side('-x', () => [h() - 2 * r(), t(), -w() / 2, 0, -t() / 2]);
    // resting in the tray: top face sits one thickness above the tray (box coordinates; cam applies the pivot)
    pod.x = 0; pod.y = 0; pod.sideOp = 0;
    pod.z = (BOX.trayZ + podW * .17 / u) * u;
  }
  // The clone is laid out at the live player's full size and scaled down in 3D,
  // so it stays sharp as it grows back to full size (no blurry upscaled raster).
  function sizePod() {
    podW = BOX.W * BOX.podW * u;
    const fw = window.App.livePod.getBoundingClientRect().width || podW;
    podEl.style.width = fw + 'px';
    const fh = podEl.offsetHeight || fw / liveCloneAspect;
    const k = podW / fw;
    podH = fh * k;
    podEl.style.transform = `translate3d(${-fw / 2}px,${-fh / 2}px,0) scale(${k})`;
  }

  /* ───── knock sound: knuckle on rigid paperboard (synthesised, no file) ───── */
  let ac = null;
  function audioCtx() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iOS 17+: play even on silent switch
    } catch (e) {}
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
    return ac;
  }
  function noiseBuf(ctx, sec) {
    const n = Math.max(1, Math.floor(ctx.sampleRate * sec)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function knockSound(strength = 1) {
    const ctx = audioCtx(); if (!ctx) return;
    const t = ctx.currentTime + .005, vol = clamp(K.volume, 0, 1) * strength, j = 1 + (Math.random() - .5) * .08;
    const out = ctx.createGain(); out.gain.value = vol;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4;
    out.connect(comp).connect(ctx.destination);
    // 1) the board's low "thock": short pitched body that drops fast
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(210 * j, t); o.frequency.exponentialRampToValueAtTime(105 * j, t + .06);
    og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.85, t + .002); og.gain.exponentialRampToValueAtTime(.001, t + .11);
    o.connect(og).connect(out); o.start(t); o.stop(t + .13);
    // 2) hollow box resonance: band-passed noise
    const nb = ctx.createBufferSource(); nb.buffer = noiseBuf(ctx, .16);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520 * j; bp.Q.value = 3.2;
    const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 1150 * j; bp2.Q.value = 5;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.9, t + .002); ng.gain.exponentialRampToValueAtTime(.001, t + .085);
    const ng2 = ctx.createGain(); ng2.gain.setValueAtTime(0, t); ng2.gain.linearRampToValueAtTime(.35, t + .001); ng2.gain.exponentialRampToValueAtTime(.001, t + .04);
    nb.connect(bp).connect(ng).connect(out); nb.connect(bp2).connect(ng2).connect(out);
    // 3) knuckle contact: tiny bright click
    const cb = ctx.createBufferSource(); cb.buffer = noiseBuf(ctx, .02);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400;
    const cg = ctx.createGain(); cg.gain.setValueAtTime(.32, t); cg.gain.exponentialRampToValueAtTime(.001, t + .012);
    cb.connect(hp).connect(cg).connect(out);
    nb.start(t); cb.start(t);
  }

  /* ───── knock reactions ───── */
  async function shake(amp) {
    if (reduced() || flat) return;
    // damped wobble: like a box nudged on a table
    await tween(T.shake, (k, t) => {
      const e = Math.exp(-t * 5.2);
      pose.shake = amp * e * Math.sin(t * Math.PI * 2 * 3.6);
      pose.z = -2.2 * u * e * Math.max(0, Math.sin(t * Math.PI * 2 * 3.6 + .4));
      apply();
    }, ease.linear);
    pose.shake = 0; pose.z = 0; apply();
  }
  async function peek() {
    if (reduced() || flat) return;
    shake(.7);
    await tween(T.lidPeek, k => { lid.z = lerp(0, 2.4, k); lid.tilt = lerp(0, 1.6, k); apply(); }, ease.out);
    // settle a hair back, so it reads as "loosened", not "opened"
    await tween(260, k => { lid.z = lerp(2.4, 1.9, k); apply(); }, ease.sine);
  }

  function onPointer(e) {
    if (state !== 'ready' || busy) return;
    if (!e.target.closest || !e.target.closest('#cam .f')) return;
    const now = performance.now();
    if (now - lastKnock < K.minInterval) return;
    lastKnock = now;
    e.preventDefault();
    knocks++;
    knockSound(knocks === 1 ? .85 : knocks === 2 ? .95 : 1);
    try { if (K.vibrate && navigator.vibrate) navigator.vibrate(K.vibrate); } catch (err) {}
    const n = Math.max(2, K.count | 0);
    if (knocks >= n) { open(); return; }
    busy = true;
    const p = knocks === n - 1 ? peek() : shake(1.4 + (knocks - 1) * .3);
    p.then(() => { busy = false; });
  }

  /* ───── unboxing ───── */
  async function open() {
    state = 'opening'; busy = true;
    document.body.classList.replace('is-package', 'is-unboxing');
    window.App.beforeUnbox();
    const hint = $('#knockHint');
    tween(400, k => hint.style.opacity = 1 - k);

    if (reduced() || flat) {
      // calm version: cross-fade straight to the player
      await tween(600, k => { $('#cam').style.opacity = 1 - k; });
      return finish(true);
    }

    makePod(); apply();
    // 1) turn toward the viewer
    const rx0 = pose.rx, rz0 = pose.rz;
    await tween(T.turn, k => { pose.rx = lerp(rx0, POSE1.rx, k); pose.rz = lerp(rz0, POSE1.rz, k); lid.tilt = lerp(lid.tilt, 0, k * .2); apply(); }, ease.inOut);
    // 2) lid rises straight up, then drifts away and fades
    const z0 = lid.z, t0 = lid.tilt;
    await tween(T.lidLift, (k, t) => {
      lid.z = lerp(z0, BOX.H * 2.8, ease.inOut(Math.min(1, t * 1.15)));
      lid.tilt = lerp(t0, 0, Math.min(1, t * 2));
      lid.y = lerp(0, -BOX.L * .55, ease.in(clamp((t - .35) / .65, 0, 1)));
      lid.op = 1 - ease.inOut(clamp((t - .5) / .5, 0, 1));
      apply();
    }, ease.linear);
    // 3) tray and iPod are revealed
    await wait(T.reveal);
    // 4) iPod lifts out of the tray
    const pz0 = pod.z, rise = BOX.H * .95 * u, rxA = pose.rx;
    await tween(T.podRise, k => { pod.z = pz0 + rise * k; pod.sideOp = clamp(k * 3, 0, 1); pose.rx = lerp(rxA, 14, k); apply(); }, ease.inOut);
    // 5) packaging fades away
    await tween(T.packFade, k => { packOp = 1 - k; apply(); }, ease.inOut);
    // 6) iPod comes to the exact spot of the live player (rx→0 so the projection is a pure scale)
    const target = window.App.livePod.getBoundingClientRect();
    const piv = BOX.H * BOX.pivot * u;
    const s = target.width / podW;
    const zEff = P * (1 - 1 / s);                     // depth that gives that scale
    const dx = target.left + target.width / 2 - innerWidth / 2;
    const dy = target.top + target.height / 2 - cy;
    const end = { x: dx / s, y: dy / s, z: zEff + piv };
    const st = { x: pod.x, y: pod.y, z: pod.z, rx: pose.rx };
    await tween(T.podToCenter, k => {
      pose.rx = lerp(st.rx, 0, k);
      pod.x = lerp(st.x, end.x, k); pod.y = lerp(st.y, end.y, k); pod.z = lerp(st.z, end.z, k);
      pod.sideOp = 1 - ease.in(k);
      apply();
    }, ease.inOut);
    return finish(false);
  }

  function finish(fade) {
    state = 'done';
    window.App.handOff({ fade });
    if (resolveOpened) resolveOpened();
  }

  /* ───── entry ───── */
  async function show() {
    flat = !(window.CSS && CSS.supports && (CSS.supports('transform-style', 'preserve-3d') || CSS.supports('-webkit-transform-style', 'preserve-3d')));
    if (flat) document.body.classList.add('flat');
    liveCloneAspect = (() => { const r = window.App.livePod.getBoundingClientRect(); return r.width / r.height || .6; })();
    $('#knockHint').textContent = C.copy.knockHint;
    packOp = 0;
    document.body.classList.add('is-package');   // must be visible to measure
    build(); layout();
    addEventListener('resize', layout);
    if (window.visualViewport) visualViewport.addEventListener('resize', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    $('#stage').addEventListener('pointerdown', onPointer);
    $('#package').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    // box arrives: fades in while settling down onto the table
    apply();
    const rm = reduced();
    await tween(T.boxIn, k => {
      packOp = k;
      if (!rm) { pose.z = lerp(-40 * u, 0, k); pose.rx = lerp(POSE0.rx + 6, POSE0.rx, k); }
      apply();
    }, ease.soft);
    tween(600, k => $('#knockHint').style.opacity = k, ease.out);
    state = 'ready';
    return new Promise(r => resolveOpened = r);
  }

  function teardown() {
    removeEventListener('resize', layout);
    if (window.visualViewport) visualViewport.removeEventListener('resize', layout);
    document.body.classList.remove('is-package', 'is-unboxing');
    $('#cam').innerHTML = '';
  }

  return { show, teardown, knockSound };
})();
