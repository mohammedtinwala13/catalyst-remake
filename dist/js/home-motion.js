/*
 * CATALYST homepage, animated version. Replaces js/home.js on index.html only.
 * Same content, routes and sample data; the header, footer, theme and sign-in state still come from app-core.js.
 * Needs js/shape-data.js and js/particle-story.js to be loaded first.
 */
(function () {
  'use strict';
  const App = window.CatalystApp, seed = window.CatalystSeed, Story = window.CatalystStory;
  const esc = App.util.esc;
  const kw = (t) => `<strong class="kw">${t}</strong>`;
  const byId = (list, id) => list.find((x) => x.id === id);

  /* Sections shown in the jump bar. Each id exists on the page below. */
  const SECTIONS = [['founders', 'Founders'], ['students', 'Students'], ['investors', 'Investors'], ['how-it-works', 'How it works'], ['open-now', 'Open now']];
  const TYPES = ['Co-founder', 'Internship', 'Freelance', 'Competition'];

  function jumpBar() {
    return `<nav class="jump" aria-label="Jump to a section"><div class="container jump-inner"><span class="jump-label">Jump to</span><ul>${SECTIONS.map(([id, label]) => `<li><a href="#${id}" data-jump="${id}">${label}</a></li>`).join('')}</ul></div></nav>`;
  }

  /* ---------- the scroll story ---------- */
  function story() {
    const chapter = (id, side, title, text, href, link) => `<section class="chapter chapter--${side}" aria-labelledby="${id}-h"><div class="container"><div class="chapter-copy">
      <h2 id="${id}-h">${title}</h2><p>${text}</p><a class="text-link" href="${href}">${link}</a></div></div></section>`;

    return `<div class="hero story">
      <div class="story-stage">
        <div class="story-glow" aria-hidden="true"></div>
        <canvas class="story-canvas" aria-hidden="true"></canvas>
        <div class="story-mark" aria-hidden="true"><svg viewBox="150 110 220 160"><path d="${Story.MARK_PATH}" fill="currentColor"/></svg></div>
        <ul class="story-nodes" aria-hidden="true"><li>Founder</li><li>Student</li><li>Investor</li></ul>
        <p class="story-hint" aria-hidden="true">Scroll to connect</p>
        <button type="button" class="story-pause" aria-pressed="false">Pause motion</button>
      </div>
      <div class="story-chapters">
        <section class="chapter chapter--intro" id="top" aria-labelledby="hero-title"><div class="container"><div class="chapter-copy">
          <h1 id="hero-title"><span>Find co-founders. Join startups.</span> <span>Fund ideas.</span></h1>
          <p class="hero-lede">CATALYST is a ${kw('startup network')}. Find a ${kw('co-founder')}, get ${kw('internships')}, ${kw('freelance projects')} and ${kw('competitions')}, or back ${kw('startups that need funding')}.</p>
          <div class="hero-actions"><a class="btn btn-lg btn-join" href="register.html">Join now</a><a class="btn btn-lg secondary" href="login.html">Log in</a></div>
        </div></div></section>
        ${chapter('connect', 'right', 'No startup is built alone.', 'Founders find co-founders. Students join through internships, freelance projects and competitions. Investors back the ones that need funding.', 'startups.html', 'Browse startups')}
        ${chapter('lift', 'left', 'The right people get it off the ground.', 'Post a role or apply to one, review applicants, and start building with the people you pick.', 'opportunities.html', 'See open roles')}
        <section class="chapter chapter--finale" aria-labelledby="finale-h"><div class="container"><div class="chapter-copy">
          <svg class="finale-mark" viewBox="150 110 220 160" aria-hidden="true"><path d="${Story.MARK_PATH}" fill="currentColor"/></svg>
          <h2 id="finale-h">CATALYST is where they meet.</h2>
          <p class="tagline">PEOPLE • IDEAS • CAPITAL • GROWTH</p>
          <a class="btn btn-lg btn-join" href="register.html">Join CATALYST</a>
        </div></div></section>
      </div>
    </div>`;
  }

  /* ---------- the rest of the page ---------- */
  function audience() {
    const col = (id, name, who, points, cta, role) => `<article class="aud" id="${id}" tabindex="-1" aria-labelledby="${id}-h">
      <div class="aud-head"><h3 id="${id}-h">${name}</h3><p>${who}</p></div>
      <ul class="points">${points.map((p) => `<li>${p}</li>`).join('')}</ul>
      <a class="btn aud-cta" href="register.html?role=${role}">${cta}</a></article>`;
    return `<section class="block" id="what-we-do" aria-labelledby="what-h"><div class="container">
      <div class="block-head reveal"><h2 id="what-h">What you can do on CATALYST</h2></div>
      <div class="aud-list reveal">
        ${col('founders', 'Founders', 'You have a startup or an idea.', [
          `Get matched with a ${kw('co-founder')} who fills your skill gaps`,
          `Hire ${kw('interns')} and ${kw('freelancers')} for real work`,
          `Run a ${kw('competition')} to find talent`,
          `Be found by ${kw('investors')} when you need funding`
        ], 'Join as a founder', 'founder')}
        ${col('students', 'Students', 'You want real startup experience.', [
          `Apply for ${kw('internships')} at early-stage startups`,
          `Take ${kw('freelance projects')} that fit around classes`,
          `Enter ${kw('competitions')} set by real startups`,
          `Meet a ${kw('co-founder')} if you want to start something`
        ], 'Join as a student', 'student')}
        ${col('investors', 'Investors', 'You back early-stage startups.', [
          `Browse ${kw('early-stage startups')} by sector, stage and city`,
          `Find startups that ${kw('need investment')}`,
          `Meet the ${kw('founders')} behind them`
        ], 'Join as an investor', 'investor')}
      </div></div></section>`;
  }

  function how() {
    const steps = [
      ['Join', `Pick ${kw('student')}, ${kw('founder')} or ${kw('investor')} and add a short profile.`],
      ['Find your match', `Browse ${kw('startups')} and ${kw('open roles')}, or post your own.`],
      ['Start building', `Apply, review applicants and ${kw('connect')} with the people you pick.`]
    ];
    return `<section class="block block--alt" id="how-it-works" tabindex="-1" aria-labelledby="how-h"><div class="container">
      <div class="block-head reveal"><h2 id="how-h">How it works</h2></div>
      <ol class="steps reveal">${steps.map(([h, d], i) => `<li><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${d}</p></li>`).join('')}</ol>
      <p class="steps-cta"><a class="btn btn-lg btn-join" href="register.html">Join now</a></p>
    </div></section>`;
  }

  function oppRows(type) {
    const list = type ? seed.opportunities.filter((o) => o.type === type) : TYPES.map((t) => seed.opportunities.find((o) => o.type === t)).filter(Boolean);
    return list.map((o) => {
      const st = byId(seed.startups, o.startupId);
      return `<li><a class="row-link" href="opportunity-details.html?id=${encodeURIComponent(o.id)}"><span class="row-type">${esc(o.type)}</span><span class="row-main"><strong>${esc(o.title)}</strong><span>${esc(st.name)} · ${esc(o.city)} · ${esc(o.mode)}</span></span><span class="row-go" aria-hidden="true"></span></a></li>`;
    }).join('');
  }

  function openNow() {
    const stRow = (s) => `<li><a class="row-link" href="startup-details.html?id=${encodeURIComponent(s.id)}"><span class="row-type">${esc(s.industry)}</span><span class="row-main"><strong>${esc(s.name)}</strong><span>${esc(s.desc)}</span></span><span class="row-go" aria-hidden="true"></span></a></li>`;
    const chip = (value, label, on) => `<button type="button" class="chip" data-type="${value}" aria-pressed="${on}">${label}</button>`;
    return `<section class="block" id="open-now" tabindex="-1" aria-labelledby="open-h"><div class="container">
      <div class="block-head reveal"><h2 id="open-h">What’s open right now</h2><p>Sample listings, so you can see what CATALYST looks like inside.</p></div>
      <div class="open-grid">
        <div><h3 class="open-title">Roles and projects</h3>
          <div class="chips" role="group" aria-label="Show a type of opportunity">${chip('', 'One of each', true)}${TYPES.map((t) => chip(t, t, false)).join('')}</div>
          <ul class="rows" data-opps aria-live="polite">${oppRows('')}</ul><a class="text-link" href="opportunities.html">See all opportunities</a></div>
        <div><h3 class="open-title">Startups</h3><ul class="rows">${seed.startups.slice(0, 4).map(stRow).join('')}</ul><a class="text-link" href="startups.html">See all startups</a></div>
      </div></div></section>`;
  }

  function join() {
    return `<section class="join" id="join" aria-labelledby="join-h"><div class="container join-inner">
      <h2 id="join-h">Ready to build something?</h2>
      <p>Pick how you want to join. It takes a few minutes.</p>
      <div class="join-actions"><a class="btn btn-lg btn-join" href="register.html?role=student">Join as a student</a><a class="btn btn-lg secondary" href="register.html?role=founder">Join as a founder</a><a class="btn btn-lg secondary" href="register.html?role=investor">Join as an investor</a></div>
      <p class="join-login">Already a member? <a class="text-link" href="login.html">Log in</a></p>
    </div></section>`;
  }

  App.homeHtml = () => `<div class="home">${story()}${jumpBar()}${audience()}${how()}${openNow()}${join()}</div>`;

  App.pages.home = {
    title: 'Find co-founders. Join startups. Fund ideas.', access: 'public', instant: true,
    render: async () => App.homeHtml(),
    bind: () => initHome()
  };

  function initHome() {
    Story.mount(document.querySelector('.story'));

    const links = [...document.querySelectorAll('.jump a')];
    const targets = SECTIONS.map(([id]) => document.getElementById(id));
    const setCurrent = (id) => links.forEach((a) => {
      const on = a.dataset.jump === id;
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      if (on) { const bar = a.closest('ul'); if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2 }); }
    });
    // Move focus to the section when a jump link is used, so keyboard and screen-reader users land there too.
    document.querySelector('.jump').addEventListener('click', (e) => {
      const a = e.target.closest('a[data-jump]'); if (!a) return;
      const t = document.getElementById(a.dataset.jump); if (!t) return;
      current = chosen = a.dataset.jump;
      setCurrent(current);
      requestAnimationFrame(() => t.focus({ preventScroll: true }));
    });
    const hero = document.querySelector('.story');
    let current = '', chosen = '';
    const pick = () => {
      const line = window.innerHeight * 0.4; let found = '', foundTop = -Infinity;
      // Side-by-side columns share a top edge: keep the one last jumped to, else the first.
      targets.forEach((t) => {
        if (!t) return;
        const top = t.getBoundingClientRect().top;
        if (top <= line && (top > foundTop + 1 || (t.id === chosen && top > foundTop - 1))) { found = t.id; foundTop = top; }
      });
      if (hero.getBoundingClientRect().bottom > line) found = '';
      if (found !== current) { current = found; setCurrent(found); }
    };
    let queued = false;
    addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; pick(); }); }, { passive: true });
    pick();

    const chips = [...document.querySelectorAll('.chip')], list = document.querySelector('[data-opps]');
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      list.innerHTML = oppRows(c.dataset.type);
    }));

    // Content is visible by default; the entrance is only added where it can safely run.
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -12% 0px' });
      document.querySelectorAll('.reveal').forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('will-reveal'); io.observe(el); }
      });
    }
  }
})();
