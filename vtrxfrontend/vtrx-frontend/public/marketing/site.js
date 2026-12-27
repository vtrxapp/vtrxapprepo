/* VTRX marketing site. No libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 901px)');
  /* Opened straight from disk, "/" would be the file system root: send app links to the live demo instead */
  const APP = location.protocol === 'file:' ? 'https://vtrxapp.vercel.app/' : '/';
  if (APP !== '/') $$('a[href="/"]').forEach(a => a.href = APP);

  /* Intro screen (decided in the head script). The page's own entrance plays as it lifts away. */
  const root = document.documentElement, intro = $('#intro');
  const navLogo = $('.nav .logo');
  const ready = () => { if (root.classList.contains('ready')) return; root.classList.add('ready'); navLogo.classList.add('draw'); };
  if (root.classList.contains('has-intro') && intro) {
    const t = setTimeout(ready, 2500);
    const skip = () => { if (!root.classList.contains('has-intro') || root.classList.contains('intro-skipped')) return; root.classList.add('intro-skipped'); clearTimeout(t); setTimeout(ready, 250); };
    intro.addEventListener('click', skip);
    addEventListener('keydown', skip, { once: true });
    intro.addEventListener('animationend', e => { if (e.target === intro && e.animationName === 'introOut') root.classList.remove('has-intro', 'intro-skipped'); });
  } else requestAnimationFrame(() => requestAnimationFrame(ready));

  /* Footer logo draws itself when it scrolls into view */
  const footLogo = $('.footer .logo');
  if (footLogo) {
    if (reduce || !('IntersectionObserver' in window)) footLogo.classList.add('draw');
    else { const fo = new IntersectionObserver(es => { if (es[0].isIntersecting) { footLogo.classList.add('draw'); fo.disconnect(); } }, { threshold: .6 }); fo.observe(footLogo); }
  }

  /* ── Reveals ── */
  $$('[data-lines]>span').forEach(s => { const i = document.createElement('span'); i.innerHTML = s.innerHTML; s.innerHTML = ''; s.appendChild(i); });
  const targets = $$('[data-lines],[data-reveal],[data-img],[data-bubbles],.rings');
  if (reduce || !('IntersectionObserver' in window)) targets.forEach(t => t.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(t => io.observe(t));
  }

  /* Count the stat numbers up when they come into view */
  const counters = $$('.num');
  const countUp = el => {
    const node = el.firstChild, end = parseInt(node.textContent, 10), t0 = performance.now(), dur = 1200;
    const tick = t => { const p = Math.min(1, (t - t0) / dur); node.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    node.textContent = '0'; requestAnimationFrame(tick);
  };
  if (!reduce && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } }), { threshold: .6 });
    counters.forEach(c => cio.observe(c));
  }

  /* ── Nav: hides while scrolling down, comes back solid on the way up ── */
  const nav = $('#nav'), marquee = $('.marquee');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY, down = y > lastY;
    nav.classList.toggle('solid', y > 80);
    nav.classList.toggle('hide', down && y > 300 && !menuOpen());
    if (marquee && Math.abs(y - lastY) > 2) marquee.classList.toggle('rev', !down);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ── Parallax, desktop only ── */
  const par = $$('[data-parallax]'), cols = $$('[data-speed]'), slides = $$('[data-slide]'), mark = $('.hero-mark');
  let ticking = false;
  const frame = () => {
    ticking = false;
    if (!desktop.matches) { [...par, ...cols, ...slides].forEach(el => el.style.transform = ''); return; }
    const vh = innerHeight;
    par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax);
      el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
    });
    cols.forEach(el => {
      const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed) * 2).toFixed(1)}px,0)`;
    });
    slides.forEach(el => {
      const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh; /* about -1..1 */
      el.style.transform = `translate3d(${(p * 18 * -parseFloat(el.dataset.slide)).toFixed(2)}vw,0,0)`;
    });
    if (mark) mark.style.transform = `translate3d(${(-scrollY * .08).toFixed(1)}px,0,0)`;
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  if (!reduce) { addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); frame(); }

  /* ── Mobile menu ── */
  const mb = $('#menuBtn'), ms = $('#menuSheet');
  const menuOpen = () => ms.classList.contains('open');
  const setMenu = o => { ms.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'CLOSE' : 'MENU'; document.body.style.overflow = o ? 'hidden' : ''; if (o) nav.classList.remove('hide'); };
  mb.addEventListener('click', () => setMenu(!menuOpen()));
  $$('[data-close-menu]', ms).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ── Mood demo ── */
  const moodImg = $('#moodImg'), moodOut = $('#moodOut');
  $$('.mood').forEach(b => b.addEventListener('click', () => {
    $$('.mood').forEach(x => x.setAttribute('aria-pressed', x === b));
    moodOut.textContent = b.dataset.out;
    if (!moodImg || !moodImg.isConnected) return;
    const swap = () => { moodImg.src = b.dataset.img; moodImg.style.opacity = 1; };
    if (reduce) return swap();
    moodImg.style.opacity = 0; setTimeout(swap, 220);
  }));

  /* ── Live demo: load the real app inside the phone only when asked ── */
  const liveBtn = $('#liveBtn'), liveScreen = $('#liveScreen'), appCard = $('#appCard');
  liveBtn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = APP; f.title = 'VTRX live demo'; f.loading = 'eager';
    f.style.cssText = 'width:390px;height:844px;transform-origin:0 0;border-radius:0';
    appCard.classList.add('is-live');
    /* Same insets as the screenshots: 4% sides, 7.2% top, 2.8% bottom */
    const fit = () => {
      const W = liveScreen.clientWidth, H = liveScreen.clientHeight, L = W * .04, T = H * .072, s = (W - 2 * L) / 390;
      f.style.left = L + 'px'; f.style.top = T + 'px';
      f.style.transform = `scale(${s})`; f.style.height = ((H - T - H * .028) / s) + 'px';
    };
    liveScreen.innerHTML = ''; liveScreen.appendChild(f); fit(); addEventListener('resize', fit);
    /* The app's own "Exit demo" button would navigate this page away: cover it inside the frame */
    const guard = document.createElement('div');
    guard.style.cssText = 'position:absolute;top:7.2%;right:4%;width:22%;height:8%;z-index:2';
    guard.setAttribute('aria-hidden', 'true'); liveScreen.appendChild(guard);
    f.focus();
  });

  /* ── Rail: drag to scroll with a mouse ── */
  $$('.rail').forEach(rail => {
    let down = false, x0 = 0, s0 = 0, moved = false;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = rail.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) { moved = true; rail.classList.add('drag'); } rail.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { down = false; rail.classList.remove('drag'); });
    rail.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);
  });

  /* ── Discovery quiz: inline, step by step. Nothing is stored or sent. ── */
  const Q = [
    { k: 'goal', t: 'What is your main goal?', o: ['Build Muscle', 'Lose Weight', 'Get Toned', 'Improve Endurance', 'Improve Energy', 'Stay Active'] },
    { k: 'level', t: 'How much training experience do you have?', o: ['Beginner', 'Intermediate', 'Advanced', 'Professional'] },
    { k: 'place', t: 'Where do you prefer to train?', o: ['Home', 'Full Gym', 'Outdoors', 'Mix of both'] },
    { k: 'days', t: 'How many days a week can you train?', o: ['2 days', '3 days', '4 days', '5 days', '6 days', 'It varies'] },
    { k: 'help', t: 'What do you want the most help with?', o: ['A structured plan', 'Learning the exercises', 'Nutrition', 'Tracking progress', 'Staying consistent'] }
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
    'Nutrition': ['food', 'Recipes and meal planning', 'Calories and macros on every recipe, with complete meal plans on Premium.'],
    'Tracking progress': ['chart', 'Progress you can see', 'Workout history, personal records and weekly stats.'],
    'Staying consistent': ['flame', 'Streaks and milestones', 'Daily check-ins, streaks, badges and reminders.']
  };
  const HEAD = { 'Build Muscle': 'Build muscle, your way.', 'Lose Weight': 'Lose weight, your way.', 'Get Toned': 'Get toned, your way.', 'Improve Endurance': 'Go further, your way.', 'Improve Energy': 'More energy, your way.', 'Stay Active': 'Stay active, your way.' };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  const result = $('#result'), rBody = $('#resultBody');
  let opener = null;

  $$('[data-quiz]').forEach((card, n) => {
    let step = 0, ans = {};
    const render = (focus) => {
      const q = Q[step], id = `q${n}-${step}`, val = ans[q.k] || '';
      card.innerHTML = `<div class="quiz-anim">
        <div class="quiz-top"><span class="quiz-step">STEP ${step + 1}/${Q.length}</span><span class="quiz-bar" aria-hidden="true"><i style="width:${((step + 1) / Q.length) * 100}%"></i></span></div>
        <label class="quiz-q" for="${id}">${q.t}</label>
        <div class="quiz-row">
          <span class="quiz-sel"><select id="${id}"><option value="">Make a choice</option>${q.o.map(o => `<option${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></span>
          <button type="button" class="quiz-next"${val ? '' : ' disabled'}>${step === Q.length - 1 ? 'Result' : 'Next'} ${arrow}</button>
        </div>
        <div class="quiz-foot"><span>See how VTRX fits your goals</span>${step ? '<button type="button" class="quiz-back">Back</button>' : ''}</div>
      </div>`;
      const sel = $('select', card), next = $('.quiz-next', card), back = $('.quiz-back', card);
      sel.addEventListener('change', () => { ans[q.k] = sel.value; next.disabled = !sel.value; });
      next.addEventListener('click', () => {
        if (!ans[q.k]) return;
        if (step < Q.length - 1) { step++; render(true); }
        else { openResult(ans, next, () => { step = 0; ans = {}; render(true); }); }
      });
      back && back.addEventListener('click', () => { step--; render(true); });
      if (focus) sel.focus({ preventScroll: true });
    };
    render(false);
  });

  const openResult = (ans, from, restart) => {
    opener = from;
    const picks = [ans.help];
    if (ans.level === 'Beginner' && ans.help !== 'Learning the exercises') picks.push('Learning the exercises');
    if (ans.help !== 'Tracking progress') picks.push('Tracking progress');
    const cards = picks.map(p => { const [ic, b, s] = FEATURES[p]; return `<div class="r-card"><span class="ic">${ICON[ic]}</span><div><b>${b}</b><span>${s}</span></div></div>`; });
    cards.push(`<div class="r-card"><span class="ic">${ICON.mood}</span><div><b>Sessions that fit your day</b><span>A quick mood check-in adjusts today's workout to your energy.</span></div></div>`);
    rBody.innerHTML = `<span class="r-step">YOUR STARTING POINT</span>
      <h2 class="r-title" id="rTitle">${HEAD[ans.goal]}</h2>
      <div class="r-summary">${[ans.goal, ans.level, ans.place, ans.days === 'It varies' ? 'Flexible schedule' : ans.days + ' a week'].map(x => `<span>${esc(x)}</span>`).join('')}</div>
      <div class="r-cards">${cards.join('')}</div>
      <p class="r-note">When you create your account, VTRX asks about your goal, level, equipment and schedule, then builds your training plan from your answers. Nothing you chose here is saved or sent anywhere.</p>
      <div class="r-actions"><a href="${APP}" class="pill pill-solid">Get started ${arrow}</a><button type="button" class="quiz-back" id="rRestart">Start again</button></div>`;
    $('#rRestart').addEventListener('click', () => { closeResult(false); restart(); });
    result.classList.add('open'); result.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    setTimeout(() => $('.pill', rBody).focus(), 60);
  };
  const closeResult = (refocus = true) => {
    result.classList.remove('open'); result.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    if (refocus && opener && opener.isConnected) opener.focus();
  };
  $('#resultClose').addEventListener('click', () => closeResult());
  result.addEventListener('click', e => { if (e.target === result) closeResult(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (result.classList.contains('open')) closeResult(); else if (menuOpen()) setMenu(false); }
    if (e.key === 'Tab' && result.classList.contains('open')) {
      const f = $$('button,a[href]', result); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
