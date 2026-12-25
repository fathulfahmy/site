<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

When a key stops responding, or you are testing a new or compact keyboard, it helps to see exactly which keys the browser registers. Full diagnostic suites are overkill for a quick check.

## What it is

Min Keyboard Tester is a small web app for testing keyboard keys. It highlights pressed keycaps on a full on-screen keyboard in real time, using the keyboard event `code` rather than the typed character, so the result is independent of the active layout. Optional timeout highlighting and key sounds help catch keys that stick or never register, and a dark mode is included. It works on desktop, tablet and mobile.

## How to use it

Open the [live tester](https://fathulfahmy.github.io/min-keyboard-tester/) and start pressing keys. Each key lights up on the on-screen keyboard as it is detected.

To run it locally, open `index.html` in a browser, or serve the folder with Python and visit `http://localhost:8000`:

```bash
python -m http.server 8000
```

The feature toggles in the interface switch timeout highlighting, key sounds and dark mode on or off.

## Stack and implementation

The app is plain HTML, CSS and JavaScript with jQuery, shipped as a static site (`index.html`, `index.js`, `style.css`) hosted on GitHub Pages with `.nojekyll`. Screenshots live under `docs/`.

## Links

- [Test your keyboard](https://fathulfahmy.github.io/min-keyboard-tester/)
- [Source on GitHub](https://github.com/fathulfahmy/min-keyboard-tester)
