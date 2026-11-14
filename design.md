# Dusker AI Design System

This document is the visual source of truth for the Dusker AI website. It should guide every page and component before implementation begins.

## 1. Design direction

**Theme:** precise, calm, capable, and human.

Dusker AI should feel like an enterprise AI company with strong product craft—not a generic “futuristic AI” website. The interface is white-first, typography-led, and spacious. Blue is used deliberately to create focus, not as decoration everywhere.

### Core principles

1. **White is the canvas.** Pages use white as the dominant background. Light gray and pale blue separate content when structure is needed.
2. **Blue marks importance.** Use blue for the primary action, links, focus states, selected controls, data highlights, and at most one high-emphasis panel per page.
3. **Show the product.** Large, credible product visuals should carry more visual weight than abstract decoration.
4. **Use hierarchy, not effects.** Scale, spacing, alignment, borders, and contrast establish hierarchy. Avoid excessive gradients, glow, glassmorphism, and shadows.
5. **Technical, not cold.** Precise grids and mono labels can communicate expertise, while clear language and generous spacing keep the experience approachable.

## 2. Reference analysis

### Gumloop

Useful patterns observed from the live desktop site:

- **Spatial rhythm:** the hero leaves roughly 160–190px between the navigation and headline area. Major sections frequently occupy 850–1,100px of vertical space, giving each idea close to a full viewport.
- **Focused hero:** the headline occupies only the left third of the wide canvas. The unused right side is intentional, making the message feel calm rather than under-filled.
- **Product dominance:** the first product frame begins about 50px after the actions and spans most of the content width. Product UI is the main visual proof rather than supporting decoration.
- **Asymmetric sections:** feature sections commonly use approximately 35% for copy and 65% for a large interface demonstration. The copy is vertically aligned with the most relevant part of the visual.
- **Clean grouping:** some features are shown in a single bordered canvas subdivided by fine rules. Other features use large unboxed screenshots. It does not wrap every idea in an independent floating card.
- **Quiet proof grid:** customer proof uses generous cells, monochrome logos, and consistent spacing. Metrics sit on the same baseline as the section title rather than in separate stat cards.
- **Controlled density:** detailed interfaces can be information-rich because the surrounding marketing layout stays extremely sparse.
- **Surface treatment:** near-black text, pale gray panels, 1px borders, restrained radii, and almost no visible shadow keep the page precise.
- **Color concentration:** vivid colors appear inside product visuals and active states instead of washing every section in brand color.
- **Chapter contrast:** one dark enterprise section creates a clear narrative break after a long sequence of white sections.
- **Action hierarchy:** primary and secondary actions are visually distinct but have matching height and similar visual weight.

### Factory

Useful patterns observed directly from the current live desktop site:

- **Wide frame:** content uses an approximately 1,440px frame on a 1,784px viewport, leaving calm, consistent margins on both sides.
- **Large vertical pauses:** sections are separated by substantial white space—often 160–300px. The page treats empty space as a deliberate chapter break, not something that must be filled.
- **Single focal point:** each viewport is dominated by one element: a headline, product demo, logo field, feature grid, or CTA. Competing messages are avoided.
- **Borderless logo field:** customer logos sit directly on the light canvas in a spacious four-column grid. The alignment and row spacing provide structure without boxes or dividers.
- **Unboxed feature grid:** product capabilities use a clean four-column image grid with titles and short descriptions beneath. There are no outer card borders or shadows.
- **Monochrome discipline:** the marketing shell is almost entirely warm white, black, and gray. Dark product imagery provides contrast while remaining contained.
- **Low typographic weight:** the 64px hero is medium weight, section headings are 36–44px at regular weight, and body copy is muted. Scale creates hierarchy more than boldness.
- **Asymmetric CTA:** the final CTA is a large dark card occupying only the left portion of the frame, with the right side intentionally empty. Not every important element is centered or full width.
- **Technical texture:** dark dashboards, code views, hardware photography, subtle grain, mono buttons, and strict alignment create enterprise credibility without decorative “AI” graphics.
- **Minimal depth:** shadows are nearly absent. Separation comes from image contrast, spacing, subtle corners, and shifts between white and very light gray.

