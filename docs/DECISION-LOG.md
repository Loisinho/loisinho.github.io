# Decision Log

This document records significant architectural, technical, and workflow decisions made throughout the project.

---

## Index

| ID                                                                   | Date       | Title                                             | Status   |
| :------------------------------------------------------------------- | :--------- | :------------------------------------------------ | :------- |
| [ADR-001](#adr-001-build-a-basic-application)                        | 2026-12-10 | Build a basic application                         | Accepted |
| [ADR-002](#adr-002-use-lucide-for-interface-icons)                   | 2026-12-17 | Use Lucide for interface icons                    | Accepted |
| [ADR-003](#adr-003-isolated-initial-threejs-development-environment) | 2026-12-21 | Isolated initial Three.js development environment | Accepted |

---

## Record

### ADR-001: Build a basic application

- **Date:** 2026-12-10
- **Status:** Accepted _(Proposed | Accepted | Rejected | Obsolete)_
- **Author(s):** @loisinho

#### Context

_[What is the problem, need, or situation that motivates this decision?]_
The project is in an initial phase, starting from a basic application that will evolve in a creative way.

#### Decision

_[What exactly has been decided?]_
Creation of the application's structure and base components.

#### Alternatives considered

1. **Throwaway prototype without structure:** Rejected because it would require rewriting the codebase from scratch when adding new features.
2. **Full architecture from day one:** Rejected due to the risk of over-engineering.

#### Consequences

- **Positive:**
  - Lower initial complexity, making testing and maintenance easier.
  - Flexibility to pivot or adjust the app direction with minimal impact.
- **Negative / Risks:**
  - Secondary features are deferred to later phases.
  - Controlled refactoring will be necessary as the project scales.

---

### ADR-002: Use Lucide for interface icons

- **Date:** 2026-12-17
- **Status:** Accepted
- **Author(s):** @loisinho

#### Context

Consistent interface icons are needed for buttons, links, and actions. Use the Lucide set for interface controls and provided SVG components for brand marks.

#### Decision

Use the `@lucide/vue` icons for interface controls and render the GitHub brand mark using a reusable `GithubIcon` component. Keep the theme control as a native button with its localized name and pressed state, using a switch-style animation.

#### Alternatives considered

1. **Use text labels for every control:** Rejected to maintain the intended compact icon-based interface.
2. **Add unplugin-icons library:** Rejected due to extra Vite configuration and icon-set dependencies.

#### Consequences

- **Positive:**
  - Consistent interface iconography without an additional dependency.
- **Negative / Risks:**
  - Icon-only actions rely on localized accessible names being maintained.

---

### ADR-003: Isolated initial Three.js development environment

- **Date:** 2026-12-21
- **Status:** Accepted
- **Author(s):** @loisinho

#### Context

The portfolio is evolving to include a 3D experience. Development begins on an isolated route and view so as not to interfere with the main application.

#### Decision

Use `Three.js` within an isolated feature, reachable through the lazy-loaded localized route. This feature will evolve within that route until it is ready to be integrated into the core of the app.

#### Alternatives considered

1. **TresJS:** Rejected because it adds a layer of declarative abstraction (Vue components) that ties you to its update cycle and wrappers.
2. **Babylon.js:** Rejected because its ecosystem and "batteries-included" philosophy result in a significantly heavier base bundle and a more opinionated architecture.

#### Consequences

- **Positive:**
  - Lightweight engine, and more control with a modular foundation.
  - In the initial state, rendering and cleanup remain isolated from shared application behavior.
- **Negative / Risks:**
  - The feature must provide its own WebGL failure fallback and lifecycle handling.
