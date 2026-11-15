// GRAFIT — мінімум JS: поява, навігація, порівняння до/після, форма.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Перемикач «Менше анімації» (пам'ятаємо вибір) ---------- */
  const motionBtn = $('[data-motion-toggle]');
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };
  const applyMotion = (m) => {
    if (m) root.dataset.motion = m; else delete root.dataset.motion;
    motionBtn.textContent = m === 'reduced' ? 'Більше анімації' : 'Менше анімації';
  };
  applyMotion(store.get('motion'));
  motionBtn.addEventListener('click', () => {
    const next = root.dataset.motion === 'reduced' ? 'full' : 'reduced';
    store.set('motion', next);
    applyMotion(next);
  });
  const reduced = () =>
    root.dataset.motion === 'reduced' ||
    (root.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- Розбиваємо заголовки на слова для появи з-під маски ---------- */
  $$('.split, .split-words').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.innerHTML = `<span style="--i:${i++}"></span>`;
            w.firstChild.textContent = part;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'SUP') {
          walk(n);
        }
      });
    };
    walk(el);
  });

  /* ---------- Поява при прокрутці ---------- */
  // Сусідам у сітці даємо невеликий stagger
  $$('.stats, .service-list, .work-grid, .steps, .plans, .quotes, .contact-meta').forEach((group) => {
    $$('.reveal, .reveal-img', group).forEach((el, i) => el.style.setProperty('--d', `${(i % 4) * 0.08}s`));
  });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.matches('.stat')) countUp($('[data-count]', e.target));
      io.unobserve(e.target);
    }),
    { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
  );
  $$('.reveal, .reveal-img, .split-words').forEach((el) => io.observe(el));

  /* ---------- Лічильники ---------- */
  function countUp(el) {
    if (!el) return;
    const target = parseFloat(el.dataset.count);
    const dec = +(el.dataset.decimals || 0);
    const fmt = (v) => v.toLocaleString('uk-UA', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduced()) { el.textContent = fmt(target); return; }
    const dur = 1600, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Шапка: скло після прокрутки + індикатор активного пункту ---------- */
  const header = $('[data-header]');
  const nav = $('[data-nav]');
  const indicator = $('[data-indicator]');
  const links = $$('a', nav);
  const moveIndicator = (a) => {
    links.forEach((l) => l.classList.toggle('is-active', l === a));
    if (!a) { indicator.style.opacity = 0; return; }
    indicator.style.opacity = 1;
    indicator.style.width = `${a.offsetWidth}px`;
    indicator.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const onScroll = () => {
    header.classList.toggle('is-scrolled', scrollY > 40);
    const y = scrollY + innerHeight * 0.4;
    let current = null;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top + scrollY <= y) current = links[i]; });
    if (scrollY < innerHeight * 0.5) current = null;
    moveIndicator(current);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Мобільне меню ---------- */
  const burger = $('[data-burger]');
  const drawer = $('[data-drawer]');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', drawer).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

  /* ---------- Прев'ю послуги, що летить за курсором ---------- */
  const preview = $('[data-preview]');
  const previewImg = $('img', preview);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (x - cx) * 0.14; cy += (y - cy) * 0.14;
      preview.style.transform = `translate(${cx + 28}px, ${cy - preview.offsetHeight / 2}px) rotate(${(x - cx) * 0.04}deg)`;
      raf = requestAnimationFrame(loop);
    };
    $$('.service').forEach((row) => {
      row.addEventListener('mouseenter', (e) => {
        previewImg.src = row.dataset.img;
        if (!raf) { cx = x = e.clientX; cy = y = e.clientY; loop(); }
        preview.classList.add('is-on');
      });
      row.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; });
    });
    $('[data-services]').addEventListener('mouseleave', () => {
      preview.classList.remove('is-on');
      setTimeout(() => { if (!preview.classList.contains('is-on')) { cancelAnimationFrame(raf); raf = null; } }, 400);
    });
  }
  // Клік по послузі → у форму з відміченою послугою
  const svcMap = { 2: 'Полірування', 3: 'Кераміка', 4: 'PPF', 5: 'Хімчистка' };
  $$('.service').forEach((row, i) => {
    row.addEventListener('click', () => {
      const v = svcMap[i + 1];
      if (v) { const c = $(`.chips input[value="${v}"]`); if (c) c.checked = true; }
      $('#contact').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
    });
  });
  $$('[data-plan]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.plan === 'Signature') $('[data-chip="Signature"]').checked = true;
  }));

  /* ---------- До / після ---------- */
  $$('[data-compare]').forEach((box) => {
    const input = $('[data-compare-input]', box);
    const set = (v) => box.style.setProperty('--pos', `${v}%`);
    input.addEventListener('input', () => set(input.value));
    // Легкий «натяк», що повзунок можна тягнути — один раз, коли кейс з'явився
    const hint = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || reduced()) return;
      hint.disconnect();
      const t0 = performance.now();
      const anim = (t) => {
        const p = Math.min(1, (t - t0) / 1800);
        const v = 52 + Math.sin(p * Math.PI * 2) * 18 * (1 - p);
        set(v); input.value = v;
        if (p < 1) requestAnimationFrame(anim);
      };
      setTimeout(() => requestAnimationFrame(anim), 600);
    }, { threshold: 0.5 });
    hint.observe(box);
  });

  /* ---------- Форма (фронтенд-демо, без бекенду) ---------- */
  const form = $('[data-form]');
  const toast = $('[data-toast]');
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove('is-on'), 3800);
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('input[required]', form).forEach((inp) => {
      const bad = inp.name === 'phone' ? inp.value.replace(/\D/g, '').length < 9 : !inp.value.trim();
      inp.closest('.field').classList.toggle('is-error', bad);
      if (bad && ok) { inp.focus(); ok = false; }
    });
    if (!ok) { showToast('Залиште ім\'я та телефон — і ми передзвонимо'); return; }
    const name = form.elements.name.value.trim().split(' ')[0];
    form.reset();
    showToast(`Дякуємо, ${name}! Передзвонимо протягом 15 хвилин.`);
  });
  $$('input', form).forEach((inp) => inp.addEventListener('input', () => inp.closest('.field').classList.remove('is-error')));
})();
