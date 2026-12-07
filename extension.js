import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Mtk from 'gi://Mtk';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as IBusManager from 'resource:///org/gnome/shell/misc/ibusManager.js';

import {initialState, reduce, place} from './logic.js';

const FADE_IN_MS = 150;
const FADE_OUT_MS = 200;
const ICON_SIZE = 14;

export default class CapsLockIndicator extends Extension {
    enable() {
        this._state = initialState();

        this._pill = new St.Bin({
            style_class: 'capslock-pill',
            reactive: false,
            visible: false,
            opacity: 0,
            child: new St.Icon({
                gicon: new Gio.FileIcon({file: this.dir.get_child('caps.svg')}),
                icon_size: ICON_SIZE,
                x_align: Clutter.ActorAlign.CENTER,
                y_align: Clutter.ActorAlign.CENTER,
                x_expand: true,
                y_expand: true,
            }),
        });
        Main.layoutManager.uiGroup.add_child(this._pill);

        this._keymap = global.stage.get_context().get_backend().get_default_seat().get_keymap();
        this._caps = this._keymap.get_caps_lock_state();
        this._state = reduce(this._state, {type: 'caps', on: this._caps}, this._now());
        this._keymap.connectObject('state-changed', () => this._onKeymapChanged(), this);

        IBusManager.getIBusManager().connectObject(
            'set-cursor-location', (_m, rect) => this._dispatch({type: 'caret', rect: this._toStage(rect)}),
            'focus-in', () => this._dispatch({type: 'focus-in'}),
            'focus-out', () => this._dispatch({type: 'focus-out'}),
            this);
    }

    disable() {
        IBusManager.getIBusManager().disconnectObject(this);
        this._keymap.disconnectObject(this);
        this._pill.remove_all_transitions();
        this._pill.destroy();
        this._pill = null;
        this._keymap = null;
        this._state = null;
    }

    _toStage({x, y, width, height}) {
        const focusWindow = global.display.focus_window;
        let rect = new Mtk.Rectangle({x, y, width, height});
        if (!global.stage.key_focus && focusWindow)
            rect = focusWindow.protocol_to_stage_rect(rect);
        return {x: rect.x, y: rect.y, width: rect.width, height: rect.height};
    }

    _now() {
        return GLib.get_monotonic_time() / 1000;
    }

    _onKeymapChanged() {
        const caps = this._keymap.get_caps_lock_state();
        if (caps === this._caps)
            return;
        this._caps = caps;
        this._dispatch({type: 'caps', on: caps});
    }

    _dispatch(event) {
        const wasVisible = this._state.visible;
        this._state = reduce(this._state, event, this._now());
        const {visible, rect} = this._state;

        if (visible) {
            this._moveTo(rect);
            if (!wasVisible)
                this._fadeIn();
        } else if (wasVisible) {
            const instant = event.type === 'caps' && !event.on;
            this._fadeOut(instant);
        }
    }

    _moveTo(rect) {
        const monitor = global.display.get_monitor_index_for_rect(
            new Mtk.Rectangle({x: rect.x, y: rect.y, width: rect.width, height: rect.height}));
        const area = Main.layoutManager.getWorkAreaForMonitor(monitor);
        const {x, y} = place(rect, {width: this._pill.width, height: this._pill.height}, area);
        this._pill.set_position(x, y);
    }

    _fadeIn() {
        this._pill.remove_all_transitions();
        this._pill.show();
        this._pill.ease({
            opacity: 255,
            duration: FADE_IN_MS,
            mode: Clutter.AnimationMode.EASE_OUT_QUAD,
        });
    }

    _fadeOut(instant) {
        this._pill.remove_all_transitions();
        if (instant) {
            this._pill.opacity = 0;
            this._pill.hide();
            return;
        }
        this._pill.ease({
            opacity: 0,
            duration: FADE_OUT_MS,
            mode: Clutter.AnimationMode.EASE_OUT_QUAD,
            onComplete: () => this._pill?.hide(),
        });
    }
}
