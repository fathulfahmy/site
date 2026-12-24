<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Catppuccin palettes are published in several formats, but a plain CSS project wants ready-to-link stylesheets with variables it can use immediately, without a build step or a theme generator.

## What it is

CSS is the Catppuccin color palette as ready-to-use CSS stylesheets and example pages for all four flavors. `stylesheets/` contains `latte.css`, `frappe.css`, `macchiato.css` and `mocha.css`, and `examples/` has a matching demo page for each flavor along with shared `base.css` and `reset.css` files.

## How to use it

Link a flavor stylesheet in your HTML:

```html
<link rel="stylesheet" href="stylesheets/mocha.css" />
```

To preview the included examples locally, run `npx serve .` and open the printed URL. The root `index.html` links the flavors together, with a small 404 page alongside it.

## Stack and implementation

The stylesheets and example pages are generated with Whiskers: Tera templates in `templates/` (`css.tera`, `examples-css.tera`, `examples-html.tera`) are rendered by the `justfile` recipes, keeping all four flavors in sync with the palette. Previews live under `assets/`.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/css)
