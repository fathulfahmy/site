<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

A failing PC usually needs more than one tool: a rescue environment, a disk-imaging utility, a network installer, and clean OS installers. Carrying a stack of USB drives for each of them is slow and easy to get wrong.

## What it is

AIO USB Drive is a curated list of diagnostic, rescue and installer tools that all live on a single multiboot USB drive built with [Ventoy](https://www.ventoy.net/en/download.html). It covers open-source options such as SystemRescue, Rescuezilla, Netboot.xyz, Debian, Ubuntu, Fedora and Arch Linux, alongside closed-source tools such as Hiren's BootCD PE, Windows 11 and an Office 365 installer, plus community picks.

## How to use it

You need a USB drive of at least 32 GB; 64 GB is recommended if you want every program on the list.

1. Format the USB drive.
2. Download and extract Ventoy.
3. Run `Ventoy2Disk.exe` on Windows or `VentoyGUI` on Linux, select the USB drive and install Ventoy.
4. Download the ISOs you want from the linked sources and copy them onto the Ventoy drive.
5. Boot the target PC from the USB drive and pick an ISO from the Ventoy menu.

The drive still works as an ordinary USB drive, so files can be added or removed at any time, and the Ventoy install can be removed by formatting the drive.

## Stack and implementation

The repository is a single curated Markdown guide: `README.md` lists each open-source and closed-source tool with a short description and download link, followed by community picks and alternatives.

## Links

- [Showcase site](https://fathulfahmy.github.io/aio-usb-drive/)
- [Source on GitHub](https://github.com/fathulfahmy/aio-usb-drive)
