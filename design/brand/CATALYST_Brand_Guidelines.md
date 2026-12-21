# CATALYST --- Brand Guidelines

**Tagline:** PEOPLE • IDEAS • CAPITAL • GROWTH\
**Version:** 1.0 --- Working guideline

> This document defines the recommended brand direction for CATALYST.
> Exact logo colour values, fonts, clear-space measurements and approved
> variants must be verified against the original vector artwork before
> being treated as final.

## 1. Brand foundation

### Purpose

CATALYST connects people with startup opportunities, ideas and growth.
The platform helps students discover startups, co-founder opportunities
and internships, and helps founders find relevant people and
opportunities.

### Brand promise

Make meaningful startup connections easier to discover and act on.

### Personality

-   **Ambitious:** forward-looking and opportunity-oriented.
-   **Intelligent:** clear, considered and purposeful.
-   **Energetic:** progressive without feeling chaotic.
-   **Premium:** polished, confident and disciplined.
-   **Approachable:** welcoming to students and early-stage founders.

Avoid a gaming, crypto, generic corporate-portal or overly flashy SaaS
appearance.

## 2. Logo guidelines

### Primary logo

Use the supplied CATALYST logo as the source of truth. Its visible
components are: - Geometric A symbol. - Blue-to-purple diagonal energy
streak. - CATALYST wordmark. - PEOPLE • IDEAS • CAPITAL • GROWTH
tagline.

Use the complete lockup for brand introductions, website footers,
presentations and formal placements.

### Symbol

The A symbol may be used independently for a favicon, app icon, compact
navigation, loading indicator or social avatar when the full lockup is
impractical.

### Logo integrity

**Always:** - Preserve geometry, proportions and the relationship
between all logo elements. - Use vector or high-resolution source
artwork. - Maintain sufficient contrast and clear space. - Keep the
tagline legible.

**Never:** - Stretch, squash, rotate, skew or redraw the logo. - Change
the angle or shape of the energy streak. - Apply arbitrary gradients,
outlines, bevels or 3D effects to the master artwork. - Place it over
busy imagery without a contrast treatment. - Recreate the wordmark with
an unapproved substitute font.

### Clear space and sizing

As a provisional rule, maintain clear space around the logo at least
equal to the height of the symbol's central stroke. Confirm the precise
measurement from the SVG master. At small sizes, use the standalone
symbol rather than shrinking the complete lockup until the tagline is
unreadable.

### Backgrounds

Prefer deep charcoal, near-black, or a clean light neutral with an
approved contrasting logo variant. Over imagery, use a quiet area or
subtle overlay. Do not allow the streak to disappear into the
background.

## 3. Colour system

### Colour direction

The identity is built around electric blue, violet/purple, deep
black/charcoal and metallic white. Blue and violet connect to the logo's
energy streak; dark neutrals provide contrast.

### Provisional digital tokens

These are starting values, **not sampled or verified logo colours**.
Sample the original logo and approve final values before production.

  ---------------------------------------------------------------------------------------------
  Token                   Provisional value                             Use
  ----------------------- --------------------------------------------- -----------------------
  Brand blue              `#287BFF`                                     Primary accent, links,
                                                                        active states

  Brand violet            `#7650E8`                                     Secondary accent,
                                                                        gradient endpoint

  Brand gradient          `linear-gradient(110deg, #287BFF, #7650E8)`   Signature accents

  Background              `#080A10`                                     Main dark background

  Surface                 `#111522`                                     Cards and panels

  Raised surface          `#191F2E`                                     Menus, dialogs,
                                                                        elevated cards

  Primary text            `#F5F7FC`                                     Main text on dark
                                                                        surfaces

  Secondary text          `#A7B0C2`                                     Supporting text

  Subtle border           `#293044`                                     Dividers and outlines

  White                   `#FFFFFF`                                     High-contrast
                                                                        highlights
  ---------------------------------------------------------------------------------------------

### Usage rules

