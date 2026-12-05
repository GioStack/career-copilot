# 0023. Organize the frontend by feature

## Status

Accepted (2026-12-05).

## Context

The frontend grows from a single start page to one page per vault section: profile, experience, achievements, education, skills, projects and languages. The backend already groups its code this way, under `career_copilot/vault/<section>/` (ADR 0002 and ADR 0009).

The first page, Profile, needed a home. Each page brings its component, its tests and, later, its queries and mutations.

React projects are usually organized in one of two ways:

- **By type**: `components/`, `hooks/`, `pages/`, `tests/`, each holding that kind of file for every page.
- **By feature**: one folder per page, holding everything that page needs.

## Decision

- **Pages live in `src/vault/<section>/`**, with the same section names as the backend. The Profile page is `src/vault/profile/ProfilePage.tsx`.
- **A file used by one page stays in that page's folder**, for example its form or its queries.
- **Shared parts move out when a second page needs them**: UI to `src/components/`, logic without UI to `src/lib/`. These folders are created then, not before.
- **Tests sit next to the file they test**: `ProfilePage.test.tsx` beside `ProfilePage.tsx`. Vitest finds `*.test.tsx` files anywhere.
- **`src/client` stays generated** (ADR 0022) and is not edited by hand.
- **Routes go in `src/routes/`** once TanStack Router is added.
- **Configuration files stay at the root of `frontend/`**, where each tool looks for them.

## Alternatives considered

- **By type** (`components/`, `pages/`, `hooks/`): one change to a page touches several folders, and it is hard to see what belongs to which page.
- **Tests in a separate `tests/` folder**, as in the backend: imports become `../src/...`, and tests drift away from their files when files move.
- **Configuration files in a `config/` folder**: every tool would need a flag to find its file, in every script and in CI.

## Consequences

- A page and everything it needs are in one folder, so it is easy to find, change or delete.
- The same section names in the frontend and the backend make it easy to match a page to its API.
- Moving a part to `src/components/` or `src/lib/` when a second page needs it is a small refactor.
- The editor can nest each test under its file, so the folders stay readable.