### What Dusker AI should borrow

- Gumloop's white space, product-first storytelling, and quiet UI framing.
- Factory's technical confidence, structured narrative, and proof-oriented sections.
- Neither site's identity, illustrations, exact layouts, or component styling should be copied.

## 3. Font system

### Primary family — Geist Sans

Use the variable **Geist Sans** files already bundled in `apps/web/app/fonts/`. It is neutral, modern, highly legible, and suitable for both technical and editorial content.

```css
font-family: var(--font-sans), "Geist", "Helvetica Neue", Arial, sans-serif;
```

Use Geist Sans for headings, body copy, general buttons, cards, and form controls. The primary website navigation is the deliberate mono exception described below.

### Supporting family — Geist Mono

Use **Geist Mono** sparingly for:

- Eyebrows and section indices
- Primary navigation and compact navigation actions
- Data, metrics, timestamps, and model names
- Code or terminal content
- Small technical metadata

```css
font-family: var(--font-mono), "Geist Mono", ui-monospace, monospace;
```

Do not use mono for paragraphs or large headings. Avoid uppercase mono text longer than four or five words.

### Wordmark family — Space Grotesk

Use **Space Grotesk Variable** only for the `DUSKER AI` wordmark. It gives the brand a distinct geometric voice without competing with Geist across the rest of the interface.

- Uppercase only
- 17–18px in the website header
- Weight 600
- Tracking approximately `0.1em`
- Do not use it for navigation, headings, buttons, or body copy

### Factory-inspired font usage

Factory's interface uses Geist with restrained weights and lets scale, spacing, and alignment create hierarchy. Apply that approach without copying its custom wordmark:

- Use **Geist Sans 500** for display and section headings rather than 700–800 weights.
- Use **Geist Sans 400** for body copy, descriptions, and supporting text.
- Keep large display type tightly tracked at approximately `-0.04em` with a near 1:1 line height.
- Keep section headings between 36–44px on desktop with regular or medium visual weight.
- Use **Geist Mono 500 uppercase** for navigation and compact technical controls at approximately 13px with `0.08em` tracking.
- Use **Space Grotesk 600 uppercase** only for the Dusker AI wordmark.
- Do not make every technical label mono; paragraphs and major headings remain Geist Sans.
- Avoid synthetic boldness. Increase size or spacing before increasing font weight.

## 4. Typography

Use sentence case. Headings should be compact, direct, and balanced. Avoid all-caps headings, extra-bold body copy, and large blocks of centered text.

| Role            | Desktop | Mobile |  Weight | Line height | Tracking |
| --------------- | ------: | -----: | ------: | ----------: | -------: |
| Display         |    64px |   44px |     500 |        1.00 | -0.045em |
| H1              |    52px |   40px |     500 |        1.04 |  -0.04em |
| H2              |    40px |   32px |     500 |        1.10 |  -0.03em |
| H3              |    26px |   24px |     500 |        1.20 |  -0.02em |
| H4 / card title |    18px |   18px | 500–600 |        1.35 |  -0.01em |
| Lead            |    20px |   18px |     400 |        1.55 |  -0.01em |
| Body            |    16px |   16px |     400 |        1.60 |        0 |
| Small           |    14px |   14px | 400–500 |        1.50 |        0 |
| Label           |    12px |   12px | 550–600 |        1.40 |   0.08em |

### Typography rules

- Use fluid display sizes where practical: `clamp(2.75rem, 5vw, 4rem)`.
- Keep hero headings near **10–14 words** and constrain them to approximately **12–16 characters per line** where the copy allows.
- Body text should usually stay between **45 and 70 characters** per line.
- Use `text-wrap: balance` for headings and `text-wrap: pretty` for lead copy.
- Prefer weight 500 for headings. Use only weights 400, 500, and 600 in normal UI; weight 700 is reserved for rare metric emphasis.
- Links must remain identifiable by color and/or underline, not color alone in dense body content.

