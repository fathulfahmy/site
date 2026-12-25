<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Sending medical images to a cloud model raises privacy questions and requires an API budget. For a prototype, it is useful to run a small analysis service entirely against a local model.

## What it is

Medical Imaging Agent is a FastAPI service that uses a local Ollama model through LangChain to analyse medical images into structured radiology findings. Given one or more images and optional text, it returns an imaging category, findings with severity and confidence, a clinical summary, recommendations and a critical flag.

## How to use it

Make sure Ollama is running with the model, then start the service:

```bash
ollama pull gemma3
docker compose up --build
```

Send a `POST` request to `http://localhost:8000/api/v1/medical_imaging` with one or more `images` files and optional `text`. The model and other settings are configured through environment variables.

## Stack and implementation

The backend lives in `backend/` as a Python project managed with uv, using FastAPI for the API, LangChain with structured output for the model call, and Docker Compose for local runs. The app package is under `backend/app/`.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/medical-imaging-agent)
