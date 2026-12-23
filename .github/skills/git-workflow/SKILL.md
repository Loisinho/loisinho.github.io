---
name: git-workflow
description: Guides Git branch, commit, and pull request workflows and suggestions while protecting existing work.
---

# Git Workflow

Use this skill when the user requests a Git workflow action or asks for suggestions about branches, commits, or pull requests. Agents must consult it whenever they provide Git workflow suggestions, even if they are not being asked to perform Git operations. For ordinary implementation, preserve the current branch and do not stage or publish changes.

## General Rules

- Inspect `git status --short`, the current branch, and staged and unstaged diffs. Preserve user changes and keep task changes separate.
- Do not move uncommitted changes to another branch. Create or switch branches only when the user requests it or the workflow explicitly requires it and the working tree is safe.
- Never amend, rewrite, delete existing commits, or force-push.
- Never use `git add .` or `git add -A`; stage only named, reviewed task files when staging is requested.
- Use lowercase kebab-case.

## Branch Management

- Always create the new branch starting from `origin/develop`.
- Naming convention: `<type>/<short-description>`.
- Allowed types: `feat`, `fix`, `test`, `refactor`, `docs`, `security`, `upgrade`, and `chore`.

## Commit Management

- Commit only with explicit user authorization, after required checks pass and any required review is approved.
- Use an atomic Conventional Commit: `<type>(<scope>): <imperative-description>`.
- Allowed types: `feat`, `fix`, `test`, `refactor`, `docs`, `style`, `perf`, `build`, `ci`, `chore`.
- Inspect the staged diff and confirm it contains only authorized task changes.
- Do not commit secrets, credentials, environment files, or generated artifacts unless explicitly required.

## Pull Request Management

- Push, create, or merge a pull request only with explicit user authorization.
- Only create a PR after the task has been committed and all required checks pass.
- PR title: `<type>(<scope>): <description>`.
- PR description must contain a Summary (what was implemented), the Changes (main technical modifications), and Related task or issue (when available).
- Use available GitHub tooling; if unavailable, prepare the title and description for the user. Do not invent issue references.

## Git Workflow Suggestions

When suggesting branch, commit, or PR metadata, use this complete format and include every applicable field. Clearly label it as a suggestion; do not imply any Git operation has been performed.

```text
Suggested Git workflow
- Branch: <type>/<short-description>
- Base: origin/develop
- Commit(s):
  - <type>(<scope>): <imperative description>
- PR title: <type>(<scope>): <description>
- PR description:
  - Summary: <what will be implemented>
  - Changes: <main technical modifications>
  - Related task or issue: <reference, or "None provided">
```

- If only some Git metadata is relevant, include the requested field(s) in this same labeled format and do not invent the rest. Whenever a PR is suggested, include its title and complete description.
- Suggestions do not authorize actions. Stage, commit, push, create, or merge only with the explicit authorization required by the relevant rules above.
