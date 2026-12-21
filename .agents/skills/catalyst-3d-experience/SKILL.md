---
name: catalyst-3d-experience
description: Create immersive, responsive 3D and WebGL experiences for Catalyst with careful accessibility and GPU budgets.
---

# Catalyst 3D Experience

Use 3D when it adds a meaningful spatial story, interaction or brand moment. Inspect the existing stack before adding dependencies. In React apps, use React Three Fiber and Drei when they fit the project's React version; use Three.js directly for standalone scenes. A 3D scene is an enhancement, not a prerequisite for accessing page content or actions.

## Building the scene

- Establish a clear art direction and interaction goal before selecting geometry, shaders or effects. Catalyst's visual language favors disciplined dark neutrals, blue-violet energy and refined metallic light; use brand artwork as the reference and keep the original logo geometry intact.
- Use lighting, environment maps and metallic materials to create readable form. Reserve shader effects, particles and reflective surfaces for focal areas; avoid expensive full-screen effects that compete with text.
- Keep camera movement controlled and purposeful. Respect pointer and touch input without trapping scrolling or making essential content depend on device motion.
- Design for varied aspect ratios and viewport sizes: adjust camera framing, detail, particle density and scene composition on mobile instead of simply scaling the desktop canvas.
- Budget GPU and memory up front. Limit draw calls, geometry complexity, texture sizes, shader cost, overdraw and device pixel ratio. Reuse resources and dispose of geometries, materials, textures, render targets and listeners when scenes leave the page.
- Defer scene loading until it is near or within view when appropriate. Provide a lightweight poster, CSS treatment or static fallback for unsupported WebGL, context loss, reduced motion and slow devices. Keep meaningful headings and actions in accessible DOM.
- Make interaction discoverable and keyboard alternatives available. Avoid conveying essential information only through color, movement, sound or 3D orientation.
- Check runtime errors, resize behavior, context cleanup and performance on representative low- and high-capability devices. Reduce quality progressively before removing core content.

Keep the experience immersive but subordinate to the site's purpose, readable content and performance budget.
