---
name: catalyst-ui-engineering
description: Build and improve Catalyst interfaces with React or Next.js, reusable components, reliable data flows, and production-minded quality.
---

# Catalyst UI Engineering

Deliver functional, maintainable interfaces that fit the existing Catalyst project. Inspect the repository, installed dependencies, framework conventions, routing, data sources, design tokens and existing components before choosing an implementation. The current `catalyst-fresh` site is a multi-page HTML/CSS/JS prototype; do not migrate it to React or Next.js unless requested. When working in a React or Next.js app, follow its established version and rendering conventions.

## Implementation guidance

- Organize components around reusable behavior and clear ownership. Keep page composition readable; extract shared UI where reuse is real, and avoid abstraction that hides simple interactions.
- Use Tailwind when the project already uses it or the task calls for it. Reuse design tokens and accessible component patterns rather than layering conflicting utility systems or arbitrary one-off values.
- Respect the framework's routing and server/client boundaries. Put state near its consumers; choose local state, URL state, context or a data library according to scope and persistence needs.
- Integrate backends through the project's existing client and API conventions. Handle loading, empty, success and failure states; validate inputs on both client and server where applicable; never expose secrets in browser code.
- Make forms usable with labels, helpful errors, sensible input types, keyboard support and clear submission feedback. Preserve user input when recoverable failures occur.
- Treat responsive behavior and accessibility as part of implementation: semantic HTML, keyboard access, visible focus, appropriate names, contrast, reduced motion, and layouts that work at narrow widths.
- Keep interfaces production-ready: avoid dead controls and fake success states when real functionality is expected, manage async errors, clean up subscriptions/listeners, and use stable keys and predictable state transitions.
- Optimize measured bottlenecks and likely large costs: avoid needless client JavaScript, repeated rendering, oversized images and expensive effects. Prefer code splitting or deferred loading where it improves real user experience.
- Use Playwright for user-visible flows when the project has it and the change warrants browser-level coverage. Verify meaningful behavior across relevant viewport sizes; do not create brittle tests tied to implementation details.

Before finishing, review the changed flows for missing states, broken links, console/runtime issues and responsive regressions. Preserve the project's existing style and avoid unrelated rewrites.
