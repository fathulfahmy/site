<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Testing a pose or movement idea usually means wiring up a model download, a webcam loop and overlay drawing before you can see anything useful. That setup is repeated for every prototype.

## What it is

Pose Detection is a real-time pose detection and landmark tracking demo on webcam video using MediaPipe and OpenCV. It uses EfficientDet-Lite0 for person detection and the MediaPipe Pose Landmarker to track 33 body landmarks, then draws bounding boxes, landmarks and pose connections on the live video feed.

## How to use it

The project is managed with [uv](https://docs.astral.sh/uv/) and requires Python 3.12 or newer:

```bash
uv sync
uv run python main.py
```

The app opens a webcam window; press `q` to close it. Model files live under `models/`, and dependencies are declared in `pyproject.toml` (mediapipe, numpy and opencv-python).

## Stack and implementation

`main.py` runs the camera capture loop and combines the MediaPipe person detector with the pose landmarker before drawing the skeleton overlay with OpenCV. Keeping the detector and landmarker separate helps the landmarks stay attached to the right person in the frame.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/pose-detection)