-   Use dark neutrals for most of the interface.
-   Use blue for primary actions, links, focus states and key
    information.
-   Use violet as a supporting accent.
-   Reserve gradients for focal points, hero lighting and selected
    accents.
-   Avoid applying bright gradients to every card, heading and button.
-   Never communicate status by colour alone; include labels or icons.

### Light theme

If a light theme is supported, design it deliberately: white or
soft-neutral backgrounds, charcoal text, subtle borders, blue primary
actions and violet secondary accents. Do not simply invert dark-theme
values. Check contrast, borders and shadows independently.

## 4. Typography

### Direction

Use modern, confident and highly legible typography. Pair one
distinctive display face with one readable interface family.

### Suggested candidates

-   Display: **Space Grotesk** or **Sora**.
-   Body/UI: **Inter** or **Manrope**.

These are recommendations, not confirmed existing brand fonts. Select
one display family and one interface family and use them consistently.

### Hierarchy

Define reusable styles for display/hero, H1, H2, H3, body-large, body,
caption, navigation, button and metadata text.

### Rules

-   Use sentence case for most interface headings.
-   Reserve uppercase for the wordmark and short labels.
-   Avoid long all-caps paragraphs.
-   Use weight and size to establish hierarchy.
-   Keep body text comfortable on mobile.
-   Avoid overly tight letter spacing in paragraphs.

## 5. Visual language

### Overall aesthetic

Aim for a **premium futuristic technology** look using controlled dark
surfaces, blue-violet lighting, refined gradients, subtle glass effects,
layered depth and strong typography. The result should feel
sophisticated, not overloaded with neon.

### Layout

-   Use a consistent grid and spacing scale.
-   Align sections and components deliberately.
-   Give hero headlines and major visuals breathing room.
-   Maintain consistent page gutters.
-   Set readable maximum widths for long text.
-   Design mobile layouts intentionally rather than merely compressing
    desktop.

### Cards and panels

Use clear hierarchy, restrained borders and shadows, consistent corner
radii, and visible hover/focus states. Avoid excessive blur, glow and
decoration.

### Buttons

Define primary, secondary, tertiary and destructive variants. Include
hover, pressed, disabled, loading and keyboard-focus states. Animation
must not be the only indication that a control is interactive.

### Imagery

Use relevant, high-quality imagery around startups, people,
collaboration and opportunity. AI-generated imagery may support
atmospheric backgrounds, but must never replace the real logo or
fabricate product screenshots.

## 6. Motion identity

### Principles

Motion should communicate identity, hierarchy, feedback and transitions.
It should be smooth, purposeful, confident, layered and consistent---not
movement for its own sake.

### Signature motion

Treat the blue-purple energy streak as the key motion motif. It may
inspire logo reveals, short transitions, hero lighting, loading states
and section accents. Do not animate it continuously everywhere.

### Suggested logo reveal

1.  Start with a dark or neutral background.
2.  Introduce restrained atmospheric light.
3.  Reveal the geometric A without changing its shape.
4.  Sweep the blue-purple streak across or alongside it.
5.  Reveal the CATALYST wordmark.
6.  Reveal the tagline.
7.  Settle into a stable, readable lockup.

Keep it short and provide a static fallback.

### Website motion

Appropriate techniques include kinetic typography in selected hero
moments, staggered reveals, scroll-triggered section entrances, subtle
parallax, refined card hovers and smooth modal/page transitions.

Keep marketing pages expressive. Keep application workflows restrained
and fast.

### Tool guidance

-   **CSS:** simple transitions and hover states.
-   **GSAP:** complex timelines and scroll-driven storytelling.
-   **Motion for React:** component and interface transitions.
-   **SVG:** scalable logo and vector animation.
-   **Three.js / React Three Fiber:** 3D scenes only when they add
    meaningful value.
-   **Lottie or Rive:** reusable motion assets where appropriate.

Avoid implementing the same animation in multiple libraries.

