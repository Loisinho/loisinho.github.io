---
name: dependency-updates
description: Assess and update dependencies by security risk, in-range versions, major-version gaps, and maintenance status.
---

Update dependencies only after classifying the requested or discovered updates. Inspect the package manifests and lockfile, the package manager and its configured registry, and the relevant project instructions.

- Use `npm outdated` to compare current, wanted, and latest versions.
- Use `npm audit` to identify reported vulnerabilities.
- An audit result is not proof that all dependencies are safe; verify advisory details and transitive paths.
- Use the repository's existing scripts for validation.
- Do not introduce new tooling just for an update.

## Classify updates

- **Security patch or CVE:** Check the advisory or CVE against the installed and proposed versions, affected dependency path, and fixed version. Prioritize a verified vulnerability over routine updates. Choose the smallest fixed release that is compatible; if no compatible fix exists, explain the exposure and options rather than silently forcing an incompatible version.
- **Wanted update:** The newest version allowed by the dependency range in `package.json` (for npm, the `wanted` column of `npm outdated`). Prefer this low-risk update when it is compatible with the project's runtime and framework. Update the lockfile with the repository's package manager.
- **Major-version gap:** The `latest` version is materially ahead of `wanted`, usually because the declared range excludes a major release. Treat it as a migration, not a routine update. Check official migration notes, runtime/framework support, peer dependencies, and breaking changes. Do not widen ranges or apply major updates without the user's request or confirmation; isolate each high-risk migration so it can be reviewed and reverted independently.
- **Abandoned or framework-frozen dependency:** Verify maintenance status using authoritative sources such as the repository's archive/EOL notice, release history, or maintainer guidance. Check whether an obsolete or frozen framework pins the dependency. Do not infer abandonment from age alone, force overrides, or repeatedly attempt updates blocked by the framework. Report the evidence and recommend viable paths: retain and document the pin, apply a maintained fork/backport where appropriate, upgrade the framework, or plan a migration.

## Implement and validate

1. Make a short inventory of the affected packages, classification, installed/wanted/latest versions, compatibility constraints, and proposed scope.
2. Keep changes minimal. Preserve declared ranges unless intentionally changing them, update the matching lockfile, and avoid unrelated dependency churn.
3. For each change, run the relevant existing tests, type checks, lint, and build scripts as required by the repository instructions. Review the final manifest and lockfile diff, and report checks that could not be run.
4. Report what changed, the version rationale, any unresolved advisories or maintenance risks, and validation results. Do not claim a CVE is fixed until the resolved version and dependency path confirm it.

## Git workflow by scenario

- **Security patch/CVE:** Create a branch `security/<short-description>`. Keep the fix focused and urgent; use a dedicated PR, state the advisory/CVE and affected/fixed versions, and include validation evidence.
- **Wanted updates:** Create a branch `upgrade/<short-description>`. Group only compatible, low-risk in-range updates with a coherent scope; keep unrelated packages separate. A PR should summarize the package/version changes and checks.
- **Major-version migration:** Create a branch `upgrade/<package-or-migration>`. Use a separate branch and PR for each risky migration (or tightly coupled set), document breaking changes and migration steps, and include compatibility and test evidence.
- **Abandoned or framework-frozen dependency:** Do not create a routine update branch when no safe update is available. If the user authorizes remediation, suggest `refactor/<migration>` for replacing/migrating away from it, `upgrade/<framework>` for a framework upgrade, or `security/<short-description>` for an urgent verified security fix. Make the blocker, options, and any temporary risk explicit in the PR.
