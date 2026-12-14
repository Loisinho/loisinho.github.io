---
name: git-workflow
description: Guides explicitly requested Git branch, commit, and pull request workflows while protecting existing work.
---

# Git Workflow

Use this skill when the user requests a Git workflow action. For ordinary implementation, preserve the current branch and do not stage or publish changes.

## General Rules

- Inspect `git status --short`, the current branch, and staged and unstaged diffs. Preserve user changes and keep task changes separate.
- Do not move uncommitted changes to another branch. Create or switch branches only when the user requests it or the workflow explicitly requires it and the working tree is safe.
- Never amend, rewrite, delete existing commits, or force-push.
- Never use `git add .` or `git add -A`; stage only named, reviewed task files when staging is requested.
- Use lowercase kebab-case.

## Branch Management

- Always create the new branch starting from `origin/develop`.
- Naming convention: `<type>/<short-description>`.
- Allowed types: `feat`, `fix`, `test`, `refactor`, `docs` and `chore`.

## Commit Management

- Commit only with explicit user authorization, after required checks pass and any required review is approved.
- Use an atomic Conventional Commit with an imperative subject: `<type>(<scope>): <description>`.
- Allowed types: `feat`, `fix`, `test`, `refactor`, `docs`, `style`, `perf`, `build`, `ci`, `chore`.
- Inspect the staged diff and confirm it contains only authorized task changes.
- Do not commit secrets, credentials, environment files, or generated artifacts unless explicitly required.

## Pull Request Management

- Push, create, or merge a pull request only with explicit user authorization.
- Only create a PR after the task has been committed and all required checks pass.
- PR title: `<type>(<scope>): <description>`.
- PR description must contain a Summary (What was implemented), the Changes (Main technical modificatiions) and Related task or issue (when available).
- Use available GitHub tooling; if unavailable, prepare the title and description for the user. Do not invent issue references.

## Completion Report

At the end, report:

- Current branch.
- Commit hash and message, if committed.
- Validation results.
- PR URL, if created.
- Any remaining issues or actions requiring user approval.
