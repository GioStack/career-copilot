# Career Copilot

![Career Copilot](assets/cover.jpg)

Store your career data once. Tailor your CV, summary and cover letter to every job posting.

**Open source · Local-first · Bring your own LLM key · In progress**

## The problem

Job seekers rewrite the same experience for every application. The facts stay the same; only the angle changes for each role.

## How it works

```mermaid
flowchart LR
    A["Your career data<br/>profile, skills, experience,<br/>achievements, languages,<br/>projects, education,<br/>certifications"] --> B[("Career Vault<br/>PostgreSQL")]
    J["Job posting"] --> C["LLM<br/>your own API key"] --> R["What the<br/>job asks for"]
    B --> T["Tailoring"]
    R --> T
    T --> D["Tailored CV"]
    T --> E["Summary"]
    T --> F["Cover letter"]

    classDef done fill:#0F172A,stroke:#14B8A6,color:#fff
    classDef next fill:#fff,stroke:#94A3B8,color:#334155,stroke-dasharray: 5 5
    class A,B,J,C,R done
    class T,D,E,F next
```

Solid boxes work today. Dashed boxes are next.

## Status

| Works today | Coming next |
|---|---|
| Career Vault API: profile, skills, experience, achievements, languages, projects, education, certifications | The other vault pages in the frontend |
| LLM connection for any supported provider (Pydantic AI) | CV upload that fills the vault |
| React frontend set up (Vite, TypeScript), API under `/api` behind a proxy | **Tailoring engine**: CV, summary, cover letter |
| Typed API client generated from the OpenAPI schema (Hey API) | Interview preparation |
| Input validation (Pydantic) | |
| Database migrations (Alembic), checked in CI | |
| 100+ tests on a separate test database | |
| CI on every pull request for backend and frontend (GitHub Actions) | |
| One command to set up, start or check everything (`just`) | |
| Profile page: load and save, fields in sections, completeness, next steps | |
| Job posting analysis (AI): requirements, responsibilities and keywords as structured data | |

## Key decisions

| Decision | Why | Trade-off |
|---|---|---|
| **FastAPI** | Validation and API docs come from type hints | No built-in auth or migrations |
| **PostgreSQL in Docker** | Vector search (`pgvector`) for the AI features, real foreign keys | Docker must be running |
| **Alembic migrations, run outside the app** | Schema changes keep the data; CI fails if a model has no migration | One more step before starting the app |
| **UUID ids** | Data can move between machines without id clashes | Harder to read while debugging |
| **Tests through the API** | Tests check what the client actually receives | Slower than testing schemas directly |
| **Pydantic AI for the LLM** | Any supported provider with one set of settings; answers are checked against schemas | Larger install; a major-version upgrade is expected |
| **React + Vite single-page app** | FastAPI is already the server; the API types are generated from its schema | Node.js is needed next to Python |
| **API under `/api` behind a proxy** | The browser sees one origin, so no CORS; page URLs and API URLs never clash | Production needs a reverse proxy |
| **API client generated with Hey API** | One source of truth (the Pydantic schemas); API changes show up as type errors | TypeScript 6 instead of 7 until Hey API supports it |

Every decision is explained in [`docs/adr/`](docs/adr/).

## How it evolved

```mermaid
flowchart LR
    A["SQLite<br/>skills API"] --> B["Profile &<br/>experience"] --> C["CI with<br/>GitHub Actions"] --> D["PostgreSQL<br/>in Docker"] --> E["Alembic<br/>migrations"] --> F["Achievements,<br/>languages, projects"] --> G["Education"] --> H["LLM connection<br/>(Pydantic AI)"] --> I["React frontend<br/>+ /api proxy"] --> K["Generated<br/>API client"] --> L["Profile<br/>page"] --> M["Job posting<br/>analysis (AI)"]
```

I started with SQLite for zero setup, then moved to PostgreSQL once the AI plans needed vector search ([ADR 0014](docs/adr/0014-use-postgresql-in-docker.md)).

## Limitations

- Only the profile page so far; the other vault sections are available through the API at `/docs`.
- The only AI feature so far is reading a job posting, through the API. It does not write a CV yet, and its answers can differ a little from run to run.
- Single user, no login, by design for a local app.

## Run it locally

Requires Docker (running), [uv](https://docs.astral.sh/uv/), [just](https://just.systems/) (`uv tool install rust-just`) and Node.js 26 (version in `frontend/.nvmrc`).

```bash
just setup          # first time: create backend/.env, start PostgreSQL, apply the migrations, install the frontend packages
just dev            # run the API; docs at http://127.0.0.1:8000/docs
just web            # run the frontend at http://localhost:5173 (needs just dev for /api)
```

To use your own database password, edit `backend/.env` before the first `just setup`. An LLM key can be added at any time.

After an API change, with `just dev` running:

```bash
just web-generate   # regenerate the API client in frontend/src/client
```

Before a commit:

```bash
just check          # lint, format and test the backend
just web-check      # lint, format, test and build the frontend
```

Run `just` to list all commands.

How tests are written: [`docs/testing.md`](docs/testing.md)

## Tech stack

Python 3.12 · FastAPI · Pydantic v2 · SQLAlchemy 2 · PostgreSQL · Pydantic AI · Docker Compose · uv · just · pytest · ruff · GitHub Actions

React · TypeScript · Vite · Tailwind CSS · TanStack Query · Hey API · Vitest · Testing Library · Biome · npm
