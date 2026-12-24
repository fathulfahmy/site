<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Public Google Docs and Sheets do not offer a plain "download all as files" option: Docs export to one format, Sheets export per sheet, and getting both into a tidy archive takes several manual steps.

## What it is

Google Doc Sheet Bypass is a FastAPI web app that downloads public Google Docs and Sheets as Word and CSV files in a single ZIP archive. You choose either Docs to docx or Sheets to csv, enter the document ID, and click **Download all**. For spreadsheets, it discovers every sheet in the workbook and converts each one.

## How to use it

The easiest path is Docker Compose:

```bash
docker compose up --build
```

Then open `http://localhost:8000`, pick the conversion mode, paste the document ID and download the resulting archive. You can also run the FastAPI app directly with uv using `main.py` and the dependencies in `pyproject.toml`.

## Stack and implementation

The server is Python with FastAPI and Jinja templates (`templates/index.html`), with Bootstrap styling under `static/`. The repository ships a `Dockerfile`, `compose.yml`, a `pyproject.toml` with dependencies locked in `uv.lock`, and a pre-commit configuration for code quality.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/google-doc-sheet-bypass)