## 5. Color system

The website supports a **light theme only**. Do not add a dark-mode toggle or dark page theme. Dark product screenshots and near-black media panels are allowed as contained content.

### Foundation

| Token                 | Hex       | Purpose                                           |
| --------------------- | --------- | ------------------------------------------------- |
| `--background`        | `#FFFFFF` | Main page background                              |
| `--foreground`        | `#111318` | Primary text and strong icons                     |
| `--surface`           | `#F7F8FA` | Alternate section and quiet card background       |
| `--surface-raised`    | `#FFFFFF` | Cards, popovers, and framed product UI            |
| `--muted`             | `#EEF0F3` | Disabled fills and subtle grouped controls        |
| `--muted-foreground`  | `#5F6876` | Secondary text; suitable for normal body sizes    |
| `--subtle-foreground` | `#7D8796` | Decorative metadata only; not long-form body copy |
| `--border`            | `#E2E6EB` | Default border and divider                        |
| `--border-strong`     | `#C9D0D9` | Emphasized boundaries and control hover states    |

### Brand blue

| Token                  | Hex       | Purpose                                      |
| ---------------------- | --------- | -------------------------------------------- |
| `--primary`            | `#2563EB` | Primary CTA, selected state, important links |
| `--primary-hover`      | `#1D4ED8` | Primary hover state                          |
| `--primary-active`     | `#1E40AF` | Pressed state and strong blue text           |
| `--primary-foreground` | `#FFFFFF` | Text/icons on primary blue                   |
| `--primary-soft`       | `#EFF6FF` | Blue-tinted section or selected surface      |
| `--primary-soft-hover` | `#DBEAFE` | Soft-blue hover state                        |
| `--primary-border`     | `#BFDBFE` | Border on blue-tinted elements               |
| `--primary-ink`        | `#1E3A8A` | Text on pale-blue surfaces                   |
| `--ring`               | `#2563EB` | Keyboard focus ring                          |

### Semantic colors

Semantic colors are functional exceptions to the white-and-blue brand palette.

| State       | Main      | Soft background |
| ----------- | --------- | --------------- |
| Success     | `#15803D` | `#F0FDF4`       |
| Warning     | `#B45309` | `#FFFBEB`       |
| Destructive | `#DC2626` | `#FEF2F2`       |
| Information | `#2563EB` | `#EFF6FF`       |

### Color usage rules

- Aim for approximately **75% white, 15% neutral surfaces, and 10% blue or less** on a typical page.
- Use no more than **one solid-blue content section** per page. It should mark the key transformation, proof point, or final CTA.
- Primary CTAs may be blue. Secondary CTAs stay white with a gray border.
- Do not make every icon blue. Default icons are near-black or muted gray; blue indicates an active or meaningful state.
- Avoid blue body paragraphs. Use blue for concise links, labels, metrics, and actions.
- Do not use purple as a generic “AI” signal.
- Decorative gradients are off by default. If a product visual needs atmosphere, use one very subtle white-to-pale-blue radial tint at no more than roughly 10% perceived intensity.

### Implementation tokens

Define shared visual values in `apps/web/app/globals.css` through Tailwind's CSS-first `@theme` configuration. Components should use semantic utilities instead of raw hex values or arbitrary radii.

- Surfaces: `bg-background`, `bg-surface`, `bg-surface-raised`, `bg-surface-hover`
- Text: `text-foreground`, `text-muted-foreground`, `text-subtle-foreground`, `text-primary-ink`
- Borders and focus: `border-border`, `border-border-strong`, `ring-ring`
- Brand: `bg-primary`, `bg-primary-soft`, `text-primary`, `text-primary-foreground`
- Fonts: `font-sans`, `font-mono`, `font-wordmark`
- Navigation type: `text-nav`, `tracking-nav`
- Wordmark type: `text-wordmark`, `tracking-wordmark`
- Shapes: `rounded-control`, `rounded-menu`, `rounded-action`, `rounded-panel`
- Elevation: `shadow-menu`

