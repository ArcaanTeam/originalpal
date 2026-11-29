# apps/api — FastAPI (Clean Architecture)

- Python 3.13, uv, FastAPI, Pydantic v2, SQLAlchemy 2 (async) + Alembic, PostgreSQL, Redis, Celery.
- Layout: `src/app/shared/` (kernel), `src/app/modules/<module>/{domain,application,infrastructure,interfaces}`, `src/app/interfaces/http/` (app wiring), `src/app/container.py` (composition root).
- Run: `uv run fastapi dev src/app/main.py`; tests: `uv run pytest`; lint: `uv run ruff check && uv run mypy src && uv run lint-imports`.
- Use case template: `docs/01-architecture.md#use-case-template`. Router template: `docs/03-api-conventions.md#router-template`.
- Persian text normalization (ی/ک, ZWNJ, Arabic→Persian digits) lives in `shared/text/persian.py`; always normalize user text before storing/searching.
- Never import `modules/<a>/domain|infrastructure` from `modules/<b>`.
