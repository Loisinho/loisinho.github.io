# Portfolio Architecture

## Objective

A web developer portfolio with a minimalist and elegant aesthetic, supporting two languages ​​(Spanish and English), light/dark mode and route-based navigation.

## Stack

Vue 3, TypeScript, Vite, Vue Router, Vue i18n, Pinia, Tailwind CSS, Vitest, Playwright, ESLint and Prettier.

## Target Structure

```text
src/
├── app/                # application composition and configuration
├── assets/             # processed images, fonts and resources
├── components/
│   └── common/         # shared components, navigation and language/theme selector
├── composables/        # reusable Vue logic
├── data/               # typed and localized local content
├── features/           # complex functionalities, should they arise
├── i18n/               # interface configuration and messages
├── layouts/            # shared layouts
├── router/             # routes, location and guards
├── services/			      # contract and content providers
├── stores/             # justified global state
├── types/              # domain models
├── utils/              # pure functions
└── views/              # views linked to routes
tests/
├── e2e/                # E2E tests
└── unit/               # unit tests
```

## Routes

- `/` redirects according to the browser's first preferred language: Spanish for an `es` language tag and English otherwise. Explicit `/es` and `/en` routes remain authoritative.
- `/:locale(es|en)?` and its child routes `experience`, `skills`, `projects`, `projects/:slug`, `contact`, and URL-only `playground`.
- Unknown routes display a localized 404 page.

## Internationalization

Professional-grade content is stored in TypeScript models with language-specific fields. Vue I18n manages everything else.

## Themes

`light` and `dark` themes. When no valid saved choice exists, the browser's color-scheme preference supplies the default and is followed until the user explicitly chooses a theme in the app; that choice is persisted and takes precedence. Define semantic color tokens in `src/assets/base.css`:

| Token                     | Light     | Dark      |
| ------------------------- | --------- | --------- |
| `--color-background`      | `#deded5` | `#272525` |
| `--color-background-soft` | `#efefeb` | `#131212` |
| `--color-text`            | `#23231b` | `#ebeaea` |
| `--color-text-secondary`  | `#444435` | `#cecbcb` |
| `--color-text-muted`      | `#5a5a46` | `#bbb7b7` |
| `--color-border`          | `#b3b39e` | `#595555` |
| `--color-accent`          | `#ff5714` | `#ff5714` |

Components should use these semantic tokens rather than hard-coded theme colors.

## Visual System

### Interface Icons

Use the shared `@lucide/vue` icon set for interface icons, and render brand marks through reusable components using its provided SVG.

### Typography

Use the self-hosted Montserrat font for body text, followed by the fallbacks defined in `src/assets/base.css`. The body defaults to `16px` with a `1.6` line height. Use this type scale for interface text and headings:

| Token  | Size   |
| ------ | ------ |
| `xs`   | `12px` |
| `sm`   | `14px` |
| `base` | `16px` |
| `lg`   | `18px` |
| `xl`   | `20px` |
| `2xl`  | `24px` |
| `3xl`  | `30px` |
| `4xl`  | `36px` |

### Breakpoints

Use Tailwind CSS's default mobile-first breakpoints; do not define a separate breakpoint scale:

| Prefix | Minimum width |
| ------ | ------------- |
| `sm`   | `640px`       |
| `md`   | `768px`       |
| `lg`   | `1024px`      |
| `xl`   | `1280px`      |
| `2xl`  | `1536px`      |

## Content

Views consume the asynchronous `ContentService` through the shared `useAsyncContent` composable and must not import modules from `src/data/`. The initial local provider retrieves TypeScript-based data; views select localized fields using the active locale. The composable exposes loading and error states and ignores stale results when requests overlap. Keep this read-only, route-level content out of Pinia; use stores only when shared mutable client state requires them.

## Views

- Home: value proposition, summary and featured projects.
- About: profile and background.
- Experience: professional history and verifiable achievements.
- Skills: technologies grouped by category.
- Projects: list, filters (if they add value) and project-specific details (via slug).
- Contact: professional channels and a contact form (only if a backend or secure provider is in place).

## Quality

- Typecheck, lint, test and build in CI.
- Testing of routes in both languages, theme selection, keyboard navigation and key views.
- SEO per route and language: title, description, canonical tags, hreflang and social metadata.
- Do not include fictitious personal data. Use placeholders until the actual content is provided.
