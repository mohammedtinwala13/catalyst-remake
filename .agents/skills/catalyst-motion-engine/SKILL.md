---
name: catalyst-motion-engine
description: Design and implement polished web motion, scroll narratives and micro-interactions for Catalyst interfaces.
---

# Catalyst Motion Engine

Make movement clarify hierarchy, feedback or storytelling. Inspect the project's existing animation libraries and lifecycle patterns first. Prefer one coordinated motion system per experience; do not add GSAP, Framer Motion or Lenis if the project already has an adequate solution or the interaction does not justify another dependency.

## Choosing and composing motion

- Use GSAP timelines for tightly sequenced scenes or complex choreography; use ScrollTrigger for scroll-linked scenes; use Framer Motion for component-state transitions and gesture-driven UI. Lenis is optional for a deliberately smoothed scroll narrative and must remain compatible with native scrolling, anchors and ScrollTrigger updates.
- For scroll-based storytelling, make progress track the story and provide a readable non-animated path. Keep pinned sections short and ensure content remains reachable on touch devices and short viewports.
- Use parallax, page transitions, magnetic buttons, interactive cards, SVG morphs and kinetic typography selectively. Keep controls predictable, preserve hit targets, and never let motion delay access to content or navigation.
- Favor clear staging and well-tuned easing over constant movement. Give micro-interactions quick, consistent feedback; use longer timing only for meaningful scene changes. Avoid competing simultaneous effects.
- Animate transforms and opacity where suitable. Avoid animating layout-heavy properties every frame; manage will-change sparingly. Scope timelines to their components and clean up triggers, listeners and animation state on unmount/navigation.
- Respect `prefers-reduced-motion`: remove parallax and nonessential scroll choreography, replace large movement with brief opacity or static states, and retain all content and feedback.
- Keep motion responsive and performant on lower-powered devices. Reduce particle counts, blur, pinned complexity and simultaneous work when necessary; pause decorative offscreen motion.

Test actual scroll, navigation, focus and touch behavior, including direct loads at deep routes. Check reduced-motion behavior and confirm animation teardown does not leave hidden content or stale styles. Motion should feel fluid, intentional and premium while serving Catalyst's content and brand.
