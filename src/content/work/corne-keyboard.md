<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Building firmware for a split keyboard normally means setting up the QMK toolchain and compiling per half. Not everyone wants to maintain a full build environment just to get a working Corne.

## What it is

This repository collects compiled QMK and Vial firmware together with keymap files for the Corne (CRKBD) rev1 split keyboard. The `firmware/` folder holds ready-to-flash `.hex` files, and `keymap/` holds the QMK Configurator JSON exports used to compile the layouts.

## How to use it

These steps are for the QMK firmware; Linux users can also flash with the QMK CLI via `qmk flash -kb crkbd/rev1 -km default`.

1. Unplug USB and disconnect the TRRS cable between the halves.
2. Open [QMK Toolbox](https://qmk.fm/toolbox), click **Open** and pick a `.hex` from `firmware/`, for example `firmware/crkbd_rev1_qmk-default.hex`.
3. Enable **Auto-flash**.
4. Plug USB into the left half only, double-press its physical reset button and wait for the flash to finish.
5. Repeat for the right half, then reconnect TRRS and plug USB into the left half.

To edit the layout, load the desired JSON from `keymap/` into [config.qmk.fm](https://config.qmk.fm/#/crkbd/rev1/LAYOUT_split_3x6_3) with layout `LAYOUT_split_3x6_3`, compile, download the firmware and flash it with QMK Toolbox. Only QMK Configurator JSON exports can be imported, not KLE JSON.

For Vial, each half has its own firmware file (`crkbd_rev1_vial-default-left.hex` and `-right.hex`); flash the correct side, then remap keys in the [Vial Desktop App](https://get.vial.today/download/) or [Vial Web](https://vial.rocks/). Do not flash the left file to the right half or vice versa.

## Stack and implementation

The output is QMK and Vial firmware built for the CRKBD rev1 board, with QMK Configurator JSON keymaps kept alongside the compiled results.

## Links

- [Firmware guide and showcase](https://fathulfahmy.github.io/corne-keyboard/)
- [Source on GitHub](https://github.com/fathulfahmy/corne-keyboard)
