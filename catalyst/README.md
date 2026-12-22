# CATALYST · Connect. Build. Scale.

A standalone multi-page front-end prototype based on the supplied CATALYST project overview and design refinement. The previous page files are not used by this site.

## Open the site

Open `index.html` in a modern browser. Fonts, GSAP, ScrollTrigger and Lenis load from CDNs when the browser has an internet connection. The core page layout and interactions remain available without those animation libraries.

## Pages

- `index.html` — entry point and audience selector
- `students.html` — student and aspiring founder experience
- `investors.html` — investor discovery experience
- `about.html`, `how-it-works.html`, `contact.html`
- `startups.html`, `startup-details.html`, `opportunities.html`, `opportunity-details.html`
- `fish-tank.html`, `search.html`, `learning.html`, `problem-statements.html`, `ecells.html`
- `login.html`, `register.html`
- `student-dashboard.html`, `founder-dashboard.html`, `investor-dashboard.html`
- `profile.html`, `founder-profile.html`, `messages.html`
- `privacy.html`, `terms.html`, `incorporation.html`

Startup listings, people, opportunities, metrics and messages are clearly presented as fictional prototype examples. Forms and application actions provide local feedback only; authentication, messaging, applications, account creation, file storage and introductions need backend services before production.

## Structure

```text
catalyst-fresh/
├── index.html
├── *.html
├── css/
│   ├── variables.css
│   └── style.css
├── js/
│   └── main.js
└── assets/
    ├── icons/
    └── images/hero/
```

The landing experiences use original generated artwork. Theme choice persists in browser storage; reduced-motion preferences disable motion setup. The student and investor experiences have separate registration roles and dashboard previews. Student interfaces do not include post creation, and investor contact details are not exposed.
"# catalyst" 
