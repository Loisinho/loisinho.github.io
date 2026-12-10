# Decision Log

This document records significant architectural, technical, and workflow decisions made throughout the project.

---

## Index

| ID                                            | Date       | Title                     | Status   |
| :-------------------------------------------- | :--------- | :------------------------ | :------- |
| [ADR-001](#adr-001-build-a-basic-application) | 2026-12-10 | Build a basic application | Accepted |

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
