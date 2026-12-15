# Design System

## Direction

Aperture Financial Intelligence should feel like a premium AI finance terminal: dark, precise, analytical, and trustworthy. The interface should be dense enough for repeated use without becoming visually noisy.

## Visual Keywords

- dark graphite
- brushed metal
- glass depth
- cool analytical accents
- high-contrast metrics
- restrained motion
- citation-first AI panels
- responsive terminal-like workspace

## Palette Direction

Core tokens in `apps/web/src/app/globals.css`
- Background uses graphite `#070e0f`
- Surface: charcoal, slate-black, smoked glass
- Border: cool gray with low opacity
- Text primary: near-white
- Text secondary: zinc/stone gray
- Mint `#8cf5cd` identifies primary actions, focus and selections
- Positive: green used sparingly
- Warning: amber used sparingly
- Risk: red used sparingly and paired with text labels

Avoid a one-note purple/blue gradient SaaS palette.

## Typography

- Set UI labels and headings in DM Sans. Reserve Instrument Serif italic for emphasis on public pages.
- Use Geist Mono selectively for tickers, numeric values, timestamps and request IDs.
- Keep dashboard headings compact.
- Reserve large display type for marketing hero sections only.

## Components

Use shadcn/ui primitives where possible:
- Button
- Card for repeated items only
- Tabs
- Dialog
- Sheet
- Dropdown menu
- Tooltip
- Table
- Badge
- Input
- Select

Avoid nested cards and decorative card-heavy layouts.

## Dashboard Layout Rules

- Overview, Markets, Portfolio, Plan and Learn share a top navigation bar. At 900 CSS pixels and below they move to the bottom, above the safe area.
- Keep chart dimensions stable as their containers resize.
- Dense but calm metric hierarchy.
- Mobile gets stacked or tabbed workflows, not squeezed desktop grids.
- Risk labels cannot rely on color alone.
- AI citations must be inspectable.
- Data freshness should be visible near AI and market-data surfaces.

## Investment Geography

- Keep geography as an expandable supporting view in Markets and Portfolio, closed initially so the market table and holdings remain primary. Mount the 3D scene only while expanded. No new primary destination is needed.
- Reuse the shared Button primitives, compact card-title typography, zinc secondary text, 16px workspace panel corners, graphite surfaces, and cyan/teal selection colors. The globe uses the same cyan accent family for its atmosphere and selection; it does not introduce a separate electric-blue identity.
- A dominant globe sits beneath region controls, with the geographic breakdown adjacent on desktop and stacked below on mobile. A focused country is highlighted; its floating label uses existing asset names and available daily changes, with the selected asset's attribution basis, available provider, readable snapshot timestamp, and reported freshness shown in the breakdown. Never invent missing freshness or quote values.
- Keep an expandable "All assets" disclosure for individual selection. Cross-border and missing-location assets remain explicit breakdown buckets, visible in every region, rather than decorative orbit rings or invented pins.
- Rotation is opt-in, pauses on region or asset selection as well as direct globe interaction, and is disabled for reduced motion; camera changes are immediate for reduced motion. On narrow screens, region and asset controls guide the view while native vertical scrolling remains available. Set `touch-action: pan-y` inline on the OrbitControls element because its default inline `touch-action: none` overrides canvas CSS.
- Every asset in Portfolio and Markets must appear in the geographic breakdown and remain selectable, even when it has no single country pin.
- Resolve a country from live provider profile metadata first, then an explicit provider country name, ISIN registration, or a reported listing venue mapped to its country. Label the basis. Do not use a hand-maintained company-symbol list or assume a U.S. listing from ticker shape.
- A fund's profile or listing country is its domicile/listing lens, not its underlying country allocation. Show look-through exposure only when a provider supplies actual country weights; the current FMP plan restricts that endpoint.
- Decentralized crypto, currency pairs, commodities, and other genuinely cross-border references belong in a global band, without a fabricated country pin.
- If a provider supplies no defensible country or cross-border classification, show the asset in a separate "Country not supplied" band. This is a mapped data-quality state, never an invented country or a claim of worldwide exposure.
- Country, global, and missing-attribution amounts or counts must reconcile to the full displayed asset set. The globe and table must expose the same classification.

## Marketing Rules

- The public globe starts at Singapore. Selecting another city changes the view. With reduced motion, the globe jumps directly to that city.
- The public planner illustrates a fixed USD 100,000 target with editable starting balance, monthly deposits and horizon. Inputs stay in component state. Keep the zero return, fee and inflation assumptions visible with the results.
- Use licensed stock images/videos only when they reinforce finance research, analyst workflow, market infrastructure, or product context.
- Avoid generic office stock photography.
- Respect reduced-motion preferences.
- Keep media compressed, poster-backed, and non-blocking.

## Brand Assets

Planned assets:
- logo mark
- wordmark
- favicon
- app icon
- Open Graph image
- dark/light-safe variants
- media source/license notes

Generated logo concepts are acceptable for exploration, but final wordmark text must be recreated as production-safe typography/vector assets.
