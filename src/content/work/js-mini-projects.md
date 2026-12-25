<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Learning UI patterns is easier when you can read a small, complete example instead of a framework's abstraction. Most component libraries are too large to see the whole picture at once.

## What it is

JS Mini Projects is a collection of nine small vanilla JavaScript UI components styled with Tailwind CSS. The set covers a carousel review, collapsible navbar, collapsible sidebar, FAQ page, image slider, random color generator, simple counter, vanishing navbar and video backdrop. Each demo has its own folder under `public/` and there is an `index.html` landing page that links them together.

## How to use it

Open `index.html` in a browser, or visit the hosted GitHub Pages version, and pick a demo to try. If you change Tailwind classes, rebuild the shared stylesheet from the single input file `src/input.css`:

```bash
npm install
npm run build-css
```

That script runs the Tailwind CLI and writes `public/styles.css`; remove `--watch` if you want a one-off build.

## Stack and implementation

Each mini project is plain HTML, CSS and JavaScript with no framework, kept in its own `public/<project>/` folder alongside its assets. Tailwind CSS is compiled with the Tailwind CLI configured in `tailwind.config.js`. The repo uses `.nojekyll` so GitHub Pages serves the files directly.

## Links

- [Browse the mini projects](https://fathulfahmy.github.io/js-mini-projects/)
- [Source on GitHub](https://github.com/fathulfahmy/js-mini-projects)
