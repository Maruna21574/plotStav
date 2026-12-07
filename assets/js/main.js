/* PlotStav – hlavný skript (bez závislostí) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hlavička: stav pri scrolle ---------- */
  const header = $('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobilné menu ---------- */
  const burger = $('[data-burger]');
  const nav = $('[data-nav]');
  const setNav = (open) => {
    if (!burger || !nav) return;
    document.body.classList.toggle('nav-open', open);
    // panel menu začína presne pod hlavičkou (aj keď je hore ešte vidno zelený pásik)
    const hd = document.querySelector('.site-header');
    nav.style.top = open && hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) + 'px' : '';
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Zavrieť menu' : 'Otvoriť menu');
  };
  if (burger) {
    burger.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
    matchMedia('(min-width: 1081px)').addEventListener('change', () => setNav(false));
  }

  /* ---------- Reveal animácie ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el, i) => {
      // jemné postupné odsadenie súrodencov v rámci jedného rodiča
      const sibs = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 70 + 'ms');
      io.observe(el);
    });
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Mobilný CTA pruh ---------- */
  const bar = $('[data-mobile-bar]');
  if (bar) {
    const upd = () => bar.classList.toggle('is-visible', window.scrollY > 420);
    upd(); addEventListener('scroll', upd, { passive: true });
  }

  /* ---------- Popup s 3D konfigurátorom (po zavretí sa 7 dní neukáže) ---------- */
  const pop = $('[data-cfg-pop]');
  if (pop) {
    const KEY = 'plotstav-cfg-pop';
    let closedAt = 0;
    try { closedAt = Number(localStorage.getItem(KEY)) || 0; } catch (e) { /* súkromný režim */ }
    if (Date.now() - closedAt > 7 * 864e5) {
      const timer = setTimeout(() => { pop.hidden = false; }, 5000);
      $('[data-cfg-pop-close]', pop).addEventListener('click', () => {
        clearTimeout(timer); pop.hidden = true;
        try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* nič */ }
      });
    }
  }

  /* ---------- Plot sa skladá pri scrollovaní (3D) ---------- */
  const build = $('[data-build]');
  if (build) {
    const live = !reduceMotion && matchMedia('(min-height: 561px)').matches && 'IntersectionObserver' in window;
    const stick = $('.build-stick', build), canvas = $('[data-build-canvas]', build);
    const steps = [...build.querySelectorAll('[data-build-step]')];
    const starts = [0, .22, .47, .8, 1]; // hranice krokov
    let scene = null;
    if (live) build.classList.add('is-live');

    const progress = () => {
      if (!live) return 1;
      const top = parseFloat(getComputedStyle(stick).top) || 0;
      const run = build.offsetHeight - stick.offsetHeight;
      // posledných pár percent ostane hotový plot stáť
      return Math.max(0, Math.min(1, (top - build.getBoundingClientRect().top) / (run * .92)));
    };
    const update = (instant) => {
      const p = progress();
      steps.forEach((li, i) => {
        li.classList.toggle('is-active', live && p >= starts[i] && (p < starts[i + 1] || i === steps.length - 1));
        $('.build-bar span', li).style.transform = 'scaleX(' + Math.max(0, Math.min(1, (p - starts[i]) / (starts[i + 1] - starts[i]))) + ')';
      });
      if (scene) scene.set(p, instant === true);
    };
    update();
    if (live) {
      let queued = false; // najviac jedna aktualizácia na snímok
      const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
      addEventListener('scroll', queue, { passive: true });
      addEventListener('resize', queue);
    }

    // 3D knižnicu sťahujeme až keď sa sekcia blíži
    const load = () => import(build.dataset.src)
      .then(m => { scene = m.initBuild(canvas); update(true); build.classList.add('has-3d'); })
      .catch(() => { /* bez WebGL ostane fotka */ });
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver((e) => { if (e[0].isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '900px 0px' });
      near.observe(build);
    }
  }

  // popup s konfigurátorom nesmie prekrývať kroky stavby
  const popUp = $('[data-cfg-pop]');
  if (build && popUp && 'IntersectionObserver' in window) {
    new IntersectionObserver((e) => popUp.classList.toggle('is-away', e[0].isIntersecting), { rootMargin: '-35% 0px -35% 0px' }).observe(build);
  }

  /* ---------- Kvíz: aký plot sa hodí ---------- */
  const quiz = $('[data-quiz]');
  if (quiz) {
    const qSteps = [...quiz.querySelectorAll('[data-quiz-step]')];
    const results = [...quiz.querySelectorAll('[data-quiz-result]')];
    const dots = [...quiz.querySelectorAll('[data-quiz-dot]')];
    const answers = [];
    const show = (i, focus) => {
      qSteps.forEach((el, n) => { el.hidden = n !== i; });
      let winner = null;
      if (i === qSteps.length) {
        const sum = {};
        answers.forEach(score => Object.keys(score).forEach(k => { sum[k] = (sum[k] || 0) + score[k]; }));
        winner = Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0];
      }
      results.forEach(el => { el.hidden = el.dataset.quizResult !== winner; });
      dots.forEach((d, n) => d.classList.toggle('is-done', n < i));
      if (focus) {
        const target = winner ? $('[data-quiz-result="' + winner + '"] h3', quiz) : $('legend', qSteps[i]);
        target.focus({ preventScroll: true });
      }
    };
    quiz.addEventListener('click', (e) => {
      const option = e.target.closest('.quiz-option');
      if (option) {
        const i = qSteps.indexOf(option.closest('[data-quiz-step]'));
        answers[i] = JSON.parse(option.dataset.score);
        show(i + 1, true);
      } else if (e.target.closest('[data-quiz-back]')) {
        answers.pop(); show(answers.length, true);
      } else if (e.target.closest('[data-quiz-restart]')) {
        answers.length = 0; show(0, true);
      }
    });
    quiz.hidden = false;
  }

  /* ---------- Lightbox ---------- */
  const lb = (() => {
    let el, img, cap, items = [], idx = 0, lastFocus;
    const build = () => {
      el = document.createElement('div');
      el.className = 'lightbox'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Zväčšená fotografia');
      el.innerHTML = '<button class="lb-btn lb-close" aria-label="Zavrieť" data-lb="close"><svg class="i"><use href="#i-close"/></svg></button>'
        + '<button class="lb-btn lb-prev" aria-label="Predchádzajúca" data-lb="prev"><svg class="i"><use href="#i-chevron"/></svg></button>'
        + '<figure class="lb-fig"><img alt="" decoding="async"><figcaption></figcaption></figure>'
        + '<button class="lb-btn lb-next" aria-label="Nasledujúca" data-lb="next"><svg class="i"><use href="#i-chevron"/></svg></button>';
      document.body.appendChild(el);
      img = $('img', el); cap = $('figcaption', el);
      el.addEventListener('click', (e) => {
        const a = e.target.closest('[data-lb]');
        if (a) { const k = a.dataset.lb; k === 'close' ? close() : go(k === 'next' ? 1 : -1); }
        else if (e.target === el || e.target.classList.contains('lb-fig')) close();
      });
      let sx = 0;
      el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
      addEventListener('keydown', (e) => {
        if (el.hidden) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') go(1);
        else if (e.key === 'ArrowLeft') go(-1);
        else if (e.key === 'Tab') { e.preventDefault(); $('.lb-close', el).focus(); }
      });
    };
    const show = () => {
      const a = items[idx];
      img.classList.remove('is-in');
      img.src = a.href; img.alt = a.dataset.alt || '';
      cap.textContent = (a.dataset.alt || '') + (items.length > 1 ? `  ·  ${idx + 1} / ${items.length}` : '');
      img.onload = () => img.classList.add('is-in');
      // predbežné načítanie susedov
      [idx + 1, idx - 1].forEach(i => { const n = items[(i + items.length) % items.length]; if (n) { const p = new Image(); p.src = n.href; } });
    };
    const open = (list, i) => {
      if (!el) build();
      items = list; idx = i; lastFocus = document.activeElement;
      el.hidden = false; document.body.classList.add('lb-open'); show();
      $('.lb-close', el).focus();
      el.classList.toggle('lb-single', items.length < 2);
    };
    const close = () => { el.hidden = true; document.body.classList.remove('lb-open'); img.removeAttribute('src'); if (lastFocus) lastFocus.focus(); };
    const go = (d) => { idx = (idx + d + items.length) % items.length; show(); };
    return { open };
  })();

  $$('[data-lightbox]').forEach((wrap) => {
    wrap.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || !wrap.contains(a)) return;
      e.preventDefault();
      const list = $$('a[href]', wrap).filter(x => !x.hidden);
      lb.open(list, list.indexOf(a));
    });
  });

  /* ---------- Filter galérie ---------- */
  const filters = $('[data-filters]');
  const gal = $('[data-gallery]');
  if (filters && gal) {
    const apply = (cat, push) => {
      $$('.filter', filters).forEach((f) => {
        const on = f.dataset.filter === cat;
        f.classList.toggle('is-active', on); if (on) f.setAttribute('aria-current', 'true'); else f.removeAttribute('aria-current');
      });
      $$('.masonry-item', gal).forEach((it) => { it.hidden = !(cat === 'all' || it.dataset.cat === cat); });
      if (push) {
        const u = new URL(location.href);
        cat === 'all' ? u.searchParams.delete('kat') : u.searchParams.set('kat', cat);
        history.replaceState(null, '', u);
      }
    };
    filters.addEventListener('click', (e) => {
      const f = e.target.closest('[data-filter]');
      if (!f) return;
      e.preventDefault(); apply(f.dataset.filter, true);
    });
  }

  /* ---------- Formuláre (AJAX s fallbackom, fotky, obrázok návrhu) ---------- */
  const MAX_PHOTOS = 3;
  /** Zmenší fotku na max. 1600 px (JPEG) – mobilné fotky majú aj 8 MB. */
  const shrink = (file, max = 1600, q = 0.82) => new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((blob) => resolve(blob || (file.size < 5e6 ? file : null)), 'image/jpeg', q);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file.size < 5e6 && /^image\/(jpeg|png|webp)$/.test(file.type) ? file : null); };
    img.src = url;
  });

  $$('[data-inquiry-form]').forEach((form) => {
    const status = $('[data-form-status]', form);
    const btn = $('button[type=submit]', form);
    const isCallback = form.hasAttribute('data-callback');
    const photoInput = $('[data-photos]', form);
    const prev = $('[data-photo-prev]', form);
    const photoStatus = $('[data-photo-status]', form);
    let photos = [];
    const say = (msg, ok) => {
      status.textContent = msg; status.className = 'form-status ' + (ok ? 'is-ok' : 'is-err');
    };
    const renderPrev = () => {
      if (photoStatus) photoStatus.textContent = photos.length ? (photos.length === 1 ? 'Vybraná 1 fotka' : 'Vybrané ' + photos.length + ' fotky') + ' (max. ' + MAX_PHOTOS + ')' : 'Zatiaľ žiadne fotky';
      if (!prev) return;
      prev.innerHTML = '';
      photos.forEach((f, i) => {
        const li = document.createElement('li');
        const img = document.createElement('img'); img.alt = 'Náhľad fotky ' + (i + 1); img.src = URL.createObjectURL(f); img.onload = () => URL.revokeObjectURL(img.src);
        const x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Odstrániť fotku ' + (i + 1)); x.textContent = '×';
        x.addEventListener('click', () => { photos.splice(i, 1); renderPrev(); });
        li.append(img, x); prev.appendChild(li);
      });
    };
    if (photoInput) photoInput.addEventListener('change', () => {
      let skipped = false;
      [...photoInput.files].forEach((f) => {
        if (!/^image\//.test(f.type)) { skipped = true; return; }
        if (photos.length >= MAX_PHOTOS) { skipped = true; return; }
        photos.push(f);
      });
      photoInput.value = '';
      renderPrev();
      if (skipped) say('Pridať sa dá najviac ' + MAX_PHOTOS + ' fotky (len obrázky).', false); else status.textContent = '';
    });

    form.addEventListener('submit', async (e) => {
      // jednoduchá validácia
      const name = form.elements.name.value.trim();
      const phone = form.elements.phone.value.trim();
      const consent = form.elements.consent.checked;
      const email = form.elements.email ? form.elements.email.value.trim() : '';
      let err = '';
      if (!isCallback && name.length < 2) err = 'Zadajte prosím meno.';
      else if (!/^[+\d][\d\s\/()-]{5,}$/.test(phone)) err = 'Zadajte platné telefónne číslo.';
      else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) err = 'E-mail nemá správny tvar.';
      else if (!consent) err = 'Potvrďte prosím súhlas so spracovaním údajov.';
      if (err) { e.preventDefault(); say(err, false); return; }
      if (!window.fetch || !window.FormData) return; // klasické odoslanie
      e.preventDefault();
      btn.disabled = true; btn.classList.add('is-loading'); say(photos.length ? 'Nahrávam fotky a odosielam…' : 'Odosielam…', true);
      try {
        const fd = new FormData(form);
        fd.delete('photos[]');
        const blobs = await Promise.all(photos.map((f) => shrink(f)));
        blobs.forEach((bl, i) => { if (bl) fd.append('photos[]', bl, 'foto-' + (i + 1) + '.jpg'); });
        if ($('[data-config-field]', form) && window.plotstavConfigurator && window.plotstavConfigurator.captureImages) {
          const imgs = await window.plotstavConfigurator.captureImages();
          if (imgs.scene) fd.append('config_image', imgs.scene, 'navrh-3d.jpg');
          if (imgs.plan) fd.append('config_plan', imgs.plan, 'podorys.jpg');
        }
        const res = await fetch(form.action, {
          method: 'POST', body: fd,
          headers: { 'Accept': 'application/json', 'X-Requested-With': 'fetch' },
        });
        const data = await res.json();
        if (data.ok) {
          form.reset(); photos = []; renderPrev();
          form.classList.add('is-sent');
          say(data.message, true);
          const cfgField = $('[data-config-field]', form);
          if (cfgField && window.plotstavConfigurator) window.plotstavConfigurator.renderSummary();
        } else { say(data.message || 'Odoslanie sa nepodarilo.', false); }
      } catch (_) {
        say('Odoslanie sa nepodarilo. Skúste to znova alebo nám zavolajte.', false);
      } finally { btn.disabled = false; btn.classList.remove('is-loading'); }
    });
  });

  /* ---------- Pred a po (posuvník) ---------- */
  $$('[data-ba]').forEach((ba) => {
    const range = $('.ba-range', ba), stage = $('.ba-stage', ba);
    const set = () => stage.style.setProperty('--ba', range.value + '%');
    range.addEventListener('input', set); set();
  });

  /* ---------- Recenzie: posuvník ---------- */
  $$('[data-rv]').forEach((rv) => {
    const track = $('[data-rv-track]', rv), host = rv.closest('section');
    const prev = $('[data-rv-prev]', host), next = $('[data-rv-next]', host);
    if (!track || !prev || !next) return;
    const step = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 17 : 300; };
    const sync = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      const nav = prev.parentElement; if (nav) nav.hidden = track.scrollWidth <= track.clientWidth + 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', sync, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    addEventListener('resize', sync); sync();
  });

  /* ---------- Hero: posuvník fotiek ---------- */
  const heroSl = $('[data-hero-slider]');
  if (heroSl) {
    const slides = $$('.hero-slide', heroSl), ctrl = $('[data-hero-ctrl]');
    const dots = $$('[data-dot]', ctrl), hero = heroSl.closest('.hero');
    let cur = 0, timer = null, paused = false;
    const go = (n) => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === cur));
      dots.forEach((d, i) => { d.classList.toggle('is-active', i === cur); if (i === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      const nx = slides[(cur + 1) % slides.length]; if (nx) nx.loading = 'eager';
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { stop(); if (!reduceMotion && !paused) timer = setInterval(() => go(cur + 1), 6500); };
    $('[data-prev]', ctrl).addEventListener('click', () => { go(cur - 1); start(); });
    $('[data-next]', ctrl).addEventListener('click', () => { go(cur + 1); start(); });
    dots.forEach((d) => d.addEventListener('click', () => { go(+d.dataset.dot); start(); }));
    hero.addEventListener('mouseenter', () => { paused = true; stop(); });
    hero.addEventListener('mouseleave', () => { paused = false; start(); });
    hero.addEventListener('focusin', () => { paused = true; stop(); });
    hero.addEventListener('focusout', () => { paused = false; start(); });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    let sx = null;
    hero.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 60) { go(cur + (dx < 0 ? 1 : -1)); start(); }
    }, { passive: true });
    go(0); start();
  }

  /* ---------- Číselný pás (rozbeh čísel) ---------- */
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
    const cio = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * e);
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0'; requestAnimationFrame(tick);
    }), { threshold: .6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Cenový orientátor ---------- */
  $$('[data-estimator]').forEach((box) => {
    const typ = $('[data-pe-typ]', box), len = $('[data-pe-len]', box), out = $('[data-pe-len-out]', box);
    const price = $('[data-pe-price]', box), cta = $('[data-pe-cta]', box);
    const fmt = (n) => new Intl.NumberFormat('sk-SK').format(Math.round(n / 10) * 10);
    const calc = () => {
      const o = typ.selectedOptions[0], m = +len.value;
      out.textContent = m;
      price.textContent = fmt(+o.dataset.min * m) + ' – ' + fmt(+o.dataset.max * m) + ' €';
      cta.href = '/kontakt/?sluzba=' + encodeURIComponent(o.dataset.sluzba) + '&dlzka=' + m + '#dopyt';
    };
    typ.addEventListener('change', calc); len.addEventListener('input', calc); calc();
  });

  /* ---------- Predvolená dĺžka z kalkulačky (kontakt) ---------- */
  const lenQ = parseInt(new URLSearchParams(location.search).get('dlzka'), 10);
  const msgBox = $('textarea[name=message]');
  if (msgBox && lenQ > 0 && lenQ < 1000 && !msgBox.value) msgBox.value = 'Orientačná dĺžka: ' + lenQ + ' m. ';

  /* ---------- Predvolená služba z URL (kontakt) ---------- */
  const q = new URLSearchParams(location.search).get('sluzba');
  const svcRadio = q && $('input[type=radio][name=service][value="' + q.replace(/[^a-z]/g, '') + '"]');
  if (svcRadio) svcRadio.checked = true;

  /* ---------- Jemný parallax hero ---------- */
  const heroImg = $('.hero-media img');
  if (heroImg && !reduceMotion) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900);
        heroImg.style.transform = `translate3d(0, ${y * 0.18}px, 0) scale(1.06)`;
        ticking = false;
      });
    }, { passive: true });
  }
})();
