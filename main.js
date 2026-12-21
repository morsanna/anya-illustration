{
  // header gets a soft background once the page is scrolled
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // lavender capsule under the active menu item
  const nav = document.querySelector('.nav');
  const ind = nav.querySelector('.nav__indicator');
  const place = el => { ind.style.width = el.offsetWidth + 'px'; ind.style.transform = `translateX(${el.offsetLeft}px)`; };
  const active = nav.querySelector('.is-active');
  if (active) { place(active); addEventListener('resize', () => place(active)); document.fonts?.ready.then(() => place(active)); }

  // works go left to right, each into the shortest column (4 / 3 / 2 columns by screen width)
  const box = document.querySelector('.works');
  const works = box ? [...box.querySelectorAll('.work')] : [];
  if (box) {
    const count = () => innerWidth > 1100 ? 4 : innerWidth > 760 ? 3 : 2;
    let current = 0;
    const layout = () => {
      const n = count(); if (n === current) return; current = n;
      const cols = Array.from({ length: n }, () => { const c = document.createElement('div'); c.className = 'works__col'; return c; });
      const h = new Array(n).fill(0);
      works.forEach(w => {
        const img = w.querySelector('img');
        const i = h.indexOf(Math.min(...h));
        cols[i].appendChild(w);
        h[i] += img.height / img.width + 0.05;
      });
      box.replaceChildren(...cols);
    };
    layout(); addEventListener('resize', layout);

    // works fade in as they scroll into view
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });
    works.forEach(w => io.observe(w));
  }

  // click on a work: it opens large over the page; arrows, swipe and Esc work
  if (box) {
    const list = works.map(w => w.querySelector('img'));
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.hidden = true;
    lb.innerHTML = '<img class="lb__img" alt=""><button class="lb__btn lb__close" aria-label="Close">✕</button><button class="lb__btn lb__prev" aria-label="Previous">←</button><button class="lb__btn lb__next" aria-label="Next">→</button><span class="lb__count"></span>';
    document.body.appendChild(lb);
    const big = lb.querySelector('.lb__img'), cnt = lb.querySelector('.lb__count');
    let at = 0, last = null;
    const show = i => { at = (i + list.length) % list.length; big.src = list[at].src; big.alt = list[at].alt; cnt.textContent = `${at + 1} / ${list.length}`; };
    const open = i => { last = document.activeElement; show(i); lb.hidden = false; requestAnimationFrame(() => lb.classList.add('is-open')); document.body.style.overflow = 'hidden'; lb.querySelector('.lb__close').focus(); };
    const close = () => { lb.classList.remove('is-open'); document.body.style.overflow = ''; setTimeout(() => { lb.hidden = true; }, 350); last?.focus(); };
    list.forEach((img, i) => { const w = img.closest('.work'); w.tabIndex = 0; w.setAttribute('role', 'button'); w.setAttribute('aria-label', 'Open: ' + img.alt);
      w.addEventListener('click', () => open(i)); w.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } }); });
    lb.querySelector('.lb__close').addEventListener('click', close);
    lb.querySelector('.lb__prev').addEventListener('click', () => show(at - 1));
    lb.querySelector('.lb__next').addEventListener('click', () => show(at + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  // copy email on the About page
  document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Select it'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1600);
  }));
}
