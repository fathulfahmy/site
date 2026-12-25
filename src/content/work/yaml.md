<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Theme colors are often first defined for one target (a terminal, an editor, a stylesheet) and then copy-pasted into others. YAML-based configs need the same palette without duplicating hex values.

## What it is

YAML is the Catppuccin color palette exposed as YAML anchors. All four flavors — Latte, Frappé, Macchiato and Mocha — have every color available as a reusable anchor, so other YAML files can reference them instead of repeating raw hex codes. The repository also includes a Whiskers template (`template.tera`) that generates `catppuccin.yaml`.

## How to use it

Use `catppuccin.yaml` directly in your own YAML files and reference the anchors where you need a palette color. To regenerate it after changing the template, run the provided justfile recipe with [Whiskers](https://github.com/catppuccin/whiskers) installed:

```bash
just build
```

## Stack and implementation

The project is mostly one generated YAML file plus the Tera template and a short `justfile`. The `just build` recipe simply calls `whiskers template.tera`, keeping the generated palette reproducible from the upstream Catppuccin source.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/yaml)
