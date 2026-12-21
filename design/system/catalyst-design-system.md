# CATALYST Design System

**Tagline:** PEOPLE • IDEAS • CAPITAL • GROWTH  
**Status:** Working system. Logo geometry is authoritative; digital colour values and font choices are working tokens pending formal brand approval.

## Brand foundation

CATALYST connects people with startup opportunities, ideas and growth. Its visual character is ambitious, intelligent, energetic, premium and approachable. Use deep neutrals as the foundation, electric blue and violet as focused accents, and metallic white for high-contrast moments. Controlled lighting and subtle gradients should direct attention, not decorate every surface.

The master artwork is [`../brand/logo.svg`](../brand/logo.svg); the compact symbol is [`../../assets/icons/catalyst.svg`](../../assets/icons/catalyst.svg). Preserve their geometry, proportions, wordmark, tagline and streak angle. Never redraw, stretch, skew, rotate or add effects to the master. Use the complete lockup when it remains legible; use the symbol at compact sizes. The blue and violet values below are provisional digital tokens, not claims about sampled logo colours.

## Colour tokens

| Token | Dark theme | Light theme | Use |
|---|---|---|---|
| `--catalyst-bg` | `#080A10` | `#F5F7FA` | Page canvas |
| `--catalyst-surface` | `#111522` | `#FFFFFF` | Cards, menus and form controls |
| `--catalyst-surface-raised` | `#191F2E` | `#EBEFF5` | Raised surfaces and hover states |
| `--catalyst-text` | `#F5F7FC` | `#151925` | Main text |
| `--catalyst-text-muted` | `#A7B0C2` | `#566174` | Supporting text |
| `--catalyst-border` | `#293044` | `#D6DCE6` | Dividers and component boundaries |
| `--catalyst-blue` | `#287BFF` | `#1764E8` | Primary actions, links, focus |
| `--catalyst-violet` | `#7650E8` | `#6943D6` | Secondary accent |
| `--catalyst-metallic` | `#E8ECF4` | `#DDE3EE` | Metallic highlight, restrained |
| `--catalyst-success` | `#38B889` | `#16764F` | Success with label/icon |
| `--catalyst-warning` | `#F0B44D` | `#94600B` | Warning with label/icon |
| `--catalyst-danger` | `#F16B78` | `#BE3446` | Errors and destructive actions |

Signature accent: `linear-gradient(110deg, var(--catalyst-blue), var(--catalyst-violet))`. Reserve it for a focal action, brief highlight, or purposeful lighting. Status must never rely on colour alone. Check text contrast for each actual pairing before release.

## Typography and hierarchy

Use **Space Grotesk** for display and headings and **Inter** for interface and body text when those families are bundled with the product. The CSS stack falls back locally; do not load a remote font without an explicit project decision. Do not recreate the logo wordmark with either font.

| Style | Size / line height | Weight | Typical use |
|---|---|---|---|
| Display | `clamp(2.75rem, 7vw, 5.5rem)` / 1.02 | 600–700 | One key landing-page message |
| H1 | `clamp(2.25rem, 5vw, 3.75rem)` / 1.08 | 600–700 | Page title |
| H2 | `clamp(1.75rem, 3.4vw, 2.75rem)` / 1.15 | 600 | Section title |
| H3 | `1.25rem` / 1.3 | 600 | Card or subsection title |
| Body large | `1.125rem` / 1.65 | 400 | Introductory copy |
| Body | `1rem` / 1.6 | 400 | Main interface copy |
| Small | `.875rem` / 1.5 | 400–500 | Supporting text |
| Label | `.75rem` / 1.4 | 600 | Short metadata, optional uppercase |
| Button | `.9rem` / 1 | 600 | Action label |

Use sentence case and readable line lengths (about 65 characters for body copy). Reserve uppercase for short labels and the logo. Keep paragraph tracking natural.

## Layout tokens

Spacing uses a 4px base: `--space-1: .25rem`, `--space-2: .5rem`, `--space-3: .75rem`, `--space-4: 1rem`, `--space-5: 1.25rem`, `--space-6: 1.5rem`, `--space-8: 2rem`, `--space-10: 2.5rem`, `--space-12: 3rem`, `--space-16: 4rem`, `--space-20: 5rem`, `--space-24: 6rem`. Prefer these steps for gaps and padding; use fluid section spacing for page composition.

