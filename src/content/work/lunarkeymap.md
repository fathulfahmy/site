<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

VS Code is not Vim, but many developers want a LunarVim-style, keyboard-driven workflow inside it without rebuilding their keybindings from scratch. Remembering which command sits behind each shortcut is half the battle.

## What it is

Lunar Keymap is a VS Code extension that brings a LunarVim-inspired workflow to VS Code. It groups keybindings under a `ctrl+space` leader and uses Which Key to show the available continuations as you type. The bindings cover buffers and editors, debugging, find and replace, Git, insert mode, LSP actions, opening files, peeking, search, UI toggles and window management.

## How to use it

Install the extension from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=fathulfahmy.lunarkeymap) or the [Open VSX Registry](https://open-vsx.org/extension/fathulfahmy/lunarkeymap). Press `ctrl+space` and follow the on-screen Which Key menu — for example `ctrl+space+b+b` lists open buffers and `ctrl+space+d+d` starts debugging.

The README includes the full keybinding tables. Both the default settings and the leader shortcut can be changed in configuration, and the extension ships with a changelog and contribution guide.

## Stack and implementation

It is a VS Code extension: the extension manifest and the full Which Key binding trees live in `package.json`, demo GIFs for each keybinding group sit under `docs/`, and release history is kept in `CHANGELOG.md`.

## Links

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=fathulfahmy.lunarkeymap)
- [Source on GitHub](https://github.com/fathulfahmy/lunarkeymap)
