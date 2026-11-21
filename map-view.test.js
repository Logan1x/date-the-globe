import test from 'node:test';
import assert from 'node:assert/strict';
import { createMapView } from './map-view.js';

function setup(t) {
  const original = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class { observe() {} };
  t.after(() => {
    if (original === undefined) delete globalThis.ResizeObserver;
    else globalThis.ResizeObserver = original;
  });
  const listeners = new Map();
  const viewport = {
    getBoundingClientRect: () => ({ width: 320, height: 200, left: 0, top: 0 }),
    addEventListener: (type, callback) => listeners.set(type, callback),
    setPointerCapture() {},
  };
  const layer = { style: {} };
  const view = createMapView(viewport, layer);
  return {
    view,
    transform: () => layer.style.transform,
    pointer: (type, pointerId, clientX, clientY) => listeners.get(type)({ pointerId, clientX, clientY, pointerType: 'touch' }),
    key: event => listeners.get('keydown')(event),
  };
}

test('centers clues and clamps the view to the map edges', t => {
  const { view, transform } = setup(t);
  view.focus(0, 100);
  assert.equal(transform(), 'translate(0px, -600px) scale(4)');
  view.reset();
  assert.equal(transform(), 'translate(0px, 0px) scale(1)');
});

test('pinching then lifting one finger lets the other drag without jumping', t => {
  const { pointer, transform } = setup(t);
  pointer('pointerdown', 1, 100, 100);
  pointer('pointerdown', 2, 200, 100);
  pointer('pointermove', 2, 300, 100);
  const pinched = transform();
  assert.match(pinched, /scale\(2\)$/);
  pointer('pointerup', 2, 300, 100);
  assert.equal(transform(), pinched);
  pointer('pointermove', 1, 90, 100);
  assert.equal(transform(), 'translate(-110px, -100px) scale(2)');
});

test('leaves browser zoom shortcut alone', t => {
  const { key, transform } = setup(t);
  key({ key: '+', ctrlKey: true, preventDefault: assert.fail });
  assert.match(transform(), /scale\(1\)$/);
});
