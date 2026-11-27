# Mantine blocks

Ready-made [Mantine](https://mantine.dev) components to quickly bootstrap your next internal app or admin panel.

Mantine gives you solid primitives, and [Mantine UI](https://ui.mantine.dev) shows what you can build with them. mantine-blocks tries to go in the same direction by providing off the shelves themable components.

Unofficial project, not affiliated with Mantine.

## Catalogue

Planned blocks, grouped by where they appear. Variants with a different layout are separate blocks.

### Application

| Block            | What it's for                                                                          |
| ---------------- | -------------------------------------------------------------------------------------- |
| `AppSidebar`     | Navigation with collapsible groups, a workspace switcher and a user menu at the bottom |
| `AppSidebarRail` | A narrow icon-only sidebar that expands on hover                                       |
| `AppHeader`      | Search, notifications and account menu across the top of an app                        |
| `DashboardShell` | The page frame that puts a sidebar, a header and the content together                  |
| `PageHeader`     | Title, description, breadcrumbs and actions at the top of a page                       |
| `CommandMenu`    | A preset of Mantine Spotlight with grouped actions and recent items                    |

### Authentication

| Block                | What it's for                                                                 |
| -------------------- | ----------------------------------------------------------------------------- |
| `SignInCard`         | Email and password, social providers and a link to sign up, in a centred card |
| `SignInSplit`        | The same form beside an image, a quote or product screenshot                  |
| `SignUpCard`         | Account creation with terms acceptance                                        |
| `ForgotPasswordCard` | Request a reset link, with the confirmation state                             |
| `VerifyCodeCard`     | A one-time code input with resend                                             |

### Dashboard

| Block                   | What it's for                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------- |
| `StatCard`, `StatsGrid` | A metric with its label and trend, alone or in a responsive grid                        |
| `KpiCard`               | A metric with a sparkline                                                               |
| `ChartCard`             | A frame around a chart: title, period, headline value, legend, loading and empty states |
| `TableSection`          | A toolbar, a table and pagination as one section                                        |
| `ActivityFeed`          | A timeline of recent events                                                             |
| `OnboardingChecklist`   | Setup steps with progress and dismissal                                                 |

### Settings

| Block             | What it's for                                                   |
| ----------------- | --------------------------------------------------------------- |
| `SettingsSection` | A label and description column next to a form column            |
| `SaveBar`         | A sticky bar that appears with unsaved changes: discard or save |
| `MembersSection`  | Team members with roles, invitations and removal                |
| `BillingSection`  | Current plan, usage and recent invoices                         |
| `DangerZone`      | Destructive actions with typed confirmation                     |

### Marketing

| Block                         | What it's for                                               |
| ----------------------------- | ----------------------------------------------------------- |
| `Navbar`                      | Logo, links, call to action and a mobile menu               |
| `HeroCentered`, `HeroSplit`   | The opening section: centred text, or text beside an image  |
| `LogoCloud`                   | Customer or partner logos                                   |
| `FeatureGrid`, `FeatureSplit` | Features as a grid of cards, or alternating text and images |
| `PricingTable`                | Plans, features and a monthly or yearly toggle              |
| `Testimonials`                | Quotes with names, roles and avatars                        |
| `Faq`                         | Questions and answers in an accordion                       |
| `CallToAction`                | A closing section with one or two actions                   |
| `Changelog`                   | Dated release notes                                         |
| `Footer`                      | Link columns, social links and legal text                   |
| `Banner`                      | An announcement bar above the page                          |

## Quickstart

**From npm**, like any Mantine package:

```sh
pnpm add mantine-blocks @mantine/core @mantine/hooks
```

```ts
import "@mantine/core/styles.layer.css";
import "mantine-blocks/styles.layer.css";
```

Import the blocks stylesheet after Mantine's: its CSS layer then sits above Mantine's, so blocks can build on core styles.

Chart blocks (`KpiCard`, `ChartCard`) live in `mantine-blocks/charts` and need [`@mantine/charts`](https://mantine.dev/charts/getting-started/). The rest of the library doesn't, so apps without charts can never install it.

## License

[MIT](LICENSE)
