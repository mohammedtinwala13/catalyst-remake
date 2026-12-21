/*
 * CATALYST discovery pages: startups, opportunities, founder profiles, applying, unified search.
 */
(function () {
  'use strict';
  const App = window.CatalystApp, store = window.CatalystStore, seed = window.CatalystSeed;
  const { $, $$, esc, qs, fmtDate, initials, plural } = App.util;
  const ui = App.ui;
  const { field, checkbox, validate, handleSubmitError, busy, V, statusChip, emptyState, pageHead } = ui;

  /* ------------------------------------------------------------ shared cards */
  const tags = (arr) => (arr && arr.length ? `<ul class="tag-list" aria-label="Skills">${arr.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '');
  const startupCard = (s) => `<article class="card item-card">
    <div class="item-top"><span class="monogram" aria-hidden="true">${esc(s.name[0])}</span><span class="tag">${esc(s.industry)}</span></div>
    <h3><a class="stretched" href="startup-details.html?id=${encodeURIComponent(s.id)}">${esc(s.name)}</a></h3>
    <p class="item-desc">${esc(s.desc)}</p>
    <p class="item-meta">${esc(s.stage)} · ${esc(s.city)}</p>
    <p class="item-foot">${s.openRoles ? `<span class="pill pill--accent">${plural(s.openRoles, 'open role')}</span>` : '<span class="muted">No open roles right now</span>'}</p></article>`;
  const oppCard = (o, applied) => `<article class="card item-card">
    <div class="item-top"><span class="tag ${o.type === 'Co-founder' ? 'tag--violet' : ''}">${esc(o.type)}</span>${applied ? `<span class="pill pill--ok"><span aria-hidden="true">✓</span> Applied</span>` : ''}</div>
    <h3><a class="stretched" href="opportunity-details.html?id=${encodeURIComponent(o.id)}">${esc(o.title)}</a></h3>
    <p class="item-meta"><a href="startup-details.html?id=${encodeURIComponent(o.startupId)}">${esc(o.startupName)}</a> · ${esc(o.city || 'Location flexible')} · ${esc(o.mode)}</p>
    <p class="item-meta">${esc(o.comp)} · ${esc(o.duration)}</p>${tags(o.skills)}</article>`;
  const notFound = (what, backHref, backLabel) => `${pageHead({ eyebrow: 'Not found', title: `We couldn’t find that ${what}` })}<section class="container section">${emptyState(`That ${what} isn’t available`, 'It may have been removed, closed or the link may be out of date.', `<a class="btn" href="${backHref}">${backLabel}</a>`)}</section>`;
  App.ui.startupCard = startupCard; App.ui.oppCard = oppCard; App.ui.tags = tags;

  // Only touch the DOM when the markup really changed (a blur-triggered re-render can swallow a click on a button inside the results).
  const setHtml = (el, html) => { if (el.__html !== html) { el.innerHTML = html; el.__html = html; } };
  const match = (hay, q) => !q || hay.toLowerCase().includes(q.toLowerCase());
  function syncUrl(params) {
    const u = new URL(location.href); u.search = '';
    Object.entries(params).forEach(([k, v]) => { if (v && v !== 'All') u.searchParams.set(k, v); });
    history.replaceState({}, '', u);
  }
  const select = (id, label, options, value) => field({ id, label, options: [['', 'Any'], ...options.map((o) => [o, o])], value, plain: true });

  /* ------------------------------------------------------------ startups */
  App.pages.startups = (() => {
    let all = [];
    return {
      title: 'Explore startups', nav: 'startups.html',
      render: async () => {
        all = await store.listStartups(); const p = qs();
        const cities = [...new Set(all.map((s) => s.city))].sort();
        const industries = ['All', ...seed.industries.filter((i) => all.some((s) => s.industry === i))];
        const cur = p.get('industry') || 'All';
        return `${pageHead({ eyebrow: 'Startup discovery', title: 'Meet the teams turning ideas into action.', lede: 'Search and filter startups by industry, stage and city. Open a profile to meet the founders and see where they need help.' })}
        <section class="container section"><form class="toolbar" role="search" data-filters aria-label="Filter startups">
          ${field({ id: 'q', name: 'q', label: 'Search', type: 'search', value: p.get('q') || '', placeholder: 'Name, idea or city', plain: true })}
          ${select('stage', 'Stage', seed.stages, p.get('stage') || '').replace('name="stage"', 'name="stage"')}
          ${select('city', 'City', cities, p.get('city') || '')}
          ${checkbox({ id: 'hiring', name: 'hiring', label: 'Has open roles', checked: p.get('hiring') === '1' })}
          <div class="chip-row full" role="group" aria-label="Industry">${industries.map((i) => `<button type="button" class="chip" data-industry="${esc(i)}" aria-pressed="${i === cur}">${esc(i)}</button>`).join('')}</div>
          <input type="hidden" name="industry" value="${esc(cur)}">
        </form>
        <p class="results-count" role="status" aria-live="polite" data-count></p><div class="card-grid" data-results></div>
        <p class="notice notice--sample">Most startups here are fictional examples. Startups created by accounts in this browser appear alongside them.</p></section>`;
      },
      bind: (root) => {
        const form = $('[data-filters]', root), out = $('[data-results]', root), count = $('[data-count]', root);
        const run = () => {
          const d = { q: form.q.value.trim(), stage: form.stage.value, city: form.city.value, hiring: form.hiring.checked ? '1' : '', industry: form.industry.value };
          const list = all.filter((s) => (d.industry === 'All' || s.industry === d.industry) && (!d.stage || s.stage === d.stage) && (!d.city || s.city === d.city) && (!d.hiring || s.openRoles > 0) && match([s.name, s.desc, s.industry, s.city, s.model, s.stage].join(' '), d.q));
          setHtml(out, list.length ? list.map(startupCard).join('') : emptyState('No startups match those filters', 'Try a different search or clear the filters to see everything.', '<button type="button" class="btn secondary" data-clear>Clear filters</button>'));
          count.textContent = `${plural(list.length, 'startup')} found`;
          syncUrl(d);
        };
        form.addEventListener('submit', (e) => e.preventDefault());
        form.addEventListener('input', run); form.addEventListener('change', run);
        $$('[data-industry]', form).forEach((b) => b.addEventListener('click', () => { form.industry.value = b.dataset.industry; $$('[data-industry]', form).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); run(); }));
        root.addEventListener('click', (e) => { if (e.target.matches('[data-clear]')) { form.reset(); form.industry.value = 'All'; $$('[data-industry]', form).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.industry === 'All'))); form.q.focus(); run(); } });
        run();
      }
    };
  })();

  /* ------------------------------------------------------------ startup detail */
  App.pages['startup-details'] = {
    title: 'Startup profile', nav: 'startups.html',
    render: async () => {
      const s = await store.getStartup(qs().get('id') || qs().get('name'));
      if (!s) return notFound('startup', 'startups.html', 'Browse startups');
      document.title = `${s.name} — CATALYST`;
      const founders = s.founders.map((f) => `<li><a class="person" href="founder-profile.html?id=${encodeURIComponent(f.id)}"><span class="avatar-lg" aria-hidden="true">${esc(initials(f.name))}</span><span><strong>${esc(f.name)}</strong><small>${esc(f.roleTitle || 'Founder')} · ${esc(f.city || '')}</small></span></a></li>`).join('');
      const opps = s.opportunities.filter((o) => o.status === 'open');
      return `${pageHead({
        eyebrow: `${s.industry} · ${s.city}`, title: esc(s.name), lede: esc(s.desc),
        actions: s.isOwner ? '<a class="btn secondary" href="my-startup.html">Edit startup profile</a>' : ''
      })}
      <section class="container section detail-grid"><div class="detail-main">
        <div class="pill-row"><span class="pill">${esc(s.stage)}</span>${s.model ? `<span class="pill">${esc(s.model)}</span>` : ''}${s.sample ? '<span class="pill pill--sample">Sample startup</span>' : ''}${s.isOwner && s.listed === false ? '<span class="pill pill--warn">Hidden from discovery</span>' : ''}</div>
        <h2>About</h2><p class="prose">${esc(s.about || s.desc)}</p>
        ${s.traction ? `<h2>Traction</h2><p class="prose">${esc(s.traction)}</p>` : ''}
        ${s.website ? `<p><a class="text-link" href="${esc(s.website)}" target="_blank" rel="noopener noreferrer">Visit website ↗</a></p>` : ''}
        <h2>Open opportunities</h2>
        ${opps.length ? `<div class="card-grid card-grid--2">${opps.map((o) => oppCard(o)).join('')}</div>` : emptyState('No open roles right now', 'Check back soon, or explore other startups.', '<a class="btn secondary" href="opportunities.html">Browse all opportunities</a>')}
        ${s.sample ? ui.sampleNote('This is a fictional sample startup used to show how CATALYST works.') : ''}</div>
        <aside class="detail-side card"><h2>Founders</h2><ul class="people-list">${founders || '<li class="muted">No founder profile yet.</li>'}</ul><p class="field-help">Contact details stay private. Apply to an open role to get in touch.</p></aside></section>`;
    }
  };

  /* ------------------------------------------------------------ founder profile */
  App.pages['founder-profile'] = {
    title: 'Founder profile', nav: 'startups.html',
    render: async () => {
      const f = await store.getFounder(qs().get('id') || qs().get('name'));
      if (!f) return notFound('founder profile', 'startups.html', 'Browse startups');
      document.title = `${f.name} — CATALYST`;
      return `${pageHead({ eyebrow: 'Founder', title: esc(f.name), lede: `${esc(f.roleTitle || 'Founder')}${f.startup ? ` at <a class="text-link" href="startup-details.html?id=${encodeURIComponent(f.startup.id)}">${esc(f.startup.name)}</a>` : ''}${f.city ? ` · ${esc(f.city)}` : ''}` })}
      <section class="container section detail-grid"><div class="detail-main">
        <h2>About</h2><p class="prose">${esc(f.bio || 'This founder hasn’t added a bio yet.')}</p>
        ${f.skills && f.skills.length ? `<h2>Skills and interests</h2>${tags(f.skills)}` : ''}
        <h2>Open opportunities</h2>${f.opportunities.length ? `<div class="card-grid card-grid--2">${f.opportunities.map((o) => oppCard(o)).join('')}</div>` : emptyState('No open roles right now', 'This founder isn’t hiring at the moment.')}
        ${f.sample ? ui.sampleNote('This is a fictional sample profile.') : ''}</div>
        <aside class="detail-side card"><h2>Contact</h2><p class="prose">Founders’ contact details are private. Students can reach a team by applying to one of its open opportunities.</p>${f.startup ? `<a class="btn secondary" href="startup-details.html?id=${encodeURIComponent(f.startup.id)}">View ${esc(f.startup.name)}</a>` : ''}</aside></section>`;
    }
  };

  /* ------------------------------------------------------------ opportunities */
  App.pages.opportunities = (() => {
    let all = [], applied = new Set();
    return {
      title: 'Opportunities', nav: 'opportunities.html',
      render: async () => {
        all = await store.listOpportunities(); applied = new Set();
        if (store.user && store.user.role === 'student') (await store.listMyApplications()).filter((a) => a.status !== 'Withdrawn').forEach((a) => applied.add(a.oppId));
        const p = qs(), cities = [...new Set(all.map((o) => o.city).filter(Boolean))].sort(), cur = p.get('type') || 'All';
        return `${pageHead({ eyebrow: 'Opportunities', title: 'Find the next place to learn, contribute and grow.', lede: 'Browse internships, freelance projects, competitions and co-founder roles from early-stage startups.' })}
        <section class="container section"><form class="toolbar" role="search" data-filters aria-label="Filter opportunities">
          ${field({ id: 'q', name: 'q', label: 'Search', type: 'search', value: p.get('q') || '', placeholder: 'Role, skill, startup or city', plain: true })}
          ${select('mode', 'Work mode', seed.modes, p.get('mode') || '')}
          ${select('city', 'City', cities, p.get('city') || '')}
          <div class="chip-row full" role="group" aria-label="Opportunity type">${['All', ...seed.opportunityTypes].map((t) => `<button type="button" class="chip" data-type="${t}" aria-pressed="${t === cur}">${t === 'All' ? 'All types' : t}</button>`).join('')}</div>
          <input type="hidden" name="type" value="${esc(cur)}">
        </form>
        <p class="results-count" role="status" aria-live="polite" data-count></p><div class="card-grid" data-results></div>
        <p class="notice notice--sample">Most listings are fictional examples. ${store.user ? '' : 'Log in as a student to apply.'}</p></section>`;
      },
      bind: (root) => {
        const form = $('[data-filters]', root), out = $('[data-results]', root), count = $('[data-count]', root);
        const run = () => {
          const d = { q: form.q.value.trim(), mode: form.mode.value, city: form.city.value, type: form.type.value };
          const list = all.filter((o) => (d.type === 'All' || o.type === d.type) && (!d.mode || o.mode === d.mode) && (!d.city || o.city === d.city) && match([o.title, o.startupName, o.city, o.desc, o.skills.join(' ')].join(' '), d.q));
          setHtml(out, list.length ? list.map((o) => oppCard(o, applied.has(o.id))).join('') : emptyState('No opportunities match those filters', 'Try a different search or clear the filters.', '<button type="button" class="btn secondary" data-clear>Clear filters</button>'));
          count.textContent = `${plural(list.length, 'opportunity', 'opportunities')} found`; syncUrl(d);
        };
        form.addEventListener('submit', (e) => e.preventDefault());
        form.addEventListener('input', run); form.addEventListener('change', run);
        $$('[data-type]', form).forEach((b) => b.addEventListener('click', () => { form.type.value = b.dataset.type; $$('[data-type]', form).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); run(); }));
        root.addEventListener('click', (e) => { if (e.target.matches('[data-clear]')) { form.reset(); form.type.value = 'All'; $$('[data-type]', form).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.type === 'All'))); form.q.focus(); run(); } });
        run();
      }
    };
  })();

  /* ------------------------------------------------------------ opportunity detail + apply */
  function applyPanel(o) {
    const u = store.user, next = encodeURIComponent('opportunity-details.html?id=' + o.id);
    const a = o.application;
    if (o.status !== 'open' && !a) return `<p class="notice">This opportunity is closed.</p>`;
    if (!u) return `<p class="prose">Log in or create a student account to apply.</p><div class="stack"><a class="btn" href="login.html?next=${next}">Log in to apply</a><a class="btn secondary" href="register.html?role=student">Create a student account</a></div>`;
    if (u.role === 'founder') return o.isOwner
      ? `<p class="prose"><strong>${plural(o.applicantCount || 0, 'applicant')}</strong> so far.</p><div class="stack"><a class="btn" href="applicants.html?opp=${encodeURIComponent(o.id)}">Review applicants</a><a class="btn secondary" href="manage-opportunities.html">Manage opportunities</a></div>`
      : '<p class="notice">Founder accounts can’t apply to opportunities. Log in with a student account to apply.</p>';
    if (a && a.status !== 'Withdrawn') return `<p class="prose">You applied on ${fmtDate(a.createdAt)}.</p><p>${statusChip(a.status)}</p><div class="stack"><a class="btn secondary" href="applications.html">Track your applications</a>${store.ACTIVE_STATUSES.includes(a.status) ? '<button type="button" class="btn quiet danger-text" data-withdraw>Withdraw application</button>' : ''}</div>`;
    return `${a ? '<p class="notice">You withdrew a previous application. You can apply again.</p>' : ''}<button type="button" class="btn" data-apply>Apply to this opportunity</button><p class="field-help">You’ll write a short note to the team. Your email is only shared if you choose to.</p>`;
  }
  async function openApply(o, done) {
    const u = store.user;
    await ui.openDialog({
      title: `Apply: ${o.title}`, wide: true,
      body: `<form id="apply-form" novalidate><p class="prose">${esc(o.startupName)} · ${esc(o.type)}</p>
        ${field({ id: 'note', name: 'note', label: 'Why are you a good fit?', type: 'textarea', rows: 6, required: true, maxlength: 800, help: 'A few sentences about your interest and relevant experience (20–800 characters).' })}
        <p class="counter" aria-hidden="true"><span data-count>0</span>/800</p>
        ${field({ id: 'link', name: 'link', label: 'Portfolio or profile link', type: 'url', placeholder: 'https://', help: 'For example GitHub, LinkedIn or a portfolio.' })}
        ${checkbox({ id: 'shareEmail', name: 'shareEmail', label: 'Share my email address with this startup', checked: !!(u.settings && u.settings.shareEmailByDefault), help: 'Off by default. Without it the team can still update your application status and you’ll be notified here.' })}
        ${o.sample ? ui.sampleNote('This is a sample listing. Your application is saved in this browser so you can try tracking, but no real startup will review it.') : ''}
        <p class="form-status" hidden></p><div class="form-actions"><button type="button" class="btn secondary" data-cancel>Cancel</button><button type="submit" class="btn">Submit application</button></div></form>`,
      onOpen: (dlg, close) => {
        const form = $('#apply-form', dlg), area = form.note;
        $('[data-count]', dlg).textContent = '0'; area.addEventListener('input', () => { $('[data-count]', dlg).textContent = String(area.value.length); });
        $('[data-cancel]', dlg).addEventListener('click', () => close(false));
        area.focus();
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const data = validate(form, { note: V.min(20, 'Tell the team a little about why you’re a good fit (at least 20 characters).'), link: V.url });
          if (!data) return;
          const btn = $('button[type=submit]', form); busy(btn, true, 'Submitting…');
          try { await store.applyTo(o.id, data); close(true); ui.toast('Application submitted. You can track it under Applications.', 'success'); done(); App.refreshBell(); }
          catch (err) { busy(btn, false); handleSubmitError(form, err); }
        });
      }
    });
  }

  App.pages['opportunity-details'] = {
    title: 'Opportunity', nav: 'opportunities.html',
    render: async () => {
      const o = await store.getOpportunity(qs().get('id') || qs().get('role'));
      if (!o) return notFound('opportunity', 'opportunities.html', 'Browse opportunities');
      document.title = `${o.title} at ${o.startupName} — CATALYST`;
      App.pages['opportunity-details']._o = o;
      return `${pageHead({ eyebrow: `${o.type} · ${o.city || 'Flexible'} · ${o.mode}`, title: esc(o.title), lede: `<a class="text-link" href="startup-details.html?id=${encodeURIComponent(o.startupId)}">${esc(o.startupName)}</a>${o.startupIndustry ? ` · ${esc(o.startupIndustry)}` : ''}`, actions: o.isOwner ? '<a class="btn secondary" href="manage-opportunities.html">Manage</a>' : '' })}
      <section class="container section detail-grid"><div class="detail-main">
        <div class="pill-row"><span class="pill">${esc(o.comp)}</span><span class="pill">${esc(o.duration)}</span>${o.status !== 'open' ? '<span class="pill pill--warn">Closed</span>' : ''}${o.sample ? '<span class="pill pill--sample">Sample listing</span>' : ''}</div>
        <h2>About the role</h2><p class="prose">${esc(o.desc)}</p>
        ${o.skills.length ? `<h2>Skills and interests</h2>${tags(o.skills)}` : ''}
        <h2>Work style</h2><p class="prose">${esc(o.city || 'Location flexible')} · ${esc(o.mode)} · ${esc(o.duration)}</p>
        ${o.sample ? ui.sampleNote('This is a fictional sample listing.') : ''}</div>
        <aside class="detail-side card" data-apply-panel aria-live="polite"><h2>Apply</h2><div data-apply-body>${applyPanel(o)}</div></aside></section>`;
    },
    bind: (root) => {
      const page = App.pages['opportunity-details'];
      const refresh = async () => {
        const fresh = await store.getOpportunity(page._o.id); page._o = fresh || page._o;
        $('[data-apply-body]', root).innerHTML = applyPanel(page._o); wire();
      };
      const wire = () => {
        $('[data-apply]', root)?.addEventListener('click', () => openApply(page._o, refresh));
        $('[data-withdraw]', root)?.addEventListener('click', async () => {
          if (!(await ui.confirmDialog({ title: 'Withdraw application?', message: `The team at ${page._o.startupName} will be told you withdrew. You can apply again later.`, confirmLabel: 'Withdraw', danger: true }))) return;
          try { await store.withdrawApplication(page._o.application.id); ui.toast('Application withdrawn.'); await refresh(); } catch (e) { ui.toast(e.message, 'error'); }
        });
      };
      wire();
    }
  };

  /* ------------------------------------------------------------ unified search */
  App.pages.search = {
    title: 'Search', nav: 'startups.html',
    render: async () => `${pageHead({ eyebrow: 'Search', title: 'Search startups, roles and founders.', lede: 'One search across everything on CATALYST.' })}
      <section class="container section"><form role="search" class="toolbar toolbar--single" data-search>${field({ id: 'q', name: 'q', label: 'Search', type: 'search', value: qs().get('q') || '', placeholder: 'Startup, role, skill, founder or city', full: true, plain: true })}</form>
      <p class="results-count" role="status" aria-live="polite" data-count></p><div data-results></div></section>`,
    bind: async (root) => {
      const [st, op, fo] = await Promise.all([store.listStartups(), store.listOpportunities(), store.listFounders()]);
      const form = $('[data-search]', root), out = $('[data-results]', root), count = $('[data-count]', root);
      const run = () => {
        const q = form.q.value.trim(); syncUrl({ q });
        if (!q) { out.innerHTML = emptyState('Start typing to search', 'Try a skill like “React”, a city like “Pune”, or a startup name.'); count.textContent = ''; return; }
        const s = st.filter((x) => match([x.name, x.desc, x.industry, x.city, x.stage].join(' '), q));
        const o = op.filter((x) => match([x.title, x.startupName, x.city, x.desc, x.skills.join(' ')].join(' '), q));
        const f = fo.filter((x) => match([x.name, x.roleTitle, x.city, x.bio, (x.skills || []).join(' ')].join(' '), q));
        count.textContent = `${s.length + o.length + f.length} results`;
        out.innerHTML = (s.length + o.length + f.length) ? `${s.length ? `<h2>Startups</h2><div class="card-grid">${s.map(startupCard).join('')}</div>` : ''}${o.length ? `<h2>Opportunities</h2><div class="card-grid">${o.map((x) => oppCard(x)).join('')}</div>` : ''}${f.length ? `<h2>Founders</h2><div class="card-grid">${f.map((x) => `<article class="card item-card"><div class="item-top"><span class="avatar-lg" aria-hidden="true">${esc(initials(x.name))}</span></div><h3><a class="stretched" href="founder-profile.html?id=${encodeURIComponent(x.id)}">${esc(x.name)}</a></h3><p class="item-desc">${esc(x.bio || '')}</p><p class="item-meta">${esc(x.roleTitle || 'Founder')} · ${esc(x.city || '')}</p></article>`).join('')}</div>` : ''}` : emptyState('No results', `Nothing matched “${q}”. Try a broader search.`);
      };
      form.addEventListener('submit', (e) => e.preventDefault()); form.addEventListener('input', run); run();
    }
  };
})();
