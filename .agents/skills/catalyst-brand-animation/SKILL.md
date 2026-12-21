---
name: catalyst-brand-animation
description: Create cinematic Catalyst logo and brand animations while preserving the supplied logo artwork's exact geometry and proportions.
---

# Catalyst Brand Animation

Use the original logo as the source of truth: [`design/brand/logo.svg`](../../../design/brand/logo.svg), with brand constraints in [`design/brand/CATALYST_Brand_Guidelines.md`](../../../design/brand/CATALYST_Brand_Guidelines.md). The standalone symbol is available in `assets/icons/catalyst.svg`. Inspect the artwork and its viewBox, paths and lockup before animating it.

## Preserve the identity

- Keep the original logo's proportions, geometry, wordmark, tagline, relative placement and blue-to-purple streak angle intact. Never stretch, squash, skew, rotate or redraw the master artwork.
- The supplied SVG is a dense traced illustration. Avoid brittle path-index assumptions or rewriting its path data. If animation requires grouping, make a separate animation-ready copy and document how its layers map to the source; keep the master untouched.
- Animate reveals with masks, clipping paths, opacity, transforms on intact groups, lighting passes or overlays. Chrome, metallic reflections and extra glints are optional compositing effects around the artwork; never bake arbitrary bevels, outlines or gradients into the canonical logo.
- Keep all lockup elements legible. Use the standalone A only where the full mark cannot fit without making the tagline unreadable.

## Motion direction

Build a concise cinematic reveal with a deliberate energy arc: restrained anticipation, a precise blue-purple streak or light pass, a clean logo reveal, then the tagline. Kinetic type should preserve legibility and settle quickly. Design a matching outro by resolving the same elements, not by distorting the mark. Loading loops should be subtle, finite where possible, and never make the brand unreadable.

Choose SVG/CSS for lightweight logo reveals, GSAP for sequenced timelines and complex timing, and Three.js only when real spatial lighting or 3D interaction materially improves the result. Ensure effects degrade cleanly without WebGL. Keep the animation responsive, avoid layout shifts, pause nonessential motion offscreen, and provide a reduced-motion/static presentation. Verify the complete lockup at small sizes, on light and dark surfaces, and with animation disabled.
