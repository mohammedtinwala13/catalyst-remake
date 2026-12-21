# CATALYST · Connect. Build. Scale.

A multi-page HTML/CSS/JS application for students, founders and investors: startup discovery, internships and co-founder opportunities, applications, and notifications. It is still a static site (no framework, no build step).

> **Prototype data layer.** No authentication service or database is configured in this repository. By default the app runs on a *local prototype adapter* that keeps accounts, startups, opportunities, applications and notifications in this browser's `localStorage`. That is **not secure and not shared**: nothing syncs between devices or users, and anyone with access to the browser profile can read or edit it. Passwords are salted and hashed (PBKDF2-SHA-256) before they are stored, but this is for demonstration only. All sample startups, people and roles are fictional.

## Run it

```bash
npm install          # only needed for the tests
npm start            # serves the site at http://localhost:4173
```

Opening `index.html` directly also works in most browsers; password hashing needs a secure context, so prefer `npm start` (localhost) or https.

## Tests

```bash
npm test             # Playwright: desktop (1440px) + mobile (Pixel 7) projects
```

- `tests/catalyst.spec.js` — landing journey (rail, mobile indicator, atmosphere, reduced motion), registration/login validation, role guards, discovery filters, apply → review → notify across student and founder accounts, privacy of contact details, settings, layout overflow and console errors.
- `tests/a11y.spec.js` — axe-core WCAG 2.x A/AA scans in dark and light themes, including signed-in pages and dialogs.

If your machine has a different Chromium than Playwright expects, set `CHROMIUM_PATH=/path/to/chrome`.

## Pages

| Area | Pages |
| --- | --- |
| Landing | `index.html` (hero scroll story + jump bar, founders / students / investors, how it works, what's open, join) |
| Account | `register.html` (student, founder or investor), `login.html`, `profile.html` (profile, password, preferences, delete account), `notifications.html` |
| Students | `student-dashboard.html`, `applications.html` |
| Founders | `founder-dashboard.html`, `my-startup.html`, `manage-opportunities.html`, `applicants.html` |
| Discovery | `startups.html`, `startup-details.html?id=`, `founder-profile.html?id=`, `opportunities.html`, `opportunity-details.html?id=`, `search.html` |
| Info | `about.html`, `how-it-works.html`, `contact.html`, `privacy.html`, `terms.html` |

Older marketing/prototype pages remain in the repo (`students.html`, `investors.html`, `fish-tank.html`, `learning.html`, `problem-statements.html`, `ecells.html`, `incorporation.html`, `messages.html`). The investor workspace is available after creating an investor account; the other listed pages are outside the current product scope.

## Structure

```text
js/
  seed-data.js       fictional sample startups, founders, opportunities
  store.js           async data layer + local prototype adapter
  app-core.js        shell (role-aware header/footer), forms/dialog/toast helpers, route guards, login + register
  app-discovery.js   startups, opportunities, details, founder profile, apply flow, search
  app-workspace.js   dashboards, applications, founder tools, notifications, profile & settings
  home-motion.js     landing page (scroll story, jump bar, sections)
  particle-story.js  WebGL particle animation used by the landing page only
  shape-data.js      generated point data for the animation (rebuild: node tools/build-shapes.mjs)
  home.js            previous landing page; index.html no longer loads it
  main.js            remaining legacy marketing pages
css/
  variables.css, style.css   legacy base (re-pointed at the design tokens by app.css)
  app.css                    application layer built on design/system/catalyst-tokens.css
  catalyst-site.css          type, header, landing page, sign-in/sign-up, skills picker (theme tokens only)
  home-motion.css            landing page scroll story and sections (theme tokens only)
fonts/                       self-hosted Michroma (headings) and Hanken Grotesk (text)
design/                      brand assets, tokens, components, guidelines
```

## Connecting a backend

Every UI call goes through `window.CatalystStore`, and every method is async. To use a real service, define `window.CATALYST_BACKEND` **before** `js/store.js` loads, as an object with `mode: 'remote'` and the same methods as `LocalAdapter` in `store.js`:

`init, register, login, logout, updateProfile, updateSettings, changePassword, deleteAccount, listStartups, getStartup, getFounder, listFounders, listOpportunities, getOpportunity, getMyStartup, updateStartup, listMyOpportunities, saveOpportunity, setOpportunityStatus, applyTo, listMyApplications, withdrawApplication, listApplicants, updateApplicationStatus, listNotifications, markNotificationRead, markAllNotificationsRead`

Throw `CatalystStore.StoreError`-shaped errors (`{ code, message, field }`) and the forms will show them inline. When a backend is present the "local prototype" notices disappear. The local adapter already models the rules a server must enforce: role and ownership checks, one application per student per opportunity, founder-only status changes, and applicant email shared only when the student opts in.

## Design notes

- Application pages use the documented tokens in `design/system/catalyst-tokens.css` (dark and light themes). Filled controls use `--cx-action` (the brand blue, darkened in dark theme) so white text meets 4.5:1.
- Landing CSS uses only theme tokens (no fixed hex colours), so light and dark mode change together. The landing story is a dependency-free WebGL animation in four scroll scenes: a person reaching for a startup, founders, students and investors around it, lift-off, and the C mark. It has a pause button, shows still scenes under `prefers-reduced-motion`, and falls back to the static mark without WebGL.
- Opportunity types: Internship, Freelance, Competition, Co-founder. Skills are chosen from a multi-select list (`seed.skills`) and can also be typed.
- The header and hero use the supplied geometric C mark and the attached CATALYST wordmark artwork. The wordmark is masked from the supplied image so it stays clean on both theme backgrounds.
- The theme switch persists the user's choice.