Only illustration, chart, or intentionally multicolor artwork may keep component-specific color values. Reusable interface components must consume semantic tokens.

## 6. Layout and spacing

### Grid

- Maximum site frame: **1440px**.
- Standard section content width: **1280px**.
- Standard reading/content width: **720px**.
- Product visuals and logo fields may break from the 1280px content width into the 1440px site frame.
- Desktop: 12-column grid with 24px gutters.
- Tablet: 8-column grid.
- Mobile: 4-column grid.
- Page gutters: 24px mobile, 32px tablet, and 40–48px desktop.

### Spacing scale

Use an 8px base rhythm with 4px available for fine alignment:

`4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 128`

- Standard major-section padding: 112–160px desktop, 72–112px tablet, and 56–80px mobile.
- Use 64–96px desktop spacing only for tightly related continuation sections.
- Narrative chapter breaks may use 160–240px of white space on large screens when one clear idea is entering or leaving the viewport.
- Card padding: 24–32px desktop, 20–24px mobile.
- Keep related label/title/copy groups tight; use larger gaps between distinct ideas.

### Spatial composition

- Design each major section around **one dominant visual idea**. Do not place two equally loud headlines or demos in the same viewport.
- It is acceptable—and encouraged—to leave 30–50% of a wide layout visually empty when that space strengthens focus.
- Default split-feature ratio: approximately **4 columns for copy and 8 columns for product**. Reverse the order when it improves the page rhythm.
- Keep heading-to-body spacing relatively tight at 20–28px, then leave 48–80px before the primary visual.
- Alternate between full-width product frames, split layouts, unboxed grids, and proof fields. Avoid repeating the same card grid in every section.
- White space must separate narrative chapters; borders should separate related information inside a shared component.
- On mobile, remove deliberate desktop voids and use a direct order: label, heading, copy, actions, visual.

## 7. Shape, borders, and depth

### Radius

| Element                       | Radius |
| ----------------------------- | -----: |
| Buttons and inputs            |    8px |
| Small cards and controls      |   10px |
| Standard cards                |   14px |
| Product frames / major panels |   20px |
| Pills and tags                |  999px |

Pills are for tags, statuses, and filters—not every button.

### Borders

- Default: `1px solid var(--border)`.
- Prefer borders and surface changes over shadows.
- Dividers should span only the content or grid area they organize.

### Shadows

Use shadows only when an element must appear above another surface.

```css
--shadow-sm: 0 1px 2px rgb(16 24 40 / 0.06);
--shadow-md: 0 12px 32px rgb(16 24 40 / 0.08);
```

No blue glow, heavy drop shadows, or floating-card effect on every section.

## 8. Component styling

### Header

- 64–72px tall, sticky, white at 92–96% opacity with light backdrop blur.
- Add a subtle bottom border after scroll.
- Keep navigation compact and left-to-right predictable.
- Use one blue CTA at the right edge on desktop.

### Buttons

- Minimum height: 44px; default horizontal padding: 18–20px.
- **Primary:** blue fill, white text, darker-blue hover.
- **Secondary:** white fill, near-black text, gray border, light-gray hover.
- **Quiet:** transparent background, near-black or blue text.
- Use a 2px blue focus ring with a 2px offset.
- Movement on hover should be extremely subtle or omitted; color change is enough.

### Cards

- Use cards only to group truly related content.
- Default to a white card with a 1px border, not a shadow.
- Feature cards should not all have identical icon-title-paragraph layouts. Use product screenshots, data, or short proof points where possible.
- A featured card may use `--primary-soft`; only the most important card may use solid blue.

### Unboxed grids

- Use an unboxed grid for customer logos, capabilities, integrations, or editorial links when alignment alone provides enough structure.
- Keep image crops and title baselines consistent, but do not add borders simply to make every item look like a card.
- Desktop feature grids may use four columns with 24px gaps; reduce to two columns on tablet and one on mobile.
- Give unboxed items generous row spacing so adjacent content never feels merged.