### Performance and accessibility

Respect `prefers-reduced-motion`; provide static or simplified
alternatives; lazy-load expensive 3D scenes; reduce particle counts on
mobile; avoid layout-triggering animation; keep text readable; and test
on mobile hardware.

## 7. Product experience principles

### Students

Students discover startups, co-founder opportunities and internships.
They can explore opportunities and manage applications. **Students do
not have general posting functionality.**

### Founders

Founders should be able to present their startup, discover potential
co-founders, find relevant student talent, manage supported
opportunities and review applications.

### Scope boundary

Do not add an investor-facing landing page or investor workflow unless
product requirements are explicitly changed.

### Marketing site versus application

-   **Marketing website:** expressive, cinematic and storytelling-led.
-   **Application:** clear, efficient, accessible and task-oriented.

The application must never sacrifice usability for visual effects.

## 8. Voice and copy

Use a confident, clear, ambitious and welcoming voice. Be professional
without unnecessary jargon.

-   Explain what users can actually do.
-   Use specific calls to action.
-   Keep headings concise.
-   Avoid unsupported superlatives or unverifiable claims.
-   Make onboarding instructions direct.
-   Preserve the tagline exactly: **PEOPLE • IDEAS • CAPITAL • GROWTH**.

## 9. Responsive and accessibility standards

-   Support mobile, tablet, laptop and large desktop.
-   Prevent horizontal overflow.
-   Keep navigation usable at narrow widths.
-   Use usable touch targets.
-   Support keyboard navigation and semantic HTML.
-   Label form fields and explain validation errors.
-   Provide visible focus indicators and meaningful image alternatives.
-   Respect reduced-motion settings.
-   Test both themes if both are supported.

## 10. Asset organisation

Recommended structure:

``` text
design/
├── brand/
│   ├── catalyst-logo-source.png
│   ├── catalyst-logo-primary.svg
│   ├── catalyst-symbol.svg
│   ├── catalyst-logo-light.svg
│   └── catalyst-logo-dark.svg
├── references/
│   ├── motion-reference.mp4
│   ├── website-reference-01.png
│   ├── website-reference-02.png
│   └── website-reference-03.png
└── system/
    ├── brand-guidelines.md
    ├── design-tokens.md
    └── motion-guidelines.md
```

Only add alternate logo files after they have been created and approved.
Keep original source files unchanged.

## 11. Quality-control checklist

### Brand

-   [ ] Correct logo and tagline.
-   [ ] Logo geometry and proportions preserved.
-   [ ] Consistent approved colours and typography.

### Visual design

-   [ ] Clear hierarchy, spacing and alignment.
-   [ ] Shared styles for cards and buttons.
-   [ ] Restrained gradients, glow and imagery.

### Motion

-   [ ] Every animation has a purpose.
-   [ ] Consistent timing and easing.
-   [ ] No animation blocks interaction.
-   [ ] Reduced-motion alternative exists.
-   [ ] Mobile performance is acceptable.

### Product

-   [ ] Student and founder experiences are distinct.
-   [ ] Students cannot create general posts.
-   [ ] No investor-facing experience has been added.
-   [ ] Existing backend functionality is preserved.

### Engineering

-   [ ] Responsive layouts tested.
-   [ ] Keyboard navigation and contrast checked.
-   [ ] No console errors or broken interactions.
-   [ ] Images and 3D assets optimised.
-   [ ] Browser tests pass.

## 12. Items to confirm before final brand lock

1.  Exact blue and purple values sampled from the original logo.
2.  Approved display and body fonts.
3.  Availability of an official SVG logo.
4.  Approved light- and dark-background logo variants.
5.  Exact clear-space and minimum-size measurements.
6.  Whether light theme applies to the marketing site, application, or
    both.

Until confirmed, treat the colour values and font pairings above as
provisional---not as verified original brand specifications.

------------------------------------------------------------------------

**End of CATALYST Brand Guidelines**
