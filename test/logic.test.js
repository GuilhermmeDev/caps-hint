import {GRACE_MS, initialState, reduce, place} from '../logic.js';

function assert(cond, msg) {
    if (!cond)
        throw new Error(`FAIL: ${msg}`);
}

function deepEq(actual, expected) {
    const a = JSON.stringify(actual);
    const e = JSON.stringify(expected);
    assert(a === e, `expected ${e}, got ${a}`);
}

const R = {x: 500, y: 300, width: 2, height: 18};

let s = initialState();
s = reduce(s, {type: 'focus-in'}, 0);
s = reduce(s, {type: 'caps', on: true}, 10);
assert(!s.visible, 'no caret yet → hidden');
s = reduce(s, {type: 'caret', rect: R}, 20);
assert(s.visible, 'first caret after focus with caps → visible');
s = reduce(s, {type: 'caret', rect: {...R, x: 501}}, 20 + GRACE_MS - 1);
assert(s.visible, 'grace window');
s = reduce(s, {type: 'caret', rect: {...R, x: 509}}, 20 + GRACE_MS + 1);
assert(!s.visible, 'typing hides');
s = reduce(s, {type: 'caret', rect: {...R, x: 518}}, 2000);
assert(!s.visible, 'stays hidden while typing');
s = reduce(s, {type: 'caps', on: false}, 2100);
s = reduce(s, {type: 'caps', on: true}, 2200);
assert(s.visible, 'caps re-enabled with known rect → visible');
s = reduce(s, {type: 'caps', on: false}, 2300);
assert(!s.visible, 'caps off hides');
s = reduce(s, {type: 'focus-out'}, 2400);
s = reduce(s, {type: 'caps', on: true}, 2500);
assert(!s.visible && s.rect === null, 'focus out clears caret');
s = reduce(s, {type: 'focus-in'}, 2600);
s = reduce(s, {type: 'caret', rect: R}, 2610);
assert(s.visible, 'new field with caps on → visible');

s = reduce(s, {type: 'caret', rect: {...R}}, 2610 + GRACE_MS + 100);
assert(s.visible, 'repeated identical caret rect is not typing');
s = reduce(s, {type: 'caret', rect: {...R, x: 510}}, 2610 + GRACE_MS + 200);
assert(!s.visible, 'caret moved after grace → typing hides');

s = reduce(s, {type: 'focus-in'}, 4000);
s = reduce(s, {type: 'caret', rect: {x: 0, y: 0, width: 0, height: 0}}, 4010);
assert(!s.visible && s.rect === null, 'zero rect is ignored, not shown at top-left');
s = reduce(s, {type: 'caret', rect: R}, 4020);
assert(s.visible, 'real caret after zero rect → visible');
s = reduce(s, {type: 'caret', rect: {x: 0, y: 0, width: 0, height: 0}}, 4030);
assert(s.visible && s.rect.x === R.x, 'zero rect during grace does not move the pill');

const pill = {width: 30, height: 22};
const area = {x: 0, y: 0, width: 1920, height: 1080};
deepEq(place({x: 500, y: 300, width: 2, height: 18}, pill, area), {x: 486, y: 324});
deepEq(place({x: 1915, y: 1050, width: 2, height: 18}, pill, area), {x: 1890, y: 1022});
deepEq(place({x: 2, y: 10, width: 2, height: 18}, pill, area), {x: 0, y: 34});

print('ok');