### Product visuals

- Product frames should be large, legible, and based on credible UI states.
- Use a pale-gray surround, 1px border, and 20px outer radius.
- Screenshots may contain dark panels, but they remain framed within the light page.
- Avoid tiny illegible dashboard screenshots used as decoration.

### Eyebrows and section labels

- Geist Mono, 12px, semibold, 0.08em tracking.
- Use sentence case or concise uppercase labels only.
- Pair an index such as `01` with a plain-language label when it improves scanning.

### Icons

- Use Phosphor icons already installed in the project.
- Default to regular or medium weight and a 1.5–2px visual stroke.
- Use SVG icons, never emoji, for interface actions.
- Icon-only controls require an accessible name and a minimum 44px target.

## 9. Page composition

A default marketing page should follow this narrative:

1. **Header** — clear navigation and one primary action.
2. **Hero** — concise promise, supporting sentence, two actions.
3. **Product proof** — large product visual or real workflow immediately after the hero.
4. **Trust** — customer logos, measurable results, or a concise credibility statement.
5. **System explanation** — 2–4 structured sections showing how Dusker AI works.
6. **Outcome proof** — case study, metric, testimonial, or before/after workflow.
7. **Blue emphasis section** — the page's strongest argument or conversion moment. Prefer an asymmetric 5–7 column panel with intentional empty space over a full-width blue band.
8. **Final CTA and footer** — one clear next step.

Alternate left/right layouts are allowed, but avoid repetitive zig-zag feature sections. Every section should add a new kind of evidence.

## 10. Motion and interaction

Motion should explain state or gently support hierarchy.

- Hover/focus color transitions: 150–200ms.
- Small reveals: 250–400ms with a subtle ease-out.
- Maximum reveal distance: 12–20px.
- Avoid scroll hijacking, continuously moving marquees, cursor followers, and decorative parallax.
- Product demos must provide visible controls and a static fallback.
- Under `prefers-reduced-motion: reduce`, remove nonessential transforms and render content in its final state.

## 11. Accessibility baseline

- Normal text must meet **WCAG AA 4.5:1** contrast; large text must meet 3:1.
- Every interactive element must be keyboard reachable with a visible focus state.
- Keep focus from being hidden by the sticky header; set appropriate `scroll-padding-top`.
- Minimum pointer target: 44 × 44px.
- Never rely on color alone to communicate status.
- Use semantic HTML and preserve a logical heading hierarchy.
- Avoid body text smaller than 14px; the standard body size is 16px.
- All meaningful media needs alternative text or an equivalent textual explanation.

## 12. Logo guidance

The current `apps/web/public/brand/dusker-logo.png` is a white mark on transparency.

- On the white site header, place it inside a near-black or primary-blue square until a dark or blue logo asset exists.
- On solid blue or near-black panels, the white mark may be used directly.
- Before final production polish, create an SVG logo set with white, near-black, and primary-blue variants.
- Do not apply glow, gradient fill, or drop shadow to the mark.

## 13. Do / don't summary

### Do

- Use white space and strong editorial hierarchy.
- Lead with real product and customer proof.
- Keep layouts grid-based and responsive.
- Use blue intentionally for priority and interaction.
- Keep typography compact, readable, and confident.

### Don't

- Add a dark theme to the marketing site.
- Fill every section, icon, or card with blue.
- Use purple gradients, neon glow, or generic AI orbs.
- Create a wall of interchangeable feature cards.
- Overuse rounded pills, glass effects, animation, or drop shadows.
- Copy the references' branded layouts or illustration language.

## 14. Implementation checkpoint

Before considering a page complete, verify it at 375px, 768px, 1024px, and 1440px widths and confirm:

- The page remains predominantly white.
- There is one obvious primary action.
- Blue highlights only the most important content and states.
- Heading wraps are deliberate and body lines remain readable.
- Product visuals remain legible rather than decorative.
- Keyboard focus, contrast, target size, and reduced motion are handled.
