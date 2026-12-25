<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

A productive Linux desktop is a pile of small configs — window manager, terminal, shell, status bar, compositor, launcher, notifications — and keeping them consistent across machines takes effort.

## What it is

Dotfiles Linux is a personal set of Linux dotfiles for an X11 desktop built around i3, XFCE, Neovim, Rofi, Alacritty, Dunst, Picom and Zsh. It includes three i3 configurations pairing i3bar, Polybar and XFCE companions, plus editor, shell and terminal settings themed with Catppuccin and Gruvbox screenshots in the repository.

## How to use it

Clone the repository and copy the parts you want. The README suggests:

```bash
git clone https://github.com/fathulfahmy/dotfiles-linux.git ~/dotfiles-linux
cp -r ~/dotfiles-linux/.config ~/.config
cp ~/dotfiles-linux/.zshrc ~/dotfiles-linux/.xinitrc ~/dotfiles-linux/.Xresources ~/
```

Review the files and back up your existing configuration first — the `.config` folder contains `alacritty`, `dunst`, `i3`, `lvim`, `nvim`, `rofi`, `picom.conf` and `starship.toml`, while `etc/` holds LightDM, udev and X11 files. The README links to per-topic guide pages for the i3, XFCE and terminal setups.

## Stack and implementation

Everything is plain configuration: Lua and Vim Script for Neovim/LunarVim, shell scripts for session startup, and declarative config files for the X11 tools. Screenshots live under `assets/`.

## Links

- [Browse the dotfiles](https://fathulfahmy.github.io/dotfiles-linux/)
- [Source on GitHub](https://github.com/fathulfahmy/dotfiles-linux)
