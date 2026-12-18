---
applyTo: 'tests/**'
---

# Testing Guidelines

- Mirror the `src/` directory structure inside `tests/unit/` for Vitest specs (`*.spec.ts`) and put browser workflows in `tests/e2e/` (`*.e2e.ts`).
- Mount Vue components with `@vue/test-utils`. Mock i18n, routing, or stores only when needed, and keep mocks minimal.
- Add focused tests for changed behavior and important edge cases; avoid tests that only restate constants or trivial accessors.
- In Playwright, prefer accessible locators such as `getByRole` and `getByText` over CSS or Tailwind class selectors.
