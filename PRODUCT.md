# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Primary: staff working in the admin panels and SaaS screens built from the packages. They run back offices and internal tools, and spend their day scanning lists, opening records, editing them and acting on them. Design work serves them first.
- Secondary: developers and their coding agents, who install the packages, read the docs site and write the call sites. Admin panels written largely by coding agents are the admin kit's main use.

## Product Purpose

Ready-made Mantine components for internal apps and admin panels, in three packages:

- `mantine-blocks`: the components and inputs Mantine doesn't have, for any Mantine app, from a status badge to a whole list page, fed through props.
- `mantine-admin-kit`: a whole admin panel on ra-core, react-admin's headless core, built from the app's `defineResource` definitions handed to one `Admin` component.
- `mantine-saas-kit`: the screens every SaaS app has, such as sign-in, members and roles, billing, API keys, webhooks and jobs, fed through props.

Success: an app gets a crisp, consistent interface out of the box, and deletes code of its own each time it adopts a layer.

## Positioning

- Mantine-native: npm packages that work the Mantine way (theme, component defaults, Styles API, CSS variables), never source copied into the app.
- The admin kit is ready-made admin UI for ra-core, slicker and more modern than react-admin's own.
- An opinionated framework narrows what a coding agent writes, so a vibecoded admin panel stays durable instead of collapsing under its own debt.

## Operating Context

- The panels: desktop-first internal tools in light and dark schemes, made of lists and tables, record pages, forms, dashboards, a command palette and an inbox. Phones are supported; lists fall back to cards there.
- The docs site, on GitHub Pages: a page per component (title, description, import, demos, props table), guides (getting started, adopting in an existing app, translating, field types), and whole example apps at `/examples/<app>`.
- Apps set the look through `BlocksProvider`'s design options (hues, primary, neutral and accent colours, density, corner radius, status tones) and their words through children, props or ra-core's `i18nProvider`.

## Capabilities and Constraints

- Mantine 10 and React 19. The admin kit runs on ra-core; tables run on mantine-datatable.
- Tiers: the core and tier 0 (inputs and primitives) and tier 1 (blocks) in `mantine-blocks`, the SaaS kit's screens on tier 1, then the admin kit's ra-core components and its inferred admin. Each tier imports only from those below, so an app can stop at any level.
- Display text always comes from the app, so any i18n library works. Configuration maps values to behaviour, such as a status to its tone, never to labels.
- Blocks render on a server. The example apps are browser-only because of their made-up data.
- Undecided: the family's name. The README says "Mantine admin kit", and a new name is planned.

## Brand Commitments

- Unofficial: not affiliated with Mantine or react-admin, and no other product's branding or look.
- Example apps are fictional and generically named, or credited ports of react-admin's MIT demos.

## Evidence on Hand

- Docs pages and guides in `docs/`.
- Example apps in `docs/examples/`: `ecommerce`, react-admin's e-commerce demo ported as "Posters Galore" and credited in its banner, and `saas`. Both run on `ra-data-fakerest` over generated records.
- A private production staff console of about 39,000 lines was partly rebuilt with the blocks in December 2026. Never name it or reuse its content.
- Nothing is published to npm yet: no download counts, users, testimonials or benchmarks exist. Don't invent any.

## Product Principles

1. Thin layers: Mantine's own mechanism first, then ra-core, then a maintained Mantine-ecosystem library, and a helper of our own only when none of them does the job.
2. Crisp by default: a good screen comes out of the box, and a fix goes into the block or the theme so every app gets it.
3. Judge by the call site: the fewest imports, calls and props that reach what the developer wants.
4. Lenient with data: accept what an API returns, empty or odd values included, and show it in its human form.
5. The app owns its words and its brand; the packages own good defaults.

## Accessibility & Inclusion

- Rendered blocks are checked with axe-core, and issues that come from dependencies, such as mantine-datatable's sortable headers, are reported upstream.
- Both colour schemes are first-class. Contrast of text on the app's primary colour is left to Mantine's `autoContrast`.
