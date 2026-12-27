/* VTRX marketing site interactions. No libraries. Nothing is stored or sent. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Opened from a local folder: point app links at the live web app */
  const APP = location.protocol === 'file:' ? 'https://vtrxapp.vercel.app/' : '/';
  if (APP !== '/') $$('a[href="/"]').forEach(a => a.href = APP);

  /* Split headings into words for the line reveal */
  $$('[data-split]').forEach(el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  /* Reveal on scroll */
  const targets = $$('[data-reveal],[data-split],[data-img]');
  if (reduce || !('IntersectionObserver' in window)) targets.forEach(t => t.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    targets.forEach(t => io.observe(t));
  }

  /* Nav background after the hero starts scrolling */
  const nav = $('#nav');
  const onNav = () => nav.classList.toggle('solid', scrollY > 40);
  onNav(); addEventListener('scroll', onNav, { passive: true });

  /* Parallax (desktop only, off for reduced motion) */
  const px = $$('[data-parallax],[data-parallax-x]');
  const wide = matchMedia('(min-width: 901px)');
  let ticking = false;
  const paint = () => {
    ticking = false;
    if (reduce || !wide.matches) { px.forEach(el => el.style.transform = ''); return; }
    const vh = innerHeight;
    px.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = (r.top + r.height / 2 - vh / 2);
      if (el.dataset.parallax) el.style.transform = `translate3d(0,${(c * -parseFloat(el.dataset.parallax)).toFixed(1)}px,0)`;
      else el.style.transform = `translate3d(${(c * parseFloat(el.dataset.parallaxX)).toFixed(1)}px,0,0)`;
    });
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  if (px.length) { addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); paint(); }

  /* Marquee follows scroll direction */
  const mq = $('[data-marquee]');
  if (mq && !reduce) {
    let last = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY; if (Math.abs(y - last) < 4) return;
      mq.classList.toggle('rev', y < last); last = y;
    }, { passive: true });
  }

  /* Mobile menu */
  const mb = $('#menuBtn'), ms = $('#menuSheet');
  const setMenu = open => {
    ms.classList.toggle('open', open); mb.setAttribute('aria-expanded', open);
    mb.querySelector('span').textContent = open ? 'CLOSE' : 'MENU';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  mb.addEventListener('click', () => setMenu(!ms.classList.contains('open')));
  $$('[data-close-menu]').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* Mood demo: real session previews captured from the app */
  const moodImg = $('#moodImg'), moodOut = $('#moodOut');
  $$('.mood').forEach(b => {
    const pre = new Image(); pre.src = b.dataset.img;
    b.addEventListener('click', () => {
      $$('.mood').forEach(x => x.setAttribute('aria-pressed', x === b));
      moodOut.textContent = b.dataset.out;
      if (reduce) { moodImg.src = b.dataset.img; return; }
      moodImg.style.opacity = 0;
      setTimeout(() => { moodImg.src = b.dataset.img; moodImg.style.opacity = 1; }, 220);
    });
  });

  /* Live demo: load the real app inside the phone only when asked */
  const liveBtn = $('#liveBtn'), liveScreen = $('#liveScreen'), appCard = $('#appCard');
  liveBtn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = APP; f.title = 'VTRX live demo'; f.loading = 'eager';
    f.style.cssText = 'width:390px;height:844px;transform-origin:0 0;border-radius:0';
    /* Same insets as the screenshots: 4% sides, 7.2% top, 2.8% bottom */
    const fit = () => {
      const W = liveScreen.clientWidth, H = liveScreen.clientHeight, L = W * .04, T = H * .072;
      const s = (W - 2 * L) / 390;
      f.style.left = L + 'px'; f.style.top = T + 'px';
      f.style.transform = `scale(${s})`; f.style.height = ((H - T - H * .028) / s) + 'px';
    };
    liveScreen.innerHTML = ''; liveScreen.appendChild(f); fit(); addEventListener('resize', fit);
    /* The app's own "Exit demo" button would navigate this page away: cover it inside the frame */
    const guard = document.createElement('div');
    guard.style.cssText = 'position:absolute;top:7.2%;right:4%;width:22%;height:8%;z-index:2';
    guard.setAttribute('aria-hidden', 'true'); liveScreen.appendChild(guard);
    appCard.classList.add('is-live');
    f.focus();
  });

  /* ── Discovery quiz ─────────────────────────────────────────────────── */
  const Q = [
    { k: 'goal', t: 'What is your main goal?', s: 'Pick the one that matters most right now.', o: ['Build Muscle', 'Lose Weight', 'Get Toned', 'Improve Endurance', 'Improve Energy', 'Stay Active'] },
    { k: 'level', t: 'How would you describe your experience?', s: 'There is no wrong answer here.', o: ['Beginner', 'Intermediate', 'Advanced', 'Professional'] },
    { k: 'place', t: 'Where do you prefer to train?', s: 'VTRX plans around the space you have.', o: ['Home', 'Full Gym', 'Outdoors', 'Mix of both'] },
    { k: 'days', t: 'How many days a week can you train?', s: 'Be realistic. Consistency beats intensity.', o: ['2 days', '3 days', '4 days', '5 days', '6 days', 'It varies'] },
    { k: 'help', t: 'What would you most like help with?', s: 'Choose as many as you like.', multi: true, o: ['A structured plan', 'Learning the exercises', 'Nutrition', 'Tracking progress', 'Staying consistent'] }
  ];
  const ICON = {
    plan: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>',
    video: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="15" height="14" rx="2"/><path d="M17 10l5-3v10l-5-3z"/></svg>',
    food: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11h16a8 8 0 01-16 0z"/></svg>',
    chart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 20h18M6 16l4-5 3 3 5-7"/></svg>',
    flame: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/></svg>',
    mood: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>'
  };
  const FEATURES = {
    'A structured plan': ['plan', 'Your 4-week plan', 'Sessions, sets, reps and rest built from your answers when you sign up.'],
    'Learning the exercises': ['video', 'Guided exercises', 'Video demonstrations, step-by-step instructions and smart tips.'],
    'Nutrition': ['food', 'Recipes and meal planning', 'Calories and macros on every recipe, with a weekly plan on Premium.'],
    'Tracking progress': ['chart', 'Progress you can see', 'Workout history, personal records and weekly stats.'],
    'Staying consistent': ['flame', 'Streaks and milestones', 'Daily check-ins, streaks, badges and reminders.']
  };
  const HEAD = {
    'Build Muscle': 'Build muscle, your way.', 'Lose Weight': 'Lose weight, your way.', 'Get Toned': 'Get toned, your way.',
    'Improve Endurance': 'Go further, your way.', 'Improve Energy': 'More energy, your way.', 'Stay Active': 'Stay active, your way.'
  };
  const quiz = $('#quiz'), body = $('#quizBody');
  let step = 0, ans = {}, opener = null;

  const render = () => {
    if (step >= Q.length) return renderResult();
    const q = Q[step], cur = ans[q.k] || (q.multi ? [] : null);
    body.innerHTML = `<div class="q-panel">
      <div class="q-top"><span class="q-step">STEP ${step + 1}/${Q.length}</span><span class="q-bar"><i style="width:${((step + 1) / Q.length) * 100}%"></i></span></div>
      <h2 class="q-title" id="qTitle">${q.t}</h2><p class="q-sub">${q.s}</p>
      <div class="q-opts" role="group" aria-label="${q.t}">${q.o.map(o => `<button type="button" class="q-opt" aria-pressed="${q.multi ? cur.includes(o) : cur === o}">${o}</button>`).join('')}</div>
      <div class="q-nav"><button type="button" class="q-back" ${step ? '' : 'hidden'}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Back</button>
      <button type="button" class="btn btn-primary q-next" ${(q.multi ? cur.length : cur) ? '' : 'disabled'}>${step === Q.length - 1 ? 'See my result' : 'Next'}</button></div></div>`;
    $$('.q-opt', body).forEach(b => b.addEventListener('click', () => {
      const v = b.textContent;
      if (q.multi) { const a = ans[q.k] || []; ans[q.k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; render(); }
      else { ans[q.k] = v; render(); if (!reduce) setTimeout(() => { step++; render(); focusFirst(); }, 260); }
    }));
    $('.q-back', body).addEventListener('click', () => { step--; render(); focusFirst(); });
    $('.q-next', body).addEventListener('click', () => { step++; render(); focusFirst(); });
  };

  const renderResult = () => {
    const picks = [...(ans.help || [])];
    if (ans.level === 'Beginner' && !picks.includes('Learning the exercises')) picks.push('Learning the exercises');
    if (!picks.length) picks.push('A structured plan', 'Tracking progress');
    const cards = picks.slice(0, 4).map(p => { const [ic, b, s] = FEATURES[p]; return `<div class="r-card"><span class="ic">${ICON[ic]}</span><div><b>${b}</b><span>${s}</span></div></div>`; });
    cards.push(`<div class="r-card"><span class="ic">${ICON.mood}</span><div><b>Sessions that fit your day</b><span>A quick mood check-in adjusts today's workout to your energy.</span></div></div>`);
    body.innerHTML = `<div class="q-panel">
      <div class="q-top"><span class="q-step">YOUR RESULT</span><span class="q-bar"><i style="width:100%"></i></span></div>
      <h2 class="q-title" id="qTitle">${HEAD[ans.goal] || 'Your way.'}</h2>
      <div class="r-summary">${[ans.goal, ans.level, ans.place, ans.days === 'It varies' ? 'Flexible schedule' : ans.days + ' a week'].map(x => `<span>${x}</span>`).join('')}</div>
      <p class="q-sub">Here is how VTRX can support you.</p>
      <div class="r-cards">${cards.join('')}</div>
      <p class="r-note">When you create your account, VTRX asks about your goal, level, equipment and schedule, then builds your training plan from your answers. Nothing you chose here is saved or sent anywhere.</p>
      <div class="q-nav"><button type="button" class="q-back" id="qRetake"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5"/></svg>Start again</button>
      <a href="/" class="btn btn-primary q-next">Get started</a></div></div>`;
    $('#qRetake').addEventListener('click', () => { step = 0; ans = {}; render(); focusFirst(); });
  };

  const focusFirst = () => { const f = $('.q-opt[aria-pressed="true"], .q-opt, .q-next', body); f && f.focus({ preventScroll: true }); };
  const open = e => {
    opener = e && e.currentTarget; step = 0; ans = {}; render();
    if (ms.classList.contains('open')) setMenu(false);
    quiz.classList.add('open'); quiz.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    setTimeout(focusFirst, 60);
  };
  const close = () => {
    quiz.classList.remove('open'); quiz.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    opener && opener.focus();
  };
  $$('[data-quiz-open]').forEach(b => b.addEventListener('click', open));
  $('#quizClose').addEventListener('click', close);
  quiz.addEventListener('click', e => { if (e.target === quiz) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (quiz.classList.contains('open')) close(); else if (ms.classList.contains('open')) setMenu(false); }
    if (e.key === 'Tab' && quiz.classList.contains('open')) {
      const f = $$('button:not([disabled]),a[href]', quiz.querySelector('.quiz-card')); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
