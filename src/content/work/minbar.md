<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

GlazeWM handles tiling on Windows, but its default Zebar setup is not a slim top bar. Building and packaging a small widget pack from scratch means learning the zpack format first.

## What it is

Minbar is a minimal Zebar widget pack for GlazeWM that renders a single compact 20px top bar anchored to the top edge across all monitors. It is packaged as a `zpack.json` widget pack derived from the `glzr-io.starter` template, with the widget markup in `default.html`, styles in `styles.css` and a preview image under `resources/`.

## How to use it

1. Install [GlazeWM](https://github.com/glzr-io/glazewm) and [Zebar](https://github.com/glzr-io/zebar).
2. Add this repository as a Zebar widget pack, or copy `zpack.json`, `default.html` and `styles.css` into your Zebar widgets folder.
3. Start GlazeWM and Zebar so the top bar can connect to the GlazeWM provider.

## Stack and implementation

The widget is plain HTML, CSS and JavaScript served by Zebar as a static zpack. `zpack.json` declares one non-resizable, non-transparent widget named `default` and includes the HTML and CSS files; the bar sizes itself to a single 20px row.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/minbar)
