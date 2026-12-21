/*
 * CATALYST workspace pages: student + founder dashboards, applications, founder tools,
 * notifications, profile & settings.
 */
(function () {
  'use strict';
  const App = window.CatalystApp, store = window.CatalystStore, seed = window.CatalystSeed;
  const { $, $$, esc, qs, fmtDate, initials, plural } = App.util;
  const ui = App.ui;
  const { field, checkbox, validate, handleSubmitError, busy, V, statusChip, emptyState, pageHead } = ui;

  const stat = (value, label, href) => `<${href ? `a href="${href}"` : 'div'} class="stat"><span class="stat-num">${value}</span><span class="stat-label">${esc(label)}</span></${href ? 'a' : 'div'}>`;
  const panel = (title, body, action = '') => `<section class="card panel"><div class="panel-head"><h2>${esc(title)}</h2>${action}</div>${body}</section>`;
  const meter = (pct, label) => `<div class="meter" role="img" aria-label="${esc(label)}: ${pct}%"><span style="width:${pct}%"></span></div>`;
  const pctOf = (checks) => Math.round((checks.filter(Boolean).length / checks.length) * 100);
  const notifList = (ns, max) => ns.slice(0, max).map((n) => `<li class="note-row ${n.read ? '' : 'is-unread'}"><span>${n.read ? '' : '<span class="new" >New</span> '}${esc(n.text)}</span><time datetime="${esc(n.createdAt)}">${fmtDate(n.createdAt)}</time></li>`).join('');
  const toArr = (v) => String(v || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);

  /* ------------------------------------------------------------ student dashboard */
  App.pages['student-dashboard'] = {
    title: 'Student dashboard', access: 'student', nav: 'student-dashboard.html',
    render: async () => {
      const u = store.user;
      const [apps, opps, startups, notes] = await Promise.all([store.listMyApplications(), store.listOpportunities(), store.listStartups(), store.listNotifications()]);
      const active = apps.filter((a) => store.ACTIVE_STATUSES.includes(a.status));
      const appliedIds = new Set(apps.filter((a) => a.status !== 'Withdrawn').map((a) => a.oppId));
      const mine = (u.skills || []).map((s) => s.toLowerCase());
      const scored = opps.filter((o) => !appliedIds.has(o.id)).map((o) => ({ o, hits: o.skills.filter((s) => mine.includes(s.toLowerCase())) }));
      const matched = scored.filter((x) => x.hits.length).sort((a, b) => b.hits.length - a.hits.length).slice(0, 3);
      const picks = matched.length ? matched : scored.slice(0, 3);
      const completeness = pctOf([u.name, u.city, u.college, u.focus, (u.skills || []).length, u.bio, u.link]);
      const unread = notes.filter((n) => !n.read).length;
      return `${pageHead({ eyebrow: 'Student dashboard', title: `Welcome, ${esc(u.name.split(' ')[0])}.`, lede: 'Your applications, suggested opportunities and updates in one place.', actions: '<a class="btn" href="opportunities.html">Browse opportunities</a>' })}
      <section class="container section"><div class="stat-row">${stat(apps.length, 'Applications', 'applications.html')}${stat(active.length, 'Active', 'applications.html')}${stat(opps.length, 'Open opportunities', 'opportunities.html')}${stat(unread, 'Unread notifications', 'notifications.html')}</div>
      <div class="dash-grid">
        <div class="dash-main">
          ${panel('Your applications', apps.length ? `<ul class="row-list">${apps.slice(0, 4).map((a) => `<li class="row"><span><a class="row-title" href="opportunity-details.html?id=${encodeURIComponent(a.oppId)}">${esc(a.opportunity ? a.opportunity.title : 'Opportunity')}</a><small>${esc(a.opportunity ? a.opportunity.startupName : '')} · Updated ${fmtDate(a.updatedAt)}</small></span>${statusChip(a.status)}</li>`).join('')}</ul>` : emptyState('No applications yet', 'When you apply to an opportunity, you can follow its progress here.', '<a class="btn" href="opportunities.html">Find an opportunity</a>'), apps.length ? '<a class="text-link" href="applications.html">View all</a>' : '')}
          ${panel(matched.length ? 'Matches your skills' : 'New opportunities', picks.length ? `<div class="card-grid card-grid--1">${picks.map(({ o, hits }) => `${hits.length ? `<p class="match-note">Matches: ${esc(hits.join(', '))}</p>` : ''}${ui.oppCard(o)}`).join('')}</div>` : emptyState('You’ve seen everything for now', 'New opportunities will appear here as startups post them.'), '<a class="text-link" href="opportunities.html">See all</a>')}
          ${panel('Startups to explore', `<div class="card-grid card-grid--2">${startups.slice(0, 2).map(ui.startupCard).join('')}</div>`, '<a class="text-link" href="startups.html">See all</a>')}
        </div>
        <aside class="dash-side">
          ${panel('Your profile', `${meter(completeness, 'Profile completeness')}<p class="muted">${completeness}% complete.${completeness < 100 ? ' A fuller profile helps founders understand your applications.' : ''}</p><a class="btn secondary" href="profile.html">${completeness < 100 ? 'Complete your profile' : 'Edit your profile'}</a>`)}
          ${panel('Notifications', notes.length ? `<ul class="note-list">${notifList(notes, 4)}</ul>` : '<p class="muted">Nothing yet.</p>', '<a class="text-link" href="notifications.html">Open</a>')}
        </aside></div></section>`;
    }
  };

  /* ------------------------------------------------------------ founder dashboard */
  App.pages['founder-dashboard'] = {
    title: 'Founder dashboard', access: 'founder', nav: 'founder-dashboard.html',
    render: async () => {
      const u = store.user;
      const [startup, opps, applicants, notes] = await Promise.all([store.getMyStartup(), store.listMyOpportunities(), store.listApplicants(), store.listNotifications()]);
      const open = opps.filter((o) => o.status === 'open');
      const live = applicants.filter((a) => a.status !== 'Withdrawn');
      const waiting = live.filter((a) => a.status === 'Submitted');
      const completeness = pctOf([startup.desc, startup.about, startup.model, startup.traction, startup.website]);
      return `${pageHead({ eyebrow: 'Founder dashboard', title: `Welcome, ${esc(u.name.split(' ')[0])}.`, lede: `Manage ${esc(startup.name)}, your opportunities and the people who apply.`, actions: '<a class="btn" href="manage-opportunities.html?new=1">Post an opportunity</a>' })}
      <section class="container section"><div class="stat-row">${stat(open.length, 'Open opportunities', 'manage-opportunities.html')}${stat(live.length, 'Applications received', 'applicants.html')}${stat(waiting.length, 'Awaiting review', 'applicants.html?status=Submitted')}${stat(notes.filter((n) => !n.read).length, 'Unread notifications', 'notifications.html')}</div>
      <div class="dash-grid"><div class="dash-main">
        ${panel('Recent applicants', live.length ? `<ul class="row-list">${live.slice(0, 5).map((a) => `<li class="row"><span><a class="row-title" href="applicants.html?opp=${encodeURIComponent(a.oppId)}">${esc(a.applicant.name)}</a><small>${esc(a.opportunity.title)} · ${fmtDate(a.createdAt)}</small></span>${statusChip(a.status)}</li>`).join('')}</ul>` : emptyState('No applications yet', open.length ? 'When students apply, they’ll appear here for review.' : 'Post an opportunity so students can apply.', open.length ? '' : '<a class="btn" href="manage-opportunities.html?new=1">Post an opportunity</a>'), live.length ? '<a class="text-link" href="applicants.html">Review all</a>' : '')}
        ${panel('Your opportunities', opps.length ? `<ul class="row-list">${opps.slice(0, 5).map((o) => `<li class="row"><span><a class="row-title" href="opportunity-details.html?id=${encodeURIComponent(o.id)}">${esc(o.title)}</a><small>${esc(o.type)} · ${o.status === 'open' ? 'Open' : 'Closed'} · ${plural(o.applicantCount, 'applicant')}</small></span></li>`).join('')}</ul>` : emptyState('No opportunities yet', 'Post an internship or a co-founder opportunity to start receiving applications.', '<a class="btn" href="manage-opportunities.html?new=1">Post an opportunity</a>'), opps.length ? '<a class="text-link" href="manage-opportunities.html">Manage</a>' : '')}
      </div><aside class="dash-side">
        ${panel('Your startup', `<p class="side-title">${esc(startup.name)}</p><p class="muted">${esc(startup.stage)} · ${esc(startup.industry)} · ${esc(startup.city)}</p>${startup.listed === false ? '<p><span class="pill pill--warn">Hidden from discovery</span></p>' : ''}${meter(completeness, 'Startup profile completeness')}<p class="muted">${completeness}% complete.</p><div class="stack"><a class="btn secondary" href="my-startup.html">Edit startup profile</a><a class="text-link" href="startup-details.html?id=${encodeURIComponent(startup.id)}">View public page</a></div>`)}
        ${panel('Notifications', notes.length ? `<ul class="note-list">${notifList(notes, 4)}</ul>` : '<p class="muted">Nothing yet.</p>', '<a class="text-link" href="notifications.html">Open</a>')}
      </aside></div></section>`;
    }
  };

  /* ------------------------------------------------------------ student applications */
  App.pages.applications = (() => {
    let apps = [], filter = 'all';
    const groups = { all: () => true, active: (a) => store.ACTIVE_STATUSES.includes(a.status), closed: (a) => !store.ACTIVE_STATUSES.includes(a.status) };
    const row = (a) => {
      const o = a.opportunity;
      return `<article class="card app-card"><header class="app-head"><div><h3>${o ? `<a href="opportunity-details.html?id=${encodeURIComponent(o.id)}">${esc(o.title)}</a>` : 'Opportunity no longer available'}</h3><p class="item-meta">${o ? `<a href="startup-details.html?id=${encodeURIComponent(o.startupId)}">${esc(o.startupName)}</a> · ${esc(o.type)}` : ''}</p></div>${statusChip(a.status)}</header>
      <p class="muted">Applied ${fmtDate(a.createdAt)} · Last update ${fmtDate(a.updatedAt)}${o && o.sample ? ' · Sample listing (no real startup will review this)' : ''}</p>
      <details class="timeline"><summary>Status history</summary><ol>${a.history.map((h) => `<li>${statusChip(h.status)} <time datetime="${esc(h.at)}">${fmtDate(h.at)}</time></li>`).join('')}</ol></details>
      ${store.ACTIVE_STATUSES.includes(a.status) ? `<div class="form-actions"><button type="button" class="btn quiet danger-text" data-withdraw="${esc(a.id)}">Withdraw application</button></div>` : ''}</article>`;
    };
    const paint = (root) => {
      const list = apps.filter(groups[filter]);
      $('[data-results]', root).innerHTML = list.length ? list.map(row).join('') : (apps.length ? emptyState('Nothing in this view', 'Switch filters to see your other applications.') : emptyState('No applications yet', 'Browse open internships and co-founder opportunities, then apply with a short note.', '<a class="btn" href="opportunities.html">Browse opportunities</a>'));
      $('[data-count]', root).textContent = plural(list.length, 'application');
    };
    return {
      title: 'Applications', access: 'student', nav: 'applications.html',
      render: async () => {
        apps = await store.listMyApplications();
        return `${pageHead({ eyebrow: 'Applications', title: 'Track your applications.', lede: 'See where each application stands and how it has progressed.' })}
        <section class="container section narrow"><div class="chip-row" role="group" aria-label="Filter applications">${[['all', 'All'], ['active', 'Active'], ['closed', 'Finished']].map(([k, l]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${k === 'all'}">${l}</button>`).join('')}</div>
        <p class="results-count" role="status" aria-live="polite" data-count></p><div class="stack-lg" data-results></div></section>`;
      },
      bind: (root) => {
        filter = 'all'; paint(root);
        $$('[data-f]', root).forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; $$('[data-f]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(root); }));
        root.addEventListener('click', async (e) => {
          const b = e.target.closest('[data-withdraw]'); if (!b) return;
          if (!(await ui.confirmDialog({ title: 'Withdraw application?', message: 'The team will be told you withdrew. You can apply again later.', confirmLabel: 'Withdraw', danger: true }))) return;
          try { await store.withdrawApplication(b.dataset.withdraw); apps = await store.listMyApplications(); paint(root); ui.toast('Application withdrawn.'); } catch (err) { ui.toast(err.message, 'error'); }
        });
      }
    };
  })();

  /* ------------------------------------------------------------ founder: my startup */
  App.pages['my-startup'] = {
    title: 'My startup', access: 'founder', nav: 'my-startup.html',
    render: async () => {
      const s = await store.getMyStartup();
      return `${pageHead({ eyebrow: 'My startup', title: 'Your startup profile.', lede: 'This is what students see when they discover your startup.', actions: `<a class="btn secondary" href="startup-details.html?id=${encodeURIComponent(s.id)}">View public page</a>` })}
      <section class="container section narrow"><form class="card form-card" id="startup-form" novalidate><div class="form-grid">
        ${field({ id: 'name', label: 'Startup name', value: s.name, required: true, maxlength: 80 })}
        ${field({ id: 'city', label: 'City', value: s.city, required: true })}
        ${field({ id: 'industry', label: 'Industry', value: s.industry, required: true, options: seed.industries })}
        ${field({ id: 'stage', label: 'Stage', value: s.stage, required: true, options: seed.stages })}
        ${field({ id: 'desc', label: 'One-line description', value: s.desc, required: true, maxlength: 160, help: 'Shown on startup cards. Up to 160 characters.', full: true })}
        ${field({ id: 'about', label: 'About your startup', type: 'textarea', rows: 6, value: s.about, maxlength: 1500, help: 'What you are building, who it is for and what you need help with.', full: true })}
        ${field({ id: 'model', label: 'Business model', value: s.model, placeholder: 'e.g. B2B SaaS', maxlength: 80 })}
        ${field({ id: 'website', label: 'Website', type: 'url', value: s.website, placeholder: 'https://' })}
        ${field({ id: 'traction', label: 'Traction', value: s.traction, placeholder: 'Only share what you are comfortable making public', maxlength: 200, full: true })}
        ${checkbox({ id: 'listed', name: 'listed', label: 'Show my startup in discovery and search', checked: s.listed !== false, help: 'Turn this off to hide your startup and its opportunities from students.' })}
      </div><p class="form-status" hidden></p><div class="form-actions"><button class="btn" type="submit">Save startup profile</button></div></form></section>`;
    },
    bind: (root) => {
      const form = $('#startup-form', root);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = validate(form, { name: V.required('Enter your startup name.'), city: V.required('Enter a city.'), desc: V.min(10, 'Describe your startup in one sentence (at least 10 characters).'), website: V.url });
        if (!data) return;
        const btn = $('button[type=submit]', form); busy(btn, true, 'Saving…');
        try { await store.updateStartup(data); busy(btn, false); ui.formStatus(form, 'Startup profile saved.', 'success'); ui.toast('Startup profile saved.', 'success'); }
        catch (err) { busy(btn, false); handleSubmitError(form, err); }
      });
    }
  };

  /* ------------------------------------------------------------ founder: manage opportunities */
  function oppForm(o, startup) {
    o = o || {};
    return `<form id="opp-form" novalidate><div class="form-grid">
      ${field({ id: 'type', label: 'Type', value: o.type || 'Internship', required: true, options: seed.opportunityTypes })}
      ${field({ id: 'mode', label: 'Work mode', value: o.mode || 'Hybrid', required: true, options: seed.modes })}
      ${field({ id: 'title', label: 'Title', value: o.title || '', required: true, maxlength: 90, full: true })}
      ${field({ id: 'city', label: 'City', value: o.city || startup.city || '' })}
      ${field({ id: 'duration', label: 'Duration', value: o.duration || '', placeholder: '3 months, Long term…' })}
      ${field({ id: 'comp', label: 'Compensation', value: o.comp || '', placeholder: '₹10,000/month, Equity discussion…', help: 'Be upfront about pay or equity.', full: true })}
      ${field({ id: 'skills', label: 'Skills wanted', type: 'skills', value: o.skills || [], help: 'Pick the skills this role needs, up to 12. Not listed? Type it and press Enter.', full: true })}
      ${field({ id: 'desc', label: 'Description', type: 'textarea', rows: 6, value: o.desc || '', required: true, maxlength: 1500, help: 'What the role involves and what you’re looking for (at least 40 characters).', full: true })}
    </div><p class="form-status" hidden></p><div class="form-actions"><button type="button" class="btn secondary" data-cancel>Cancel</button><button type="submit" class="btn">${o.id ? 'Save changes' : 'Post opportunity'}</button></div></form>`;
  }
  App.pages['manage-opportunities'] = (() => {
    let opps = [], startup = null;
    const item = (o) => `<article class="card app-card"><header class="app-head"><div><h3><a href="opportunity-details.html?id=${encodeURIComponent(o.id)}">${esc(o.title)}</a></h3><p class="item-meta">${esc(o.type)} · ${esc(o.mode)} · ${esc(o.city || 'Location flexible')}</p></div><span class="status ${o.status === 'open' ? 'status--accepted' : 'status--withdrawn'}"><span aria-hidden="true">${o.status === 'open' ? '●' : '–'}</span> ${o.status === 'open' ? 'Open' : 'Closed'}</span></header>
      <p class="muted"><a href="applicants.html?opp=${encodeURIComponent(o.id)}">${plural(o.applicantCount, 'applicant')}</a> · Posted ${fmtDate(o.createdAt)}</p>
      <div class="form-actions"><button type="button" class="btn secondary" data-edit="${esc(o.id)}">Edit</button><button type="button" class="btn quiet" data-toggle="${esc(o.id)}">${o.status === 'open' ? 'Close opportunity' : 'Reopen'}</button></div></article>`;
    const paint = (root) => { $('[data-results]', root).innerHTML = opps.length ? opps.map(item).join('') : emptyState('No opportunities yet', 'Post an internship or a co-founder opportunity to start receiving applications.', '<button type="button" class="btn" data-new>Post an opportunity</button>'); };
    const openForm = (root, o) => ui.openDialog({
      title: o ? 'Edit opportunity' : 'Post an opportunity', wide: true, body: oppForm(o, startup),
      onOpen: (dlg, close) => {
        const form = $('#opp-form', dlg); $('[data-cancel]', dlg).addEventListener('click', () => close(false));
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const data = validate(form, { title: V.min(4, 'Give the opportunity a clear title.'), desc: V.min(40, 'Describe the role in at least 40 characters so students know what to expect.') });
          if (!data) return;
          const btn = $('button[type=submit]', form); busy(btn, true, 'Saving…');
          try { await store.saveOpportunity(data, o && o.id); close(true); opps = await store.listMyOpportunities(); paint(root); ui.toast(o ? 'Opportunity updated.' : 'Opportunity posted.', 'success'); }
          catch (err) { busy(btn, false); handleSubmitError(form, err); }
        });
      }
    });
    return {
      title: 'Manage opportunities', access: 'founder', nav: 'manage-opportunities.html',
      render: async () => {
        [opps, startup] = await Promise.all([store.listMyOpportunities(), store.getMyStartup()]);
        return `${pageHead({ eyebrow: 'Opportunities', title: 'Manage your opportunities.', lede: 'Post internships, freelance projects, competitions and co-founder roles, then review who applies.', actions: '<button type="button" class="btn" data-new>Post an opportunity</button>' })}
        <section class="container section narrow"><div class="stack-lg" data-results></div></section>`;
      },
      bind: (root) => {
        paint(root);
        root.addEventListener('click', async (e) => {
          if (e.target.closest('[data-new]')) return openForm(root, null);
          const ed = e.target.closest('[data-edit]'); if (ed) return openForm(root, opps.find((o) => o.id === ed.dataset.edit));
          const tg = e.target.closest('[data-toggle]');
          if (tg) {
            const o = opps.find((x) => x.id === tg.dataset.toggle), next = o.status === 'open' ? 'closed' : 'open';
            if (next === 'closed' && !(await ui.confirmDialog({ title: 'Close this opportunity?', message: 'It will disappear from discovery and students can no longer apply. You can reopen it later.', confirmLabel: 'Close opportunity' }))) return;
            try { await store.setOpportunityStatus(o.id, next); opps = await store.listMyOpportunities(); paint(root); ui.toast(next === 'open' ? 'Opportunity reopened.' : 'Opportunity closed.'); } catch (err) { ui.toast(err.message, 'error'); }
          }
        });
        if (qs().get('new') === '1') openForm(root, null);
      }
    };
  })();

  /* ------------------------------------------------------------ founder: applicants */
  App.pages.applicants = (() => {
    let apps = [], opps = [];
    const card = (a) => {
      const p = a.applicant;
      return `<article class="card applicant" data-id="${esc(a.id)}"><header class="app-head"><div class="person-head"><span class="avatar-lg" aria-hidden="true">${esc(initials(p.name))}</span><div><h3>${esc(p.name)}</h3><p class="item-meta">${[p.college, p.focus, p.city].filter(Boolean).map(esc).join(' · ')}</p></div></div>${statusChip(a.status)}</header>
      <p class="muted">Applied for <a href="opportunity-details.html?id=${encodeURIComponent(a.oppId)}">${esc(a.opportunity.title)}</a> · ${fmtDate(a.createdAt)}</p>
      <blockquote class="applicant-note">${esc(a.note).replace(/\n/g, '<br>')}</blockquote>
      ${ui.tags(p.skills)}
      <p class="muted">${a.link ? `<a class="text-link" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Portfolio / profile ↗</a> · ` : ''}${p.email ? `Email shared by applicant: <a class="text-link" href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : 'This applicant has kept their email private. They’ll be notified here when you update their status.'}</p>
      ${a.status === 'Withdrawn' ? '<p class="notice">This applicant withdrew their application.</p>' : `<form class="status-form" data-status-form><div class="field" data-field="status"><label for="st-${esc(a.id)}">Update status</label><select id="st-${esc(a.id)}" name="status">${['Submitted', ...seed.founderStatuses].map((s) => `<option ${s === a.status ? 'selected' : ''} ${s === 'Submitted' ? 'disabled' : ''}>${s}</option>`).join('')}</select></div><button class="btn secondary" type="submit">Save status</button></form>`}</article>`;
    };
    const paint = (root) => {
      const f = $('[data-filters]', root), oppId = f.opp.value, st = f.status.value;
      const list = apps.filter((a) => (!oppId || a.oppId === oppId) && (!st || a.status === st));
      $('[data-results]', root).innerHTML = list.length ? list.map(card).join('') : (apps.length ? emptyState('No applicants match those filters', 'Try a different opportunity or status.') : emptyState('No applications yet', 'When students apply to your opportunities, you’ll review them here.', '<a class="btn" href="manage-opportunities.html">Manage opportunities</a>'));
      $('[data-count]', root).textContent = plural(list.length, 'applicant');
    };
    return {
      title: 'Applicants', access: 'founder', nav: 'applicants.html',
      render: async () => {
        [apps, opps] = await Promise.all([store.listApplicants(), store.listMyOpportunities()]);
        const p = qs();
        return `${pageHead({ eyebrow: 'Applicants', title: 'Review applicants.', lede: 'Read each application and update its status. Students are notified when it changes.' })}
        <section class="container section narrow"><form class="toolbar" data-filters aria-label="Filter applicants">
          ${field({ id: 'opp', name: 'opp', label: 'Opportunity', value: p.get('opp') || '', options: [['', 'All opportunities'], ...opps.map((o) => [o.id, o.title])], plain: true })}
          ${field({ id: 'statusf', name: 'status', label: 'Status', value: p.get('status') || '', options: [['', 'All statuses'], 'Submitted', ...seed.founderStatuses, 'Withdrawn'], plain: true })}</form>
        <p class="results-count" role="status" aria-live="polite" data-count></p><div class="stack-lg" data-results></div></section>`;
      },
      bind: (root) => {
        const f = $('[data-filters]', root); f.addEventListener('submit', (e) => e.preventDefault()); f.addEventListener('change', () => paint(root)); paint(root);
        root.addEventListener('submit', async (e) => {
          const form = e.target.closest('[data-status-form]'); if (!form) return; e.preventDefault();
          const id = form.closest('.applicant').dataset.id, btn = $('button', form);
          busy(btn, true, 'Saving…');
          try { await store.updateApplicationStatus(id, form.status.value); apps = await store.listApplicants(); paint(root); ui.toast('Status updated. The applicant has been notified.', 'success'); }
          catch (err) { busy(btn, false); ui.toast(err.message, 'error'); }
        });
      }
    };
  })();

  /* ------------------------------------------------------------ notifications */
  App.pages.notifications = (() => {
    let notes = [];
    const paint = (root) => {
      $('[data-results]', root).innerHTML = notes.length ? `<ul class="card note-list note-list--page">${notes.map((n) => `<li class="note-row ${n.read ? '' : 'is-unread'}"><${n.href ? `a href="${esc(n.href)}"` : 'span'} class="note-link" data-note="${esc(n.id)}">${n.read ? '' : '<span class="new">New</span> '}${esc(n.text)}</${n.href ? 'a' : 'span'}><time datetime="${esc(n.createdAt)}">${fmtDate(n.createdAt)}</time></li>`).join('')}</ul>` : emptyState('You’re all caught up', 'Updates about your applications and applicants will show up here.');
      const unread = notes.filter((n) => !n.read).length; $('[data-count]', root).textContent = unread ? `${unread} unread` : 'No unread notifications'; $('[data-all]', root).disabled = !unread;
    };
    return {
      title: 'Notifications', access: 'auth', nav: 'notifications.html',
      render: async () => { notes = await store.listNotifications(); return `${pageHead({ eyebrow: 'Notifications', title: 'Your updates.', lede: store.user.role === 'founder' ? 'New applications and changes to your opportunities.' : 'Changes to your applications.', actions: '<button type="button" class="btn secondary" data-all>Mark all as read</button>' })}<section class="container section narrow"><p class="results-count" role="status" aria-live="polite" data-count></p><div data-results></div></section>`; },
      bind: (root) => {
        paint(root);
        $('[data-all]', root).addEventListener('click', async () => { try { await store.markAllNotificationsRead(); notes = await store.listNotifications(); paint(root); App.refreshBell(); ui.toast('All notifications marked as read.'); } catch (e) { ui.toast(e.message, 'error'); } });
        root.addEventListener('click', async (e) => { const l = e.target.closest('[data-note]'); if (l) { try { await store.markNotificationRead(l.dataset.note); } catch { /* navigate anyway */ } } });
      }
    };
  })();

  /* ------------------------------------------------------------ profile & settings */
  App.pages.profile = {
    title: 'Profile & settings', access: 'auth', nav: 'profile.html',
    render: async () => {
      const u = store.user, s = u.role === 'student', set = u.settings || {};
      const theme = localStorage.getItem('catalyst-theme') || 'system';
      return `${pageHead({ eyebrow: 'Account', title: 'Profile & settings.', lede: 'Keep your details current and choose how CATALYST works for you.' })}
      <section class="container section settings-layout"><nav class="settings-nav" aria-label="Settings sections"><a href="#profile-section">Profile</a><a href="#account-section">Account</a><a href="#prefs-section">Preferences</a><a href="#data-section">Data</a></nav><div class="settings-main">
      <form class="card form-card" id="profile-form" novalidate aria-labelledby="profile-section"><h2 id="profile-section">Profile</h2><div class="form-grid">
        ${field({ id: 'name', label: 'Full name', value: u.name, required: true, autocomplete: 'name' })}
        ${field({ id: 'city', label: 'City', value: u.city, required: true })}
        ${s ? `${field({ id: 'college', label: 'College or university', value: u.college, required: true })}${field({ id: 'focus', label: 'What are you studying?', value: u.focus, required: true })}` : field({ id: 'roleTitle', label: 'Your role', value: u.roleTitle || 'Founder', full: true })}
        ${field({ id: 'skills', label: 'Skills', type: 'skills', value: u.skills || [], full: true })}
        ${s ? field({ id: 'link', label: 'Portfolio or profile link', type: 'url', value: u.link || '', placeholder: 'https://', full: true }) : ''}
        ${field({ id: 'bio', label: u.role === 'founder' ? 'Public bio' : 'About you', type: 'textarea', rows: 4, value: u.bio || '', maxlength: 500, help: u.role === 'founder' ? 'Shown on your public founder profile.' : 'Shared with startups you apply to.', full: true })}
      </div><p class="form-status" hidden></p><div class="form-actions"><button class="btn" type="submit">Save profile</button></div></form>

      <div class="card form-card" aria-labelledby="account-section"><h2 id="account-section">Account</h2><p class="prose"><strong>Email</strong><br>${esc(u.email)} <span class="muted">(private, used to log in)</span></p>
      <form id="password-form" novalidate><h3>Change password</h3><div class="form-grid">${field({ id: 'current', label: 'Current password', type: 'password', required: true, autocomplete: 'current-password', full: true })}${field({ id: 'next', label: 'New password', type: 'password', required: true, autocomplete: 'new-password', help: 'At least 8 characters.', full: true })}</div><p class="form-status" hidden></p><div class="form-actions"><button class="btn secondary" type="submit">Update password</button></div></form></div>

      <form class="card form-card" id="prefs-form" novalidate aria-labelledby="prefs-section"><h2 id="prefs-section">Preferences</h2><div class="form-grid one">
        ${checkbox({ id: 'notifyApplications', name: 'notifyApplications', label: s ? 'Notify me in CATALYST when my applications change' : 'Notify me in CATALYST when students apply or withdraw', checked: set.notifyApplications !== false, help: 'These are in-app notifications. CATALYST doesn’t send email in this version.' })}
        ${s ? checkbox({ id: 'shareEmailByDefault', name: 'shareEmailByDefault', label: 'Pre-select “share my email” when I apply', checked: !!set.shareEmailByDefault, help: 'You can still change it on each application.' }) : ''}
        <fieldset class="segmented segmented--wide"><legend>Colour theme</legend>${[['system', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<label><input type="radio" name="theme" value="${v}" ${theme === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
      </div><p class="form-status" hidden></p><div class="form-actions"><button class="btn" type="submit">Save preferences</button></div></form>

      <div class="card form-card" aria-labelledby="data-section"><h2 id="data-section">Session &amp; data</h2>
        <div class="form-actions form-actions--start"><button type="button" class="btn secondary" data-logout-btn>Log out</button><button type="button" class="btn quiet danger-text" data-delete>Delete my account</button>${store.mode === 'local' ? '<button type="button" class="btn quiet danger-text" data-reset>Reset all local prototype data</button>' : ''}</div>
        ${store.mode === 'local' ? '<p class="field-help">Prototype data is stored in this browser only. Resetting removes every account, application and notification created here.</p>' : ''}</div></div></section>`;
    },
    bind: (root) => {
      const u = store.user;
      bindPw(root);
      const pf = $('#profile-form', root);
      pf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const rules = { name: V.min(2, 'Enter your full name.'), city: V.required('Enter your city.') };
        if (u.role === 'student') Object.assign(rules, { college: V.required('Enter your college or university.'), focus: V.required('Tell us what you are studying.'), link: V.url });
        const data = validate(pf, rules); if (!data) return;
        const btn = $('button[type=submit]', pf); busy(btn, true, 'Saving…');
        try { await store.updateProfile(data); busy(btn, false); ui.formStatus(pf, 'Profile saved.', 'success'); ui.toast('Profile saved.', 'success'); }
        catch (err) { busy(btn, false); handleSubmitError(pf, err); }
      });
      const pw = $('#password-form', root);
      pw.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = validate(pw, { current: V.required('Enter your current password.'), next: V.min(8, 'Use a new password with at least 8 characters.') }); if (!data) return;
        const btn = $('button[type=submit]', pw); busy(btn, true, 'Updating…');
        try { await store.changePassword(data.current, data.next); busy(btn, false); pw.reset(); ui.formStatus(pw, 'Password updated.', 'success'); ui.toast('Password updated.', 'success'); }
        catch (err) { busy(btn, false); handleSubmitError(pw, err); }
      });
      const pr = $('#prefs-form', root);
      pr.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('button[type=submit]', pr); busy(btn, true, 'Saving…');
        try {
          const patch = { notifyApplications: pr.notifyApplications.checked }; if (pr.shareEmailByDefault) patch.shareEmailByDefault = pr.shareEmailByDefault.checked;
          await store.updateSettings(patch);
          localStorage.setItem('catalyst-theme', pr.theme.value); App.applyTheme();
          busy(btn, false); ui.formStatus(pr, 'Preferences saved.', 'success'); ui.toast('Preferences saved.', 'success');
        } catch (err) { busy(btn, false); handleSubmitError(pr, err); }
      });
      $('[data-logout-btn]', root).addEventListener('click', async () => { await store.logout(); sessionStorage.setItem('catalyst-flash', 'You’ve been logged out.'); location.assign('login.html'); });
      $('[data-delete]', root).addEventListener('click', () => ui.openDialog({
        title: 'Delete your account?',
        body: `<form id="delete-form" novalidate><p class="prose">This permanently removes your account${u.role === 'founder' ? ', your startup profile, your opportunities and their applications' : ' and your applications'}. This can’t be undone.</p>${field({ id: 'password', label: 'Confirm with your password', type: 'password', required: true, autocomplete: 'current-password' })}<p class="form-status" hidden></p><div class="form-actions"><button type="button" class="btn secondary" data-cancel>Cancel</button><button type="submit" class="btn danger">Delete account</button></div></form>`,
        onOpen: (dlg, close) => {
          const f = $('#delete-form', dlg); bindPw(dlg); $('[data-cancel]', dlg).addEventListener('click', () => close(false));
          f.addEventListener('submit', async (e) => {
            e.preventDefault(); const d = validate(f, { password: V.required('Enter your password to confirm.') }); if (!d) return;
            const btn = $('button[type=submit]', f); busy(btn, true, 'Deleting…');
            try { await store.deleteAccount(d.password); sessionStorage.setItem('catalyst-flash', 'Your account has been deleted.'); location.assign('index.html'); }
            catch (err) { busy(btn, false); handleSubmitError(f, err); }
          });
        }
      }));
      $('[data-reset]', root)?.addEventListener('click', async () => {
        if (!(await ui.confirmDialog({ title: 'Reset local prototype data?', message: 'This removes every account, application and notification stored in this browser and logs you out.', confirmLabel: 'Reset everything', danger: true }))) return;
        await store.resetPrototype(); sessionStorage.setItem('catalyst-flash', 'Local prototype data was reset.'); location.assign('index.html');
      });
    }
  };
  function bindPw(root) { ui.bindPasswordToggles(root); }
})();
