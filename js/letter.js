/* ───────── Scene 06 · Christmas Letter + Footer ─────────
   Typography and whitespace only. Lines rise in one by one as they scroll into view,
   so the music keeps playing above while the letter is read (no modal, no popup). */
window.Letter = (() => {
  const C = window.CONFIG;
  function build() {
    const box = document.getElementById('letter');
    box.innerHTML = '';
    const inner = document.createElement('div');
    inner.className = 'letter-inner';
    C.copy.letter.forEach(item => {
      const line = typeof item === 'string' ? { text: item } : item;
      const p = document.createElement('p');
      if (!line.text) { p.className = 'gap'; inner.appendChild(p); return; }
      p.className = 'ln' + (line.strong ? ' strong' : '') + (line.sign ? ' sign' : '') + (/^[\x00-\x7F]+$/.test(line.text) && !line.sign ? ' latin' : '');
      p.textContent = line.text;
      inner.appendChild(p);
    });
    box.appendChild(inner);

    const ft = document.getElementById('footer');
    ft.innerHTML = '';
    C.copy.footer.forEach(t => { const p = document.createElement('p'); p.textContent = t; ft.appendChild(p); });
    if (C.copy.disclaimer) { const s = document.createElement('p'); s.className = 'disc'; s.textContent = C.copy.disclaimer; ft.appendChild(s); }
  }

  function observe() {
    const lines = [...document.querySelectorAll('#letter .ln')];
    if (!('IntersectionObserver' in window) || window.XU.reduced()) { lines.forEach(l => l.classList.add('in')); return; }
    let queue = 0;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const d = queue++ * 140; // gentle stagger for lines entering together
        setTimeout(() => { en.target.classList.add('in'); queue = Math.max(0, queue - 1); }, d);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: .4 });
    lines.forEach(l => io.observe(l));
  }
  return { build, observe };
})();
