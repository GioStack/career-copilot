# Recipes run in PowerShell on Windows and in sh elsewhere (ADR 0017).
set windows-shell := ["powershell.exe", "-NoLogo", "-Command"]

# List the recipes.
default:
    @just --list

# Set up the project on a new machine: .env, database, backend and frontend packages.
setup: env-file up web-install

# Create backend/.env from .env.example if it does not exist yet.
[private]
env-file:
    {{ if path_exists(justfile_directory() / "backend" / ".env") == "true" { "echo 'backend/.env already exists'" } else { "cp backend/.env.example backend/.env" } }}

# Start the database and apply the migrations.
[working-directory('backend')]
up: db
    uv run alembic upgrade head

# Fix, format and check the backend code.
[working-directory('backend')]
lint:
    uv run ruff check --fix --exit-zero .
    uv run ruff format .
    uv run ruff check .

# Run the backend tests; pass a path to run only some of them.
[working-directory('backend')]
test *args:
    uv run pytest {{args}}

# Lint and test the backend.
check: lint test

# Run the API with auto-reload.
[working-directory('backend')]
dev:
    uv run uvicorn career_copilot.main:app --reload

# Install the frontend packages exactly as locked.
[working-directory('frontend')]
web-install:
    npm ci

# Run the frontend with hot reload.
[working-directory('frontend')]
web:
    npm run dev

# Fix, format, check, test and build the frontend.
[working-directory('frontend')]
web-check:
    npm run format
    npm run lint
    npm test
    npm run build

# Run the frontend tests.
[working-directory('frontend')]
web-test:
    npm test

# Generate the API client from the backend's OpenAPI schema; needs just dev running.
[working-directory('frontend')]
web-generate:
    npm run generate

# Start the database and wait until it is healthy.
[private]
db:
    docker compose up -d --wait
