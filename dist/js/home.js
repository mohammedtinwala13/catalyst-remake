/*
 * CATALYST landing page.
 * Goal: someone who has never heard of CATALYST understands what it does within 30 seconds, and can join from the first screen.
 * Structure: hero (what it is + Join now) -> founders / students / investors -> how it works -> what is open now -> join.
 * Sample startups and roles come from seed-data.js and are labelled as examples. No stock or generated imagery.
 */
(function () {
  'use strict';
  const App = window.CatalystApp, seed = window.CatalystSeed;
  const esc = App.util.esc;
  const kw = (t) => `<strong class="kw">${t}</strong>`;
  const byId = (list, id) => list.find((x) => x.id === id);

  /* Sections shown in the jump bar. Each id exists on the page below. */
  const SECTIONS = [['founders', 'Founders'], ['students', 'Students'], ['investors', 'Investors'], ['how-it-works', 'How it works'], ['open-now', 'Open now']];

  function jumpBar() {
    return `<nav class="jump" aria-label="Jump to a section"><div class="container jump-inner"><span class="jump-label">Jump to</span><ul>${SECTIONS.map(([id, label]) => `<li><a href="#${id}" data-jump="${id}">${label}</a></li>`).join('')}</ul></div></nav>`;
  }

  /* One diagram that says the whole product: three kinds of people connect to a startup. */
  function hubDiagram() {
    const node = (y, title, lines) => `<g class="hub-node" transform="translate(0 ${y})"><rect width="214" height="${28 + lines.length * 17 + 12}" rx="6"/><text class="hub-title" x="16" y="26">${title}</text>${lines.map((l, i) => `<text class="hub-sub" x="16" y="${46 + i * 17}">${l}</text>`).join('')}</g>`;
    return `<svg class="hub" viewBox="0 0 520 380" role="img" aria-labelledby="hub-t hub-d" focusable="false">
      <title id="hub-t">How CATALYST connects people to startups</title>
      <desc id="hub-d">Co-founders match with a startup. Students join it through internships, freelance projects and competitions. Investors fund startups that need investment.</desc>
      <defs><linearGradient id="hub-grad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--catalyst-blue)"/><stop offset="1" stop-color="var(--catalyst-violet)"/></linearGradient></defs>
      <g class="hub-links" fill="none" stroke="url(#hub-grad)" stroke-width="2" stroke-linecap="round">
        <path pathLength="1" d="M214 49 C 290 49, 290 190, 346 190"/>
        <path pathLength="1" d="M214 168 C 270 168, 290 190, 346 190"/>
        <path pathLength="1" d="M214 304 C 290 304, 290 190, 346 190"/>
      </g>
      ${node(10, 'Co-founders', ['Match and build', 'a startup together'])}
      ${node(120, 'Students', ['Internships, freelance', 'projects, competitions'])}
      ${node(256, 'Investors', ['Fund startups that', 'need investment'])}
      <g class="hub-center" transform="translate(346 142)"><rect width="168" height="96" rx="8"/><text class="hub-center-title" x="84" y="54" text-anchor="middle">Startup</text></g>
    </svg>`;
  }

  function hero() {
    const role = (id, name, text) => `<li><a class="role-link" href="register.html?role=${id}"><span class="role-name">${name}</span><span class="role-text">${text}</span><span class="role-go" aria-hidden="true"></span><span class="sr-only">Join as a ${name.toLowerCase().replace(/s$/, '')}</span></a></li>`;
    return `<section class="hero" id="top" aria-labelledby="hero-title"><div class="container hero-grid">
      <div class="hero-copy">
        <h1 id="hero-title"><span>Find co-founders.</span> <span>Join startups.</span> <span>Fund ideas.</span></h1>
        <p class="hero-lede">CATALYST is a ${kw('startup network')} that brings founders, students and investors together.</p>
        <div class="hero-actions"><a class="btn btn-lg btn-join" href="register.html">Join now</a><a class="btn btn-lg secondary" href="login.html">Log in</a></div>
        <ul class="hero-roles" aria-label="What CATALYST offers each group">
          ${role('founder', 'Founders', `Get matched with a ${kw('co-founder')}. Hire ${kw('interns and freelancers')}.`)}
          ${role('student', 'Students', `Get ${kw('internships')}, ${kw('freelance projects')} and ${kw('competitions')} at real startups.`)}
          ${role('investor', 'Investors', `Find ${kw('startups that need funding')} and back them.`)}
        </ul>
      </div>
      <div class="hero-art">${hubDiagram()}</div>
    </div></section>`;
  }

  function audience() {
    const row = (id, name, who, points, cta, role) => `<article class="aud" id="${id}" tabindex="-1" aria-labelledby="${id}-h">
      <div class="aud-head"><h3 id="${id}-h">${name}</h3><p>${who}</p></div>
      <ul class="points">${points.map((p) => `<li>${p}</li>`).join('')}</ul>
      <a class="btn aud-cta" href="register.html?role=${role}">${cta}</a></article>`;
    return `<section class="block" id="what-we-do" aria-labelledby="what-h"><div class="container">
      <div class="block-head"><h2 id="what-h">What you can do on CATALYST</h2></div>
      <div class="aud-list">
        ${row('founders', 'Founders', 'You have a startup or an idea.', [
          `Get matched with a ${kw('co-founder')} who fills your skill gaps`,
          `Hire ${kw('interns')} and ${kw('freelancers')} for real work`,
          `Run a ${kw('competition')} to find talent`,
          `Be found by ${kw('investors')} when you need funding`
        ], 'Join as a founder', 'founder')}
        ${row('students', 'Students', 'You want real startup experience.', [
          `Apply for ${kw('internships')} at early-stage startups`,
          `Take ${kw('freelance projects')} that fit around classes`,
          `Enter ${kw('competitions')} set by real startups`,
          `Meet a ${kw('co-founder')} if you want to start something`
        ], 'Join as a student', 'student')}
        ${row('investors', 'Investors', 'You back early-stage startups.', [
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
      <div class="block-head"><h2 id="how-h">How it works</h2></div>
      <ol class="steps">${steps.map(([h, d], i) => `<li><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${d}</p></li>`).join('')}</ol>
      <p class="steps-cta"><a class="btn btn-lg btn-join" href="register.html">Join now</a></p>
    </div></section>`;
  }

  function openNow() {
    const order = ['Co-founder', 'Internship', 'Freelance', 'Competition'];
    const opps = order.map((t) => seed.opportunities.find((o) => o.type === t)).filter(Boolean);
    const oppRow = (o) => { const st = byId(seed.startups, o.startupId); return `<li><a class="row-link" href="opportunity-details.html?id=${encodeURIComponent(o.id)}"><span class="row-type">${esc(o.type)}</span><span class="row-main"><strong>${esc(o.title)}</strong><span>${esc(st.name)} · ${esc(o.city)} · ${esc(o.mode)}</span></span><span class="row-go" aria-hidden="true"></span></a></li>`; };
    const startups = seed.startups.slice(0, 4);
    const stRow = (s) => `<li><a class="row-link" href="startup-details.html?id=${encodeURIComponent(s.id)}"><span class="row-type">${esc(s.industry)}</span><span class="row-main"><strong>${esc(s.name)}</strong><span>${esc(s.desc)}</span></span><span class="row-go" aria-hidden="true"></span></a></li>`;
    return `<section class="block" id="open-now" tabindex="-1" aria-labelledby="open-h"><div class="container">
      <div class="block-head"><h2 id="open-h">What’s open right now</h2><p>Sample listings, so you can see what CATALYST looks like inside.</p></div>
      <div class="open-grid">
        <div><h3 class="open-title">Roles and projects</h3><ul class="rows">${opps.map(oppRow).join('')}</ul><a class="text-link" href="opportunities.html">See all opportunities</a></div>
        <div><h3 class="open-title">Startups</h3><ul class="rows">${startups.map(stRow).join('')}</ul><a class="text-link" href="startups.html">See all startups</a></div>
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

  App.homeHtml = () => `<div class="home">${jumpBar()}${hero()}${audience()}${how()}${openNow()}${join()}</div>`;

  App.pages.home = {
    title: 'Find co-founders. Join startups. Fund ideas.', access: 'public', instant: true,
    render: async () => App.homeHtml(),
    bind: () => initHome()
  };

  function initHome() {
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
      setCurrent(a.dataset.jump);
      requestAnimationFrame(() => t.focus({ preventScroll: true }));
    });
    const hero = document.getElementById('top');
    let current = '';
    const pick = () => {
      const line = window.innerHeight * 0.4; let found = '';
      targets.forEach((t) => { if (t && t.getBoundingClientRect().top <= line) found = t.id; });
      if (hero.getBoundingClientRect().bottom > line) found = '';
      if (found !== current) { current = found; setCurrent(found); }
    };
    let queued = false;
    addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; pick(); }); }, { passive: true });
    pick();
  }
})();
