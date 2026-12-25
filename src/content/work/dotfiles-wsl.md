<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Windows and WSL setups tend to sprawl: a tiling window manager here, a terminal profile there, editor configs in two places. Copying them between machines by hand is tedious and easy to get partially wrong.

## What it is

Dotfiles WSL is a personal collection of Windows Subsystem for Linux dotfiles. It keeps the configuration for a keyboard-driven environment in one repository, covering GlazeWM for tiling on Windows, Windows Terminal, VS Code, and Neovim, Vim and Zsh inside WSL.

## How to use it

Copy the pieces you need into the matching locations:

- `glazewm/config.yaml` into GlazeWM's config location
- `winterminal/settings.json` into Windows Terminal
- `vscode/settings.json` and `vscode/keybindings.json` into VS Code
- `nvim/`, `vim/` and `zsh/.zshrc` into your WSL home directory

The repository's guide pages walk through each piece. Review and back up your existing configurations before overwriting anything.

## Stack and implementation

The configs are plain files in their native formats — YAML for GlazeWM, JSON for VS Code and Windows Terminal, Vim Script and Lua for the editors, and Zsh for the shell. A short workflow demo GIF is included under `assets/`.

## Links

- [Read article](https://fathulfahmy.github.io/dotfiles-wsl/)
- [Source on GitHub](https://github.com/fathulfahmy/dotfiles-wsl)