Radius scale: `--radius-sm: 6px` for compact controls; `--radius-md: 10px` for inputs and buttons; `--radius-lg: 16px` for cards; `--radius-xl: 24px` for featured panels; `--radius-pill: 999px` for chips and pill actions. Choose one radius per component family.

Shadows: `--shadow-sm` for a subtle control lift; `--shadow-md` for menus and cards; `--shadow-lg` for dialogs. Blue/violet glows are accents (`--glow-blue`, `--glow-violet`), used sparingly around a focal element. Avoid text glow and constant large glows.

## Components

### Buttons

Use a 44px minimum height (48px preferred for primary/touch actions), 16–20px horizontal padding, and 10px radius. `.catalyst-button` is the blue primary action; `.catalyst-button--secondary` is a bordered surface; `.catalyst-button--quiet` is low emphasis; `.catalyst-button--danger` is destructive. Provide hover, active, disabled, focus-visible and loading states. Keep labels specific and preserve a visible focus ring.

### Cards

Use `--catalyst-surface`, a 1px border and `--radius-lg`; use `--shadow-sm` only when elevation clarifies hierarchy. Keep a single clear heading, supporting copy, and action. Featured cards may use a thin blue/violet accent edge or a quiet gradient wash; avoid repetitive glowing cards.

### Navigation

Use a 64–76px desktop header with a quiet surface, bottom border and optional restrained backdrop blur. Keep the full logo lockup at a legible size; use the supplied standalone symbol if space is tight. Active items need a text or shape cue as well as colour. On mobile, use an accessible compact menu with a 44px target, clear expanded state, and logical focus order.

### Forms

Labels remain visible above fields. Inputs use at least 44px height, a clear border, theme surface, and an explicit focus ring. Include helper text and inline error text associated with the field; do not rely on placeholders as labels. Disabled, invalid and success states need text/icon cues in addition to colour. Text areas grow vertically; preserve native select and keyboard behavior.

### Modals

Use a fixed dimmed backdrop, raised themed surface, `--radius-xl`, `--shadow-lg`, and a comfortable internal spacing. Constrain width to about 560px and height to the viewport with a scrollable content region. Include a heading, labelled close button, clear action hierarchy, Escape dismissal, focus containment and focus return. On narrow screens, use near-full-width panels with safe viewport gutters.

## Motion principles

Motion communicates hierarchy, feedback and transitions. Keep controls responsive and application workflows fast. Use the logo streak as a short signature reveal or transition, keeping the source artwork intact. Prefer opacity and transform; avoid layout-shifting animation. Use restrained ease-out timing (roughly 160–280ms for interface feedback; a longer sequence only for a brand reveal), pause nonessential effects offscreen, and provide static or simplified `prefers-reduced-motion` behavior. Do not animate ambient neon continuously across the application.

## Responsive breakpoints

Use content-driven reflow with these shared reference widths: **small mobile 380px**, **mobile 680px**, **tablet 850px**, **desktop 1100px**. Below 680px, use single-column content where it reads better, reduce section spacing, make menus and forms touch-friendly, and prevent horizontal overflow. At tablet widths, collapse multi-column cards before content becomes cramped. These are defaults; component content should decide the final breakpoint.

## Themes

Dark is the expressive default for brand-led marketing surfaces: near-black canvas, charcoal panels, bright text, blue primary action and violet as support. Light is designed independently with a soft neutral canvas, white surfaces, dark text, stronger borders and darker accessible accent variants. Theme switching is applied through `data-theme="light"` or `data-theme="dark"`; controls should retain their meaning and layout across both. Verify contrast, focus, disabled and status states in each theme.

## Product boundaries

The design system supports marketing and application interfaces, but the application must remain clear, efficient and accessible. Preserve established backend behavior and page flows when adopting these styles. Students discover and apply to opportunities; founders manage startup and supported opportunity workflows. Do not introduce student posting or investor workflows without a product requirement.

## Source of truth and approval

The supplied SVG is authoritative for logo shape and proportions. Provisional digital colours and font pairing are working choices, not verified logo sampling or final brand approval. Sample the original artwork and approve exact colours, fonts, and official light/dark logo variants before production lock.
