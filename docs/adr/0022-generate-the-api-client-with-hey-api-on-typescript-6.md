# 0022. Generate the API client with Hey API on TypeScript 6

## Status

Accepted (2026-12-01). Refines ADR 0020.

## Context

ADR 0020 generates the frontend's API client from the backend's OpenAPI schema with Hey API (`@hey-api/openapi-ts`). Setting it up showed three problems:

- Hey API builds the TypeScript code with the TypeScript compiler API. TypeScript 7, the Go rewrite released in July 2026, does not provide that API, so generating the client failed with `ts.SyntaxKind` undefined.
- Hey API 0.99.0 pins `cross-spawn` 7.0.6 and `js-yaml` 4.2.0, which have known vulnerabilities (critical and high). Fixed versions exist in the same major versions: `cross-spawn` 7.1.2 and `js-yaml` 4.3.2.
- The generated code does not follow the project's Biome rules: different quotes, and lint rules it breaks. It is rewritten on every generation, so it cannot be fixed by hand.

## Decision

- **TypeScript 6** (`~6.0.3`) instead of 7. It is the same language and still provides the compiler API.
- **Hey API pinned to an exact version** (`0.99.0`). It is still 0.x and does not follow semantic versioning.
- **npm `overrides`** force `cross-spawn` 7.1.2 and `js-yaml` 4.3.2, so `npm audit` reports no vulnerabilities.
- **The client is generated into `frontend/src/client`** with `just web-generate`, which reads `http://127.0.0.1:8000/openapi.json` from the running backend.
- **The generated client is committed**, so CI can build without a running backend.
- **Biome ignores `src/client`**. The TypeScript compiler still checks it.
- **No `baseUrl` in the client**, so requests stay relative (`/api/...`) and go through the proxy (ADR 0021).

## Alternatives considered

- **Hey API 0.90.10**: no vulnerable dependencies, but it has its own vulnerability in the code it generates, which reaches the browser.
- **openapi-typescript with openapi-fetch**: fewer dependencies, but it requires TypeScript 5 and also uses the compiler API.
- **`npm audit fix --force`**: downgrades Hey API instead of fixing the dependencies.
- **Types and requests written by hand**: no tool, but every schema is written twice and API changes are found only at runtime.
- **Waiting for TypeScript 7 support**: no workarounds, but the frontend would keep calling the API by hand.

## Consequences

- After an API change, `just web-generate` updates the client, and the TypeScript compiler shows every place in the frontend that must change.
- Type checks are slower than with TypeScript 7; for a project this size the difference is small.
- The `overrides` can be removed once Hey API depends on fixed versions; `npm audit` shows when.
- The project can move back to TypeScript 7 once Hey API supports it.
- Generating the client needs the backend running (`just dev`).
