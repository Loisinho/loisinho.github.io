---
applyTo: 'src/{data,types,locales,components,views}/**'
---

# Content & i18n Guidelines

- Never hardcode user-facing strings inside `.vue` templates; always use Vue I18n.
- Keep portfolio content in `src/data/` and its domain types in `src/types/`. Reuse or extend the existing types rather than duplicating data shapes.
- Data modules in `src/data/` must store language-agnostic values (IDs, slugs, URLs, dates, tech tags) and reference translation keys for translatable text (descriptions, roles), or export structured localized dictionaries matching configured locales.
