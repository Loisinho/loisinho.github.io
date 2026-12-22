# Project Instructions - Web Developer Portfolio

## Description & Tech Stack

Professional portfolio for a web developer. It should showcase experience, skills and projects, featuring a minimalist, elegant and contemporary aesthetic.

- Vue 3 using TypeScript 6.
- JSX Support, Vue Router, Vue I18n and Pinia.
- Vitest for unit testing.
- Playwright for E2E workflows.
- Oxlint, ESLint and Prettier.
- Tailwind CSS for styling and visual tokens.
- SASS preprocessor (SCSS syntax) for global styles and utilities.

## Commands & Validation

Before finishing any task, run relevant checks and report anything not run to guarantee zero issues.

- Run validation against the full repository. Do not pass changed-file paths, test-name filters, or other scopes that limit lint, formatting, unit tests/coverage, E2E tests, type-checking, or builds to only modified files. This applies to every validation run, including during iteration.
- Use **npm** as the package manager and run **only** the scripts defined in `package.json`; do not add redundant scripts or replace these with direct CLI commands.

## Git & Collaboration

- Follow `.github/skills/git-workflow/SKILL.md` for branch, commit and pull request operations.
- Keep Git metadata, branch names, commit messages, and PR content in English.
- Preserve all pre-existing user changes and never discard uncommitted work.
- Do not commit, push, create or merge a pull request without explicit user authorization.

## Conventions

- Use composition API and `<script setup lang="ts">` for Vue components.
- Prefer standard Vue `<template>` syntax by default. Use JSX/TSX only for highly dynamic, programmatic render functions.
- Build responsive layouts mobile-first.
- Use Tailwind CSS utility classes for component layout, spacing and typography. Reserve SCSS strictly for CSS custom properties, global resets and complex keyframe animations. Avoid `<style scoped lang="scss">` if Tailwind utilities can achieve the same result.
- Use Block, Element, Modifier methodology (BEM) naming for custom classes in HTML and CSS.
- Initial professional content stored in typed TypeScript modules in `src/data/`.
- All tests go into the `/tests` directory.
- Respect the project's structure and format.
- Complete the task by touching as few files as possible.
- Keep the code, variable names, types and commits in English.

## Restrictions

- **DO NOT** install or suggest new libraries without first checking whether an equivalent utility already exists within the project.
- **DO NOT** replace npm scripts with direct CLI invocations.
- **NEVER** commit, push, create PRs or merge without explicit user authorization.
