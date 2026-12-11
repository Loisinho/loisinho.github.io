---
name: git-workflow
description: Manages Git branches, conventional commits and pull requests. Use when starting implementation tasks, preparing reviewed changes for commits, or publishing completed work.
---

# Git Workflow

## General Rules

- Use Git for version control.
- Do not install additional Git tooling or dependencies.
- Never use `git add .` or `git add -A` without inspecting the complete working tree first.
- Never amend, rewrite or delete existing commits unless explicitly requested.
- Never force-push.

## Branch Management

Rules:

- Use lowercase kebab-case.
- Never create a branch if doing so would require abandoning or moving uncommitted user changes.

Naming conventions:

- `feat/<short-description>`
- `fix/<short-description>`
- `test/<short-description>`
- `refactor/<short-description>`
- `docs/<short-description>`
- `chore/<short-description>`

Before implementation:

1. Inspect `git status --short` and `git branch --show-current`.
2. Preserve any pre-existing user changes.
3. If already on an appropriate task branch, reuse it.
4. Otherwise, create a new branch from the current base branch.

## Commit Management

Rules:

- Use imperative, concise descriptions.
- Keep commits atomic and logically independent.
- Do not mix unrelated changes.
- Stage only explicitly selected files.
- Never commit if the reviewer reports CRITICAL or WARNING findings.
- Never commit secrets, credentials, environment files or generated artifacts unless explicitly required.

Commits must follow Conventional Commits:

`<type>(<scope>): <description>`.

Allowed types are:

- `feat`
- `fix`
- `test`
- `refactor`
- `docs`
- `style`
- `perf`
- `build`
- `ci`
- `chore`

Before committing:

1. Verify that the reviewer has explicitly approved the current diff.
2. Run the required project validations.
3. Inspect `git status` and `git diff --cached`.
4. Confirm that only task-related files are staged.
5. Generate a Conventional Commit message.
6. Ask for user confirmation before executing `git commit`.

## Pull Request Management

Rules:

- Only create a PR after the task has been committed and all required validations pass.
- Never push without explicit user authorization.
- Never create or merge a PR without explicit user authorization.
- Never invent issue numbers or references.
- Use the existing GitHub integration or available Git tooling.
- If no supported GitHub integration is available, prepare the PR title and description for the user.

PR title:

`<type>(<scope>): <description>`

PR description must contain:

- Summary: What was implemented.
- Changes: Main technical modifications.
- Related task or issue, when available.

## Completion Report

At the end, report:

- Current branch.
- Commit hash and message, if committed.
- Validation results.
- PR URL, if created.
- Any remaining issues or actions requiring user approval.
