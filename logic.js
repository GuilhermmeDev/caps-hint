export const GRACE_MS = 400;

const GAP = 6;

export function initialState() {
    return {caps: false, focused: false, rect: null, visible: false, shownAt: 0};
}

function isEmpty(r) {
    return r.x === 0 && r.y === 0 && r.width === 0 && r.height === 0;
}

function sameRect(a, b) {
    return a !== null && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}

function shown(state, now) {
    return {...state, visible: true, shownAt: now};
}

export function reduce(state, event, now) {
    switch (event.type) {
    case 'caps': {
        const next = {...state, caps: event.on, visible: false};
        return event.on && next.focused && next.rect ? shown(next, now) : next;
    }
    case 'focus-in':
        return {...state, focused: true, rect: null, visible: false};
    case 'focus-out':
        return {...state, focused: false, rect: null, visible: false};
    case 'caret': {
        if (isEmpty(event.rect) || sameRect(state.rect, event.rect))
            return state;
        const firstCaret = state.rect === null;
        const next = {...state, rect: event.rect};
        if (state.visible)
            return now - state.shownAt > GRACE_MS ? {...next, visible: false} : next;
        return firstCaret && next.focused && next.caps ? shown(next, now) : next;
    }
    default:
        return state;
    }
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

export function place(rect, pill, area) {
    const x = rect.x + rect.width / 2 - pill.width / 2;
    const below = rect.y + rect.height + GAP;
    const fitsBelow = below + pill.height <= area.y + area.height;
    const y = fitsBelow ? below : rect.y - GAP - pill.height;
    return {
        x: Math.round(clamp(x, area.x, area.x + area.width - pill.width)),
        y: Math.round(clamp(y, area.y, area.y + area.height - pill.height)),
    };
}
