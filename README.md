<p align="center">
  <img src="icon.png" alt="Caps Hint icon" width="128">
</p>

<h1 align="center">Caps Hint</h1>

<p align="center">A GNOME Shell extension that shows a small Caps Lock pill right under the text caret while Caps Lock is on.</p>

![Caps Hint showing the Caps Lock pill under the caret](preview.png)

The pill shows up when Caps Lock is on and a text field has focus, follows the caret, and hides once you keep typing. Turning Caps Lock off hides it at once.

## Requirements

- GNOME Shell 50 or 51
- Wayland session
- An app that reports its caret position through IBus (most GTK, Qt and browser text fields do)

## Install

### From extensions.gnome.org

Search for **Caps Hint** on [extensions.gnome.org](https://extensions.gnome.org) and turn it on.

### From source

```sh
git clone https://github.com/GuilhermmeDev/caps-hint.git
cd caps-hint
gnome-extensions pack --force --extra-source=logic.js --extra-source=caps.svg --extra-source=LICENSE
gnome-extensions install --force caps-hint@GuilhermmeDev.github.io.shell-extension.zip
```

Log out and back in, then enable it:

```sh
gnome-extensions enable caps-hint@GuilhermmeDev.github.io
```

## How it works

- **Caps Lock state:** listens to the Clutter keymap `state-changed` signal and reads `get_caps_lock_state()`.
- **Caret position:** comes from the IBus `set-cursor-location` signal. On Wayland the rectangle arrives in window coordinates and is converted to stage coordinates with `protocol_to_stage_rect()`.
- **Placement:** 6 px below the caret, or above it when there is no room, clamped to the monitor work area.
- **Show and hide logic:** a pure reducer in `logic.js` with no Shell dependencies. A 400 ms grace period keeps the pill from flickering when the caret moves right after it appears.

## Development

`install.sh` symlinks this folder into `~/.local/share/gnome-shell/extensions`, so edits take effect after logging out and back in.

Run the logic tests with GJS:

```sh
gjs -m test/logic.test.js
```

## License

[GPL-2.0-or-later](LICENSE)
