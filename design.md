# Dusker AI Design System

The visual source of truth for the marketing website. The landing, About, Solutions,
Experts, Blogs, Datasets, Careers, Contact, and shared shell follow this direction.
Remaining inner pages inherit the shared semantic tokens.

## Direction

Precise, calm, technical. Warm white, charcoal, readable typography, and generous
space inside components—not oversized headlines surrounded by dense UI.

The reference is [Factory](https://factory.com/), inspected in the browser:

- Geist Sans, 400–500 weights; 64px hero, 36–44px section headings.
- A quiet light shell, contained dark media, fine rules, minimal shadows.
- Unboxed image grids with short descriptions beneath.
- Consistent outer alignment and deliberate pauses between chapters.
- Small technical controls rather than ornamental buttons.

Dusker borrows that restraint, not Factory's branding, copy, or proprietary media.
Its own halftone landscape and brand assets remain. The landing hero is deliberately
smaller than the reference: 56px on desktop, 40px on mobile.

## Typography

Use the bundled Geist Sans and Geist Mono variable fonts. Space Grotesk is reserved
for the Dusker wordmark.

| Role | Desktop | Mobile | Weight | Line height |
| --- | ---: | ---: | ---: | ---: |
| Landing hero | 56px | 40px | 500 | 1.06 |
| Section heading | 36px | 30px | 400 | 1.15 |
| Editorial title | 22px | 22px | 500 | 1.375 |
| Service title | 18px | 18px | 500 | 1.375 |
| Lead | 18px | 16px | 400 | 1.75 |
| Body | 16px | 16px | 400 | 1.75 |
| Supporting copy | 14px | 14px | 400 | 1.5–1.75 |
| Technical label/action | 12px | 12px | 400 | 1.4–1.67 |
| Navigation | 13px | 16px | 400 | 1.5 |
| Wordmark | 18px | 18px | 500 | 1.5 |

- Headings use Geist Sans with approximately -0.035em tracking; hero -0.045em.
- Body text stays within 45–70 characters per line.
- Use balanced headings and deliberate wraps, not huge type as decoration.
- Use Geist Mono for short labels, actions, indices, and technical metadata.
- Navigation is sentence-case Geist Sans. Avoid uppercase paragraphs.
- Do not use 7–10px labels to squeeze a dashboard into a marketing illustration.

## Palette

Light-only marketing shell. Dark media and a contained dark CTA are intentional
content contrasts, not a second theme.

Tokens live in `apps/web/app/globals.css`; use semantic utilities, not local hex
values in interface components.

| Token | Value | Purpose |
| --- | --- | --- |
| `--background` | `#FAFAF8` | Warm-white canvas |
| `--foreground` | `#242422` | Charcoal text and contained dark panels |
| `--surface` | `#F0F0EC` | Quiet illustration/section background |
| `--surface-raised` | `#FFFFFF` | Catalog, popovers, cards |
| `--surface-hover` | `#E8E8E2` | Neutral hover state |
| `--muted` | `#EEEEE9` | Quiet grouped UI |
| `--muted-foreground` | `#64645F` | Body descriptions |
| `--subtle-foreground` | `#70706A` | Readable secondary metadata |
| `--border` | `#DDDDD6` | Fine rules |
| `--border-strong` | `#C7C7BE` | Control boundaries |
| `--primary` | `#242422` | Primary action |
| `--primary-hover` | `#41413B` | Primary hover |
| `--primary-foreground` | `#FFFFFF` | Text on primary actions |
| `--primary-soft` | `var(--surface)` | Quiet light-gray accent surface |
| `--primary-ink` | `var(--foreground)` | Charcoal evidence highlights and link hover |
| `--ring` | `var(--foreground)` | Charcoal keyboard focus |

- Shared accents use the existing charcoal and light-gray palette, including links,
  badges, focus rings, and sidebar states.
- No purple AI gradients, glowing orbs, glass panels, or decorative color patches.
- Chart labels, frames, and emphasis use neutral tokens; secondary lines use
  `--muted-foreground` to remain distinct from charcoal primary lines.
- Keep semantic destructive/status colors for actual functional states.
- Preserve legacy illustration-specific palette tokens where inner pages still use them.

## Frame and spacing

- Shared frame: `max-w-[1480px]`, including gutters.
- Gutters: 20px mobile, 32px tablet, 40px desktop; 1400px usable desktop canvas.
- Section spacing: 80px mobile, 112–128px desktop.
- Related content gaps: 20–32px; major grids 32–96px.
- Hero: original split composition, headline left and copy/actions right. Stack
  left-aligned on mobile; keep the smaller 56px desktop type.
- Service rows: at least 108px, with 24px vertical padding.
- Catalog rows: at least 112px. Allow names to wrap instead of truncating.
- Editorial illustrations: consistent 280px height; one column on mobile,
  two from 768px, three from 1280px.
- Mobile removes desktop-only voids; preserve comfortable internal padding.
- Borders separate related data. White space separates narrative chapters.

## Shapes and controls

| Element | Radius |
| --- | ---: |
| Buttons and controls | 4px |
| Menus | 6px |
| Major panels | 8px |

- Primary: flat charcoal, white text, 44–48px minimum height.
- Secondary: neutral border, transparent/light fill, matching type and height.
- Quiet links: a clear label and directional icon; minimum 44px height.
- Focus: visible 2px ring/outline, usually offset by 4px.
- No glossy fills, heavy shadows, or pills for ordinary actions.
- Use existing Hugeicons consistently for interface actions.
- Solid primary actions share `.action-button`: a fine signal line and terminal
  square appear on hover or keyboard focus, with a 2px icon nudge and 1px press.
  Fine-pointer hover only; disabled actions stay still. Reduced motion removes
  transitions and positional movement while keeping the focus indicator.

## Landing narrative

1. A smaller split-layout promise and two clear actions.
2. Dusker's own monochrome animated halftone landscape with a playback control.
3. A static, unboxed four-brand partner field.
4. An asymmetric service introduction with seven generous linked rows.
5. Published benchmark changes, presented openly rather than inside stat cards.
6. Verified datasets: restrained surface contrast, readable catalog, four facts.
7. Three equal editorial entries for research, the expert network, and datasets.
8. An asymmetric contained dark CTA, followed by the original dark-card footer.

Preserve published benchmark figures and existing destinations. Illustrations must
not introduce unsupported performance claims. Research uses only AutomationBench,
τ³ Retail, and Toolathlon results already present in the landing content.

## Solutions narrative

- Keep the split hero, restrained type, flat actions, and shared content frame.
- Restore the original scroll-driven layout: one sticky visual at left, one
  continuous seven-service list at right. Scrolling or selecting a row changes
  the visual; do not turn every service into a full-page chapter.
- Each row has a title and one short line. No deliverable paragraphs or repeated
  contact actions. Put detail in the visual, not in more marketing copy.
- Stable anchors: `benchmarking`, `evaluation`, `enterprise-agents`, `readiness`,
  `monitoring`, `fine-tuning`, and `physical-ai`. Landing rows link directly.
- Mobile reveals only the selected service's visual inline, rather than stacking
  seven large graphics.
- Visuals share a neutral canvas, white evidence panels, charcoal text, muted
  supporting labels, and charcoal emphasis. Target 480px height with readable
  12–16px labels and one clear graphic, not a miniature article.
- Workflow states are examples. Published benchmark scores are the only
  performance claims; do not invent competitor rankings.

## About

- Tell a company story, not another service catalog: mission, human expertise,
  working principles, capabilities, and a clear next step.
- Use the shared 56/40px split hero and concise supporting copy.
- Show the existing collaboration image once with neutral, factual alternative
  text. Do not repeat stock imagery as separate team events or identify pictured
  people as Dusker employees without evidence.
- Pair imagery with a light-gray overview panel. Retain the existing 3+ years
  experience and global-network statements without oversized statistics.
- Keep partner logos static and unboxed on the light canvas.
- Show three concise working principles and five expertise areas with readable
  labels; no long manifestos or repeated marketing paragraphs.
- Enterprise capabilities use three equal, meaningful static diagrams for expert
  review, language/domain reach, and protected workflows. No fabricated scores,
  certifications, or office locations.
- Finish with the shared contact panel and a concise Careers link.

## Experts

- Retain the split hero, six opportunities, four onboarding steps, and FAQ.
- Use smaller shared heading sizes, semantic colors, flat actions, and readable
  opportunity cards. Preserve role requirements, pay ranges, and portal links.
- Keep onboarding concise: Apply, Review, Onboard, Earn, with one short caption.
- The business CTA now uses the shared dark contact panel, with concise supporting
  options for managed teams and end-to-end delivery.


## Blogs and Datasets

- Blogs use a white featured story matching the other white bordered article cards,
  with neutral image backgrounds, boxed filters, and light-gray category badges.
- Keep excerpts to two lines and preserve full-card links, category URLs, reading
  times, dates, and published content.
- Featured artwork fills its image panel, like the smaller article cards; avoid
  extra image padding and letterboxing.
- Article pages use a 720px reading column, restrained headings, and a quiet TOC.
- Datasets retain the four facts, eight main datasets, four extras, and three
  coming-soon entries. Keep mappings and technical specs readable; do not replace
  them with marketing copy or add nonfunctional filters.
- Reuse neutral surfaces and charcoal accents rather than introducing unrelated
  colors for each card.

## Careers and Contact

- Careers uses a concise hero, grouped openings, readable location metadata, and
  simple row hover states rather than floating shadow panels.
- Job details retain their MDX descriptions and application details in a calm
  reading layout. Application dialogs use the shared flat control styling.
- Contact uses a concise hero, clear direct-contact information, and a spacious
  white form panel with visible labels, validation feedback, and focus states.
- Preserve career routes, application email subjects, clipboard behavior, contact
  field names, interests, validation, and submission messages. Visual changes do
  not connect the existing contact action to email delivery.

## Contact panels

- Landing, About, Solutions, Experts, and Datasets use
  `components/contact/contact-panel.tsx` for the same dark panel, light action,
  typography, spacing, and focus treatment.
- Keep the panel asymmetric on desktop with concise support at right. Stack on
  mobile; do not substitute a plain footer-like text row on individual pages.
- All business contact actions continue to `/talk-to-us`.

## Shared shell

- Sticky 72px header, warm-white background, subtle bottom rule.
- Flow-based desktop navigation, no absolute-centered overlap.
- One flat primary action. On mobile, show the labeled menu control.
- Preserve dropdown keyboard access, Escape dismissal, and mobile scroll locking.
- Footer: restore the original large dark rounded panel, brand at bottom-left on
  desktop, navigation and social/contact details at right. Use readable Geist
  typography, light text, and clear focus states.

## Motion and accessibility

- No moving logo marquee or looping network packets.
- The signature artwork plays at 15fps, pauses offscreen, has pause/play controls,
  and defaults to a still frame under reduced motion. Editorial fades may run once.
- Respect reduced motion and disable smooth scrolling for that preference.
- Keep all actionable targets at least 44px high and icon-only targets 44px wide.
- Maintain 4.5:1 normal-text contrast and a logical heading hierarchy.
- Keep focus clear of the sticky header with `scroll-padding-top: 6rem`.
- Use real links, not clickable containers or nested anchors.
- Brand logos have descriptive alt text; original illustrations have accessible names.

## Verification

Check 375px, 768px, 1024px, and 1440px widths. Verify wrapping, no horizontal
overflow, image loading, target sizes, visible focus, dropdown dismissal, mobile
menu navigation, and the actual desktop/mobile surface. Run focused changed-file
lint and the web workspace type check; report unrelated repository failures.
