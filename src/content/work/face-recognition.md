<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Face recognition demos often rely on a single model and a fixed setup. In practice you want to detect people in the frame first, crop each face, then choose the recognition engine that fits your data.

## What it is

Face Recognition is a real-time webcam face recognition project built with OpenCV, YOLO person detection and the `face_recognition` library, with a DeepFace implementation available as an alternative. It detects people with YOLO11 pose, crops each person, and matches the face against a local face database. Both engines sit behind a shared service interface, so swapping recognisers does not change the rest of the app.

## How to use it

Add one folder per person to `face_recognition_db/`, with face images inside — the repo includes an example folder for Fathul. Then run:

```bash
uv sync
uv run python app/main.py
```

The app opens a webcam window with the recognition overlay; press `q` to close it.

## Stack and implementation

The project is managed with uv and requires Python 3.12 or newer. `app/main.py` runs the camera loop, `app/services/` holds the `face_recognition` and DeepFace service implementations, and dependencies are declared in `pyproject.toml`. A pre-commit configuration and a screenshot under `docs/` are included.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/face-recognition)
