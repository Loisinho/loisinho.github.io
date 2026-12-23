# Implementation Roadmap

## Phase 0 — Repository Foundation

- Create a Vue 3 + TypeScript + Vite project.
- Configure ESLint, Prettier, Tailwind and scripts.
- Add a minimal structure and documentation.
- Set up CI for lint, typecheck, tests and build.

## Phase 1 — Application Framework

- Configure Vue I18n.
- Configure Vue Router with the initial routes.
- Implement the layout, navigation and footer.
- Implement light/dark theme support with persistence.
- Define visual tokens, typography and breakpoints.

## Phase 2 — Content

- Define `Profile`, `Skill`, `Experience` and `Project` models.
- Implement bilingual local data.
- Define a `ContentService` and a local data provider.
- Connect views to services rather than direct data files.

## Phase 3 — Views

- Home.
- Experience.
- Skills.
- Projects and project details.
- Contact.
- 404 Page.

## Phase 4 — Quality and Deployment

- Unit and component testing.
- E2E testing for navigation, languages and themes.
- SEO, accessibility, performance and image optimization.
- Deployment and verification of SPA routes.

## Phase 5 — 3D and Interaction Evolution

- Develop the Three.js playground within its isolated route and view, keeping rendering responsibilities out of the shared application shell.
- Evolve the playground incrementally into a scroll-driven circuit-board experience; see the [3D Evolution brief](APP-3D-EVOLUTION.md) for staged outcomes and acceptance criteria.
- Custom cursor and menus.

## Phase 6 — Optional Evolution

- Privacy-focused analytics.
- Additional languages ​​or features.
