/*
 * CATALYST data layer.
 *
 * The UI only talks to `CatalystStore`, and every method is async. By default the store uses the
 * LOCAL PROTOTYPE adapter below, which keeps data in this browser's localStorage. That is NOT
 * secure or shared storage: anyone with access to the browser profile can read or change it, and
 * accounts, applications and notifications are never visible on another device.
 *
 * To connect a real backend, define `window.CATALYST_BACKEND` (before this script) as an object
 * that implements the same async methods as `LocalAdapter` (see README, "Connecting a backend").
 * When it is present the store uses it and the UI stops showing local-prototype notices.
 */
(function () {
  'use strict';

  const seed = window.CatalystSeed;
  const DB_KEY = 'catalyst:proto:v2';
  const SESSION_KEY = 'catalyst:proto:session';
  const LEGACY_KEYS = ['catalyst-users', 'catalyst-user', 'catalyst-applications', 'catalyst-pref-updates', 'catalyst-pref-discoverable'];
  const PBKDF2_ITERATIONS = 210000;
  const SESSION_DAYS = 7;
  const ACTIVE_STATUSES = ['Submitted', 'In review', 'Shortlisted'];

  class StoreError extends Error {
    constructor(code, message, field) { super(message); this.name = 'StoreError'; this.code = code; this.field = field; }
  }

  const nowIso = () => new Date().toISOString();
  const clone = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  const rand = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join('');
  const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';
  const clean = (s, max = 400) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  const list = (v) => (Array.isArray(v) ? v : String(v ?? '').split(',')).map((x) => clean(x, 40)).filter(Boolean).slice(0, 12);
  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  const isUrl = (s) => { try { const u = new URL(s); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; } };

  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function hashPassword(password, saltB64) {
    if (!crypto.subtle) throw new StoreError('insecure-context', 'Secure password storage needs a secure context (https:// or localhost). Open the site that way and try again.');
    const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS }, key, 256);
    return { salt: b64(salt), hash: b64(bits) };
  }
  const sameHash = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

  /* ---------------------------------------------------------------- Local prototype adapter */
  const LocalAdapter = (() => {
    let memory = null; // used only if localStorage is unavailable
    let storageOk = true;

    function load() {
      try {
        const raw = localStorage.getItem(DB_KEY);
        if (raw) { const db = JSON.parse(raw); return Object.assign({ users: [], startups: [], opportunities: [], applications: [], notifications: [] }, db); }
      } catch { storageOk = false; }
      return memory || { users: [], startups: [], opportunities: [], applications: [], notifications: [] };
    }
    function save(db) {
      memory = db;
      try { localStorage.setItem(DB_KEY, JSON.stringify(db)); storageOk = true; }
      catch { storageOk = false; throw new StoreError('storage', 'Your browser blocked saving data. Check that storage is enabled for this site (it is often disabled in private windows) and try again.'); }
    }
    function readSession() {
      try {
        const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        if (s && s.userId && Date.parse(s.expires) > Date.now()) return s;
      } catch { /* ignore */ }
      return null;
    }
    const publicUser = (u) => { if (!u) return null; const { hash, salt, ...rest } = u; return clone(rest); };
    const findUser = (db, id) => db.users.find((u) => u.id === id);
    const me = (db) => { const s = readSession(); return s ? findUser(db, s.userId) : null; };
    function requireUser(db, role) {
      const u = me(db);
      if (!u) throw new StoreError('auth', 'Please log in to continue.');
      if (role && u.role !== role) throw new StoreError('forbidden', role === 'founder' ? 'Only founder accounts can do this.' : 'Only student accounts can do this.');
      return u;
    }
    function notify(db, userId, type, text, href) {
      const target = findUser(db, userId);
      if (!target) return; // sample records have no account to notify
      const pref = target.settings || {};
      if (type !== 'welcome' && pref.notifyApplications === false) return;
      db.notifications.push({ id: 'n-' + rand(), userId, type, text, href: href || '', read: false, createdAt: nowIso() });
    }
    const allStartups = (db) => [...seed.startups.map((s) => ({ ...s, sample: true, listed: true })), ...db.startups];
    const allOpps = (db) => [...seed.opportunities.map((o) => ({ ...o, sample: true })), ...db.opportunities];
    const allFounders = (db) => [
      ...seed.founders.map((f) => ({ ...f, sample: true })),
      ...db.users.filter((u) => u.role === 'founder').map((u) => ({
        id: u.id, name: u.name, roleTitle: u.roleTitle || 'Founder', startupId: u.startupId, city: u.city, skills: u.skills || [], bio: u.bio || '', sample: false
      }))
    ];
    const listedStartups = (db) => allStartups(db).filter((s) => s.listed !== false);
    const openCount = (db, startupId) => allOpps(db).filter((o) => o.startupId === startupId && o.status === 'open').length;
    const decorateOpp = (db, o) => {
      const st = allStartups(db).find((s) => s.id === o.startupId);
      return { ...o, startupName: st ? st.name : 'Unknown startup', startupIndustry: st ? st.industry : '' };
    };

    return {
      mode: 'local',
      storageOk: () => storageOk,

      async init() {
        // Earlier prototype builds saved plain-text passwords. Remove those keys rather than carry them over.
        try { LEGACY_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
        const db = load();
        const u = me(db);
        return publicUser(u);
      },

      /* ---- auth ---- */
      async register(input) {
        const db = load();
        const role = input.role;
        if (!['student', 'founder', 'investor'].includes(role)) throw new StoreError('validation', 'Choose a student, founder or investor account.', 'role');
        const name = clean(input.name, 80), email = clean(input.email, 120).toLowerCase(), city = clean(input.city, 60);
        if (name.length < 2) throw new StoreError('validation', 'Enter your full name.', 'name');
        if (!isEmail(email)) throw new StoreError('validation', 'Enter a valid email address.', 'email');
        if (!city) throw new StoreError('validation', 'Enter your city.', 'city');
        if (String(input.password || '').length < 8) throw new StoreError('validation', 'Use a password with at least 8 characters.', 'password');
        if (db.users.some((u) => u.email === email)) throw new StoreError('conflict', 'An account with this email already exists. Log in instead.', 'email');
        const { salt, hash } = await hashPassword(input.password);
        const user = {
          id: 'u-' + rand(), role, name, email, city, salt, hash, createdAt: nowIso(),
          settings: { notifyApplications: true, shareEmailByDefault: false, theme: 'system' }, skills: [], bio: ''
        };
        if (role === 'student') {
          const college = clean(input.college, 100), focus = clean(input.focus, 100);
          if (!college) throw new StoreError('validation', 'Enter your college or university.', 'college');
          if (!focus) throw new StoreError('validation', 'Tell us what you are studying.', 'focus');
          Object.assign(user, { college, focus, skills: list(input.skills) });
        } else if (role === 'founder') {
          const startupName = clean(input.startupName, 80);
          if (!startupName) throw new StoreError('validation', 'Enter your startup name.', 'startupName');
          if (!seed.industries.includes(input.industry)) throw new StoreError('validation', 'Choose an industry.', 'industry');
          if (!seed.stages.includes(input.stage)) throw new StoreError('validation', 'Choose a stage.', 'stage');
          const desc = clean(input.startupDesc, 160);
          if (desc.length < 10) throw new StoreError('validation', 'Describe your startup in one sentence (at least 10 characters).', 'startupDesc');
          const startup = {
            id: slug(startupName) + '-' + rand().slice(0, 4), name: startupName, industry: input.industry, stage: input.stage, city,
            founderId: user.id, ownerId: user.id, desc, about: '', model: '', traction: '', website: '', listed: true, createdAt: nowIso()
          };
          db.startups.push(startup);
          Object.assign(user, { startupId: startup.id, roleTitle: clean(input.roleTitle, 60) || 'Founder', focus: input.industry });
        } else {
          if (!['angel', 'fund', 'venture', 'other'].includes(input.investorType)) throw new StoreError('validation', 'Choose your investor type.', 'investorType');
          if (!seed.industries.includes(input.investorFocus)) throw new StoreError('validation', 'Choose an investment focus.', 'investorFocus');
          if (!seed.stages.includes(input.investorStage)) throw new StoreError('validation', 'Choose a preferred startup stage.', 'investorStage');
          Object.assign(user, { investorType: input.investorType, focus: input.investorFocus, stagePreference: input.investorStage, investorNote: clean(input.investorNote, 240) });
        }
        db.users.push(user);
        const welcome = role === 'student'
          ? 'Welcome to CATALYST. Complete your profile, then browse startups and opportunities.'
          : role === 'founder'
            ? 'Welcome to CATALYST. Complete your startup profile, then post your first opportunity.'
            : 'Welcome to CATALYST. Explore startups and discover founders to meet.';
        notify(db, user.id, 'welcome', welcome, role === 'founder' ? 'my-startup.html' : role === 'investor' ? 'investor-dashboard.html' : 'profile.html');
        save(db);
        localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, expires: new Date(Date.now() + SESSION_DAYS * 864e5).toISOString() }));
        return publicUser(user);
      },
      async login(email, password) {
        const db = load();
        const u = db.users.find((x) => x.email === clean(email, 120).toLowerCase());
        const bad = new StoreError('auth', 'Email or password is incorrect.');
        if (!u) { await hashPassword(String(password || ''), null).catch(() => {}); throw bad; } // keep timing similar
        const { hash } = await hashPassword(String(password || ''), u.salt);
        if (!sameHash(hash, u.hash)) throw bad;
        try { localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: u.id, expires: new Date(Date.now() + SESSION_DAYS * 864e5).toISOString() })); }
        catch { throw new StoreError('storage', 'Your browser blocked saving your session. Check that storage is enabled for this site.'); }
        return publicUser(u);
      },
      async logout() { try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } },

      /* ---- profile & settings ---- */
      async updateProfile(patch) {
        const db = load(); const u = requireUser(db);
        const name = clean(patch.name, 80), city = clean(patch.city, 60);
        if (name.length < 2) throw new StoreError('validation', 'Enter your full name.', 'name');
        if (!city) throw new StoreError('validation', 'Enter your city.', 'city');
        u.name = name; u.city = city; u.bio = clean(patch.bio, 500); u.skills = list(patch.skills);
        if (u.role === 'student') {
          const college = clean(patch.college, 100), focus = clean(patch.focus, 100);
          if (!college) throw new StoreError('validation', 'Enter your college or university.', 'college');
          if (!focus) throw new StoreError('validation', 'Tell us what you are studying.', 'focus');
          u.college = college; u.focus = focus;
          u.link = clean(patch.link, 200);
          if (u.link && !isUrl(u.link)) throw new StoreError('validation', 'Enter a full link starting with https://', 'link');
        } else { u.roleTitle = clean(patch.roleTitle, 60) || 'Founder'; }
        save(db); return publicUser(u);
      },
      async updateSettings(patch) {
        const db = load(); const u = requireUser(db);
        const s = u.settings || {};
        if ('notifyApplications' in patch) s.notifyApplications = !!patch.notifyApplications;
        if ('shareEmailByDefault' in patch) s.shareEmailByDefault = !!patch.shareEmailByDefault;
        if ('theme' in patch && ['system', 'light', 'dark'].includes(patch.theme)) s.theme = patch.theme;
        u.settings = s; save(db); return publicUser(u);
      },
      async changePassword(current, next) {
        const db = load(); const u = requireUser(db);
        const { hash } = await hashPassword(String(current || ''), u.salt);
        if (!sameHash(hash, u.hash)) throw new StoreError('auth', 'Your current password is incorrect.', 'current');
        if (String(next || '').length < 8) throw new StoreError('validation', 'Use a new password with at least 8 characters.', 'next');
        Object.assign(u, await hashPassword(next)); save(db);
      },
      async deleteAccount(password) {
        const db = load(); const u = requireUser(db);
        const { hash } = await hashPassword(String(password || ''), u.salt);
        if (!sameHash(hash, u.hash)) throw new StoreError('auth', 'That password is incorrect.', 'password');
        const ownedOpps = db.opportunities.filter((o) => db.startups.find((s) => s.id === o.startupId && s.ownerId === u.id)).map((o) => o.id);
        db.applications = db.applications.filter((a) => a.studentId !== u.id && !ownedOpps.includes(a.oppId));
        db.opportunities = db.opportunities.filter((o) => !ownedOpps.includes(o.id));
        db.startups = db.startups.filter((s) => s.ownerId !== u.id);
        db.notifications = db.notifications.filter((n) => n.userId !== u.id);
        db.users = db.users.filter((x) => x.id !== u.id);
        save(db); localStorage.removeItem(SESSION_KEY);
      },
      async resetPrototype() { try { localStorage.removeItem(DB_KEY); localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } memory = null; },

      /* ---- discovery ---- */
      async listStartups() {
        const db = load();
        return clone(listedStartups(db).map((s) => ({ ...s, openRoles: openCount(db, s.id) })));
      },
      async getStartup(idOrName) {
        const db = load(); const key = String(idOrName || '').toLowerCase();
        const s = allStartups(db).find((x) => x.id === idOrName || x.name.toLowerCase() === key);
        if (!s) return null;
        const owner = me(db);
        if (s.listed === false && !(owner && owner.id === s.ownerId)) return null;
        const founders = allFounders(db).filter((f) => f.startupId === s.id || f.id === s.founderId);
        const opps = allOpps(db).filter((o) => o.startupId === s.id && (o.status === 'open' || (owner && owner.id === s.ownerId))).map((o) => decorateOpp(db, o));
        return clone({ ...s, founders, opportunities: opps, isOwner: !!(owner && owner.id === s.ownerId) });
      },
      async getFounder(idOrName) {
        const db = load(); const key = String(idOrName || '').toLowerCase();
        const f = allFounders(db).find((x) => x.id === idOrName || x.name.toLowerCase() === key);
        if (!f) return null;
        const st = allStartups(db).find((s) => s.id === f.startupId && s.listed !== false);
        const opps = st ? allOpps(db).filter((o) => o.startupId === st.id && o.status === 'open').map((o) => decorateOpp(db, o)) : [];
        return clone({ ...f, startup: st || null, opportunities: opps });
      },
      async listFounders() { return clone(allFounders(load())); },
      async listOpportunities() {
        const db = load(); const listed = new Set(listedStartups(db).map((s) => s.id));
        return clone(allOpps(db).filter((o) => o.status === 'open' && listed.has(o.startupId)).map((o) => decorateOpp(db, o)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      },
      async getOpportunity(idOrTitle) {
        const db = load(); const key = String(idOrTitle || '').toLowerCase();
        const o = allOpps(db).find((x) => x.id === idOrTitle || x.title.toLowerCase() === key);
        if (!o) return null;
        const st = allStartups(db).find((s) => s.id === o.startupId);
        const viewer = me(db);
        const isOwner = !!(viewer && st && st.ownerId === viewer.id);
        if (o.status !== 'open' && !isOwner) {
          const mine = viewer && db.applications.find((a) => a.oppId === o.id && a.studentId === viewer.id);
          if (!mine) return null;
        }
        const application = viewer && viewer.role === 'student' ? db.applications.find((a) => a.oppId === o.id && a.studentId === viewer.id) : null;
        const applicantCount = isOwner ? db.applications.filter((a) => a.oppId === o.id && a.status !== 'Withdrawn').length : undefined;
        return clone({ ...decorateOpp(db, o), startup: st ? { id: st.id, name: st.name, city: st.city, industry: st.industry, stage: st.stage } : null, isOwner, application: application || null, applicantCount });
      },

      /* ---- founder: startup & opportunities ---- */
      async getMyStartup() {
        const db = load(); const u = requireUser(db, 'founder');
        return clone(db.startups.find((s) => s.id === u.startupId) || null);
      },
      async updateStartup(patch) {
        const db = load(); const u = requireUser(db, 'founder');
        const s = db.startups.find((x) => x.id === u.startupId);
        if (!s) throw new StoreError('notfound', 'We could not find your startup profile.');
        const name = clean(patch.name, 80), desc = clean(patch.desc, 160);
        if (!name) throw new StoreError('validation', 'Enter your startup name.', 'name');
        if (!seed.industries.includes(patch.industry)) throw new StoreError('validation', 'Choose an industry.', 'industry');
        if (!seed.stages.includes(patch.stage)) throw new StoreError('validation', 'Choose a stage.', 'stage');
        if (desc.length < 10) throw new StoreError('validation', 'Describe your startup in one sentence (at least 10 characters).', 'desc');
        const website = clean(patch.website, 200);
        if (website && !isUrl(website)) throw new StoreError('validation', 'Enter a full link starting with https://', 'website');
        Object.assign(s, { name, industry: patch.industry, stage: patch.stage, city: clean(patch.city, 60) || s.city, desc, about: clean(patch.about, 1500), model: clean(patch.model, 80), traction: clean(patch.traction, 200), website, listed: !!patch.listed });
        save(db); return clone(s);
      },
      async listMyOpportunities() {
        const db = load(); const u = requireUser(db, 'founder');
        const mine = db.opportunities.filter((o) => o.startupId === u.startupId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return clone(mine.map((o) => ({ ...decorateOpp(db, o), applicantCount: db.applications.filter((a) => a.oppId === o.id && a.status !== 'Withdrawn').length })));
      },
      async saveOpportunity(input, id) {
        const db = load(); const u = requireUser(db, 'founder');
        const type = input.type, title = clean(input.title, 90), desc = clean(input.desc, 1500);
        if (!seed.opportunityTypes.includes(type)) throw new StoreError('validation', 'Choose Internship, Freelance, Competition or Co-founder.', 'type');
        if (title.length < 4) throw new StoreError('validation', 'Give the opportunity a clear title.', 'title');
        if (!seed.modes.includes(input.mode)) throw new StoreError('validation', 'Choose Remote, Hybrid or On-site.', 'mode');
        if (desc.length < 40) throw new StoreError('validation', 'Describe the role in at least 40 characters so students know what to expect.', 'desc');
        const fields = { type, title, desc, mode: input.mode, city: clean(input.city, 60), comp: clean(input.comp, 60) || 'To be discussed', duration: clean(input.duration, 40) || 'To be discussed', skills: list(input.skills) };
        let o;
        if (id) {
          o = db.opportunities.find((x) => x.id === id && x.startupId === u.startupId);
          if (!o) throw new StoreError('forbidden', 'You can only edit your own opportunities.');
          Object.assign(o, fields);
        } else {
          o = { id: 'opp-' + rand(), startupId: u.startupId, status: 'open', createdAt: nowIso(), ...fields };
          db.opportunities.push(o);
        }
        save(db); return clone(o);
      },
      async setOpportunityStatus(id, status) {
        const db = load(); const u = requireUser(db, 'founder');
        const o = db.opportunities.find((x) => x.id === id && x.startupId === u.startupId);
        if (!o) throw new StoreError('forbidden', 'You can only change your own opportunities.');
        if (!['open', 'closed'].includes(status)) throw new StoreError('validation', 'Unknown status.');
        o.status = status; save(db); return clone(o);
      },

      /* ---- applications ---- */
      async applyTo(oppId, input) {
        const db = load(); const u = requireUser(db, 'student');
        const o = allOpps(db).find((x) => x.id === oppId);
        if (!o || o.status !== 'open') throw new StoreError('notfound', 'This opportunity is no longer open.');
        const note = clean(input.note, 800);
        if (note.length < 20) throw new StoreError('validation', 'Tell the team a little about why you are a good fit (at least 20 characters).', 'note');
        const link = clean(input.link, 200);
        if (link && !isUrl(link)) throw new StoreError('validation', 'Enter a full link starting with https://', 'link');
        const existing = db.applications.find((a) => a.oppId === oppId && a.studentId === u.id);
        if (existing && existing.status !== 'Withdrawn') throw new StoreError('conflict', 'You have already applied to this opportunity.');
        const snapshot = { name: u.name, city: u.city, college: u.college || '', focus: u.focus || '', skills: u.skills || [], bio: u.bio || '' };
        if (input.shareEmail) snapshot.email = u.email;
        const app = existing || { id: 'a-' + rand(), oppId, studentId: u.id, history: [] };
        Object.assign(app, { note, link, shareEmail: !!input.shareEmail, applicant: snapshot, status: 'Submitted', updatedAt: nowIso() });
        if (!existing) { app.createdAt = nowIso(); db.applications.push(app); }
        app.history.push({ status: 'Submitted', at: nowIso() });
        const st = allStartups(db).find((s) => s.id === o.startupId);
        if (st && st.ownerId) notify(db, st.ownerId, 'application', `${u.name} applied for ${o.title}.`, 'applicants.html?opp=' + encodeURIComponent(o.id));
        save(db); return clone(app);
      },
      async listMyApplications() {
        const db = load(); const u = requireUser(db, 'student');
        return clone(db.applications.filter((a) => a.studentId === u.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((a) => {
          const o = allOpps(db).find((x) => x.id === a.oppId);
          return { ...a, opportunity: o ? decorateOpp(db, o) : null };
        }));
      },
      async withdrawApplication(id) {
        const db = load(); const u = requireUser(db, 'student');
        const a = db.applications.find((x) => x.id === id && x.studentId === u.id);
        if (!a) throw new StoreError('forbidden', 'You can only withdraw your own applications.');
        if (!ACTIVE_STATUSES.includes(a.status)) throw new StoreError('conflict', 'This application can no longer be withdrawn.');
        a.status = 'Withdrawn'; a.updatedAt = nowIso(); a.history.push({ status: 'Withdrawn', at: a.updatedAt });
        const o = allOpps(db).find((x) => x.id === a.oppId);
        const st = o && allStartups(db).find((s) => s.id === o.startupId);
        if (st && st.ownerId) notify(db, st.ownerId, 'application', `${u.name} withdrew their application for ${o.title}.`, 'applicants.html?opp=' + encodeURIComponent(o.id));
        save(db); return clone(a);
      },
      async listApplicants() {
        const db = load(); const u = requireUser(db, 'founder');
        const mineIds = new Set(db.opportunities.filter((o) => o.startupId === u.startupId).map((o) => o.id));
        return clone(db.applications.filter((a) => mineIds.has(a.oppId)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((a) => {
          const o = db.opportunities.find((x) => x.id === a.oppId);
          const { studentId, ...rest } = a;
          return { ...rest, opportunity: { id: o.id, title: o.title, type: o.type } };
        }));
      },
      async updateApplicationStatus(id, status) {
        const db = load(); const u = requireUser(db, 'founder');
        if (!seed.founderStatuses.includes(status)) throw new StoreError('validation', 'Choose a valid status.');
        const a = db.applications.find((x) => x.id === id);
        const o = a && db.opportunities.find((x) => x.id === a.oppId && x.startupId === u.startupId);
        if (!a || !o) throw new StoreError('forbidden', 'You can only review applicants to your own opportunities.');
        if (a.status === 'Withdrawn') throw new StoreError('conflict', 'This applicant has withdrawn their application.');
        if (a.status === status) return clone(a);
        a.status = status; a.updatedAt = nowIso(); a.history.push({ status, at: a.updatedAt });
        const st = db.startups.find((s) => s.id === o.startupId);
        notify(db, a.studentId, 'status', `${st ? st.name : 'A startup'} updated your application for ${o.title}: ${status}.`, 'applications.html');
        save(db); return clone(a);
      },

      /* ---- notifications ---- */
      async listNotifications() {
        const db = load(); const u = requireUser(db);
        return clone(db.notifications.filter((n) => n.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      },
      async markNotificationRead(id) {
        const db = load(); const u = requireUser(db);
        const n = db.notifications.find((x) => x.id === id && x.userId === u.id);
        if (n && !n.read) { n.read = true; save(db); }
      },
      async markAllNotificationsRead() {
        const db = load(); const u = requireUser(db);
        db.notifications.forEach((n) => { if (n.userId === u.id) n.read = true; });
        save(db);
      }
    };
  })();

  /* ---------------------------------------------------------------- Public facade */
  const adapter = window.CATALYST_BACKEND || LocalAdapter;
  const store = {
    StoreError,
    mode: adapter.mode || 'remote',
    user: null,
    ACTIVE_STATUSES,
    async ready() { if (!store._ready) store._ready = adapter.init().then((u) => { store.user = u; return u; }).catch((e) => { store.initError = e; store.user = null; return null; }); return store._ready; },
    async register(i) { store.user = await adapter.register(i); return store.user; },
    async login(e, p) { store.user = await adapter.login(e, p); return store.user; },
    async logout() { await adapter.logout(); store.user = null; },
    async updateProfile(p) { store.user = await adapter.updateProfile(p); return store.user; },
    async updateSettings(p) { store.user = await adapter.updateSettings(p); return store.user; },
    async deleteAccount(p) { await adapter.deleteAccount(p); store.user = null; },
    async resetPrototype() { if (adapter.resetPrototype) await adapter.resetPrototype(); store.user = null; }
  };
  ['changePassword', 'listStartups', 'getStartup', 'getFounder', 'listFounders', 'listOpportunities', 'getOpportunity', 'getMyStartup', 'updateStartup',
    'listMyOpportunities', 'saveOpportunity', 'setOpportunityStatus', 'applyTo', 'listMyApplications', 'withdrawApplication', 'listApplicants',
    'updateApplicationStatus', 'listNotifications', 'markNotificationRead', 'markAllNotificationsRead'
  ].forEach((m) => { store[m] = (...a) => adapter[m](...a); });

  window.CatalystStore = store;
})();
