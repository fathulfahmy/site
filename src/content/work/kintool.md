<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Kintone customization scripts often end up repeating the same boilerplate: wrapping REST calls, building DOM widgets by hand, and wiring event handlers. Sharing that code across apps is awkward when customization is uploaded as a single JavaScript file.

## What it is

Kintool is a toolkit for Kintone JavaScript customization that bundles three things into one library: a unified API for the Kintone platform, a set of UI components, and REST API client helpers. It is published on npm and also ships as a single-file IIFE build (`kintool.iife.min.js`) for the Kintone customization screen.

## How to use it

For Kintone itself, download `kintool.iife.min.js` from GitHub Releases, upload it under **JavaScript and CSS Customization**, then load your own script after it and use the global `kintool`. Alternatively install it with `npm install kintool`, load it from unpkg or jsDelivr, or build from source with `npm install && npm run build`.

Call `await kintool.init()` before using the API; it detects whether Kintone is running on desktop or mobile. From there you can call REST helpers such as `kintool.api.record.getRecords(...)` and `kintool.api.record.updateRecord(...)`, mount UI components like `kintool.ui.Dropdown` and `kintool.ui.Button` into space elements, and register events through `kintool.events.on(...)` and `off(...)`.

## Stack and implementation

The library is written in JavaScript and bundled with Rollup, with a Husky hook and ESLint/Prettier setup for development. The README documents the API, UI components and configuration options.

## Links

- [Install from npm](https://www.npmjs.com/package/kintool)
- [Source on GitHub](https://github.com/fathulfahmy/kintool)
