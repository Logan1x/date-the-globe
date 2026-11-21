/**
 * Pan / zoom controller for the historical-map puzzle.
 *
 * The layer is laid out at exactly the viewport's size (CSS handles that part).
 * We keep zoom (scale) and a top-left translation in CSS pixels, apply them as
 * `translate(tx, ty) scale(s)` with a top-left transform origin, and clamp the
 * translation so the scaled layer always covers the viewport (no gaps).
 *
 * @param {HTMLElement} viewport  The clipping element (touch-action:none, overflow:hidden, focusable).
 * @param {HTMLElement} layer     The transformed layer (same size as viewport, pointer-events:none).
 * @returns {{reset:()=>void, focus:(x:number,y:number)=>void, zoomIn:()=>void, zoomOut:()=>void, destroy:()=>void}}
 */

const MIN_SCALE = 1;
const MAX_SCALE = 8;
const ZOOM_STEP = 1.8;
const FOCUS_SCALE = 4;

export function createMapView(viewport, layer) {
  if (!viewport || !layer) {
    throw new TypeError('createMapView(viewport, layer): both elements are required');
  }

  let w = 0;
  let h = 0;
  let scale = MIN_SCALE;
  let tx = 0;
  let ty = 0;

  // Active pointers, keyed by pointerId, in viewport-local CSS pixels.
  const pointers = new Map();
  let mode = null; // 'drag' | 'pinch' | null
  let dragLast = null;
  let pinchBase = null;

  function measure() {
    const rect = viewport.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
  }

  function clamp() {
    // With scale >= 1 the layer is at least viewport-sized. Keep its edges
    // outside the viewport: tx in [w*(1-scale), 0], ty in [h*(1-scale), 0].
    const minX = w * (1 - scale);
    const minY = h * (1 - scale);
    if (tx > 0) tx = 0;
    else if (tx < minX) tx = minX;
    if (ty > 0) ty = 0;
    else if (ty < minY) ty = minY;
  }

  function apply() {
    clamp();
    layer.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }

  function localPoint(e) {
    const rect = viewport.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function midpoint(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  // Re-establish gesture state whenever the set of active pointers changes.
  // This is what makes 1-finger -> 2-finger -> 1-finger transitions seamless.
  function rebase() {
    const pts = [...pointers.values()];
    if (pts.length >= 2) {
      const a = pts[0];
      const b = pts[1];
      pinchBase = {
        dist: Math.max(distance(a, b), 1),
        mid: midpoint(a, b),
        scale,
        tx,
        ty,
      };
      mode = 'pinch';
      dragLast = null;
    } else if (pts.length === 1) {
      dragLast = { ...pts[0] };
      mode = 'drag';
      pinchBase = null;
    } else {
      mode = null;
      dragLast = null;
      pinchBase = null;
    }
  }

  // Scale around a focal point (viewport-local pixels), keeping the layer
  // point under that focus pinned in place.
  function zoomTo(nextScale, fx, fy) {
    const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
    const lx = (fx - tx) / scale;
    const ly = (fy - ty) / scale;
    scale = s;
    tx = fx - lx * scale;
    ty = fy - ly * scale;
    apply();
  }

  function zoomCenter(factor) {
    if (!w || !h) measure();
    zoomTo(scale * factor, w / 2, h / 2);
  }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      viewport.setPointerCapture(e.pointerId);
    } catch (_) {
      /* pointer may already be gone */
    }
    pointers.set(e.pointerId, localPoint(e));
    rebase();
  }

  function onPointerMove(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, localPoint(e));

    if (mode === 'pinch' && pointers.size >= 2 && pinchBase) {
      const pts = [...pointers.values()];
      const a = pts[0];
      const b = pts[1];
      const d = Math.max(distance(a, b), 1);
      const m = midpoint(a, b);
      const base = pinchBase;
      const nextScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, (base.scale * d) / base.dist),
      );
      const lx = (base.mid.x - base.tx) / base.scale;
      const ly = (base.mid.y - base.ty) / base.scale;
      scale = nextScale;
      tx = m.x - lx * scale;
      ty = m.y - ly * scale;
      apply();
    } else if (mode === 'drag' && pointers.size === 1 && dragLast) {
      const p = pointers.values().next().value;
      tx += p.x - dragLast.x;
      ty += p.y - dragLast.y;
      dragLast = { x: p.x, y: p.y };
      apply();
    }
  }

  function onPointerEnd(e) {
    if (viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) {
      try {
        viewport.releasePointerCapture(e.pointerId);
      } catch (_) {
        /* ignore */
      }
    }
    if (pointers.delete(e.pointerId)) rebase();
  }

  function onLostCapture(e) {
    if (pointers.delete(e.pointerId)) rebase();
  }

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!w || !h) measure();
    const step = Math.max(24, Math.min(w || 0, h || 0) * 0.08);
    let handled = true;

    switch (e.key) {
      case 'ArrowLeft':
        tx += step;
        break;
      case 'ArrowRight':
        tx -= step;
        break;
      case 'ArrowUp':
        ty += step;
        break;
      case 'ArrowDown':
        ty -= step;
        break;
      case '+':
      case '=':
      case 'Add':
        zoomCenter(ZOOM_STEP);
        break;
      case '-':
      case '_':
      case 'Subtract':
        zoomCenter(1 / ZOOM_STEP);
        break;
      default:
        handled = false;
    }

    if (handled) {
      e.preventDefault();
      apply();
    }
  }

  function onResize() {
    const prevW = w;
    const prevH = h;
    measure();
    if (!w || !h || !prevW || !prevH) {
      apply();
      return;
    }
    // Preserve the layer fraction that was at the viewport centre.
    const fx = (prevW / 2 - tx) / (scale * prevW);
    const fy = (prevH / 2 - ty) / (scale * prevH);
    tx = w / 2 - fx * scale * w;
    ty = h / 2 - fy * scale * h;
    apply();
  }

  viewport.addEventListener('pointerdown', onPointerDown);
  viewport.addEventListener('pointermove', onPointerMove);
  viewport.addEventListener('pointerup', onPointerEnd);
  viewport.addEventListener('pointercancel', onPointerEnd);
  viewport.addEventListener('lostpointercapture', onLostCapture);
  viewport.addEventListener('keydown', onKeyDown);

  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize);
  if (observer) observer.observe(viewport);
  else window.addEventListener('resize', onResize);

  function pct(v) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 50;
  }

  function reset() {
    scale = MIN_SCALE;
    tx = 0;
    ty = 0;
    apply();
  }

  function focus(x, y) {
    measure();
    if (!w || !h) return;
    const px = pct(x);
    const py = pct(y);
    scale = Math.min(MAX_SCALE, Math.max(scale, FOCUS_SCALE));
    tx = w / 2 - (px / 100) * w * scale;
    ty = h / 2 - (py / 100) * h * scale;
    apply();
  }

  measure();
  apply();

  function destroy() {
    if (observer) observer.disconnect();
    else window.removeEventListener('resize', onResize);
    viewport.removeEventListener('pointerdown', onPointerDown);
    viewport.removeEventListener('pointermove', onPointerMove);
    viewport.removeEventListener('pointerup', onPointerEnd);
    viewport.removeEventListener('pointercancel', onPointerEnd);
    viewport.removeEventListener('lostpointercapture', onLostCapture);
    viewport.removeEventListener('keydown', onKeyDown);
    for (const id of pointers.keys()) {
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
    }
    pointers.clear();
  }

  return { reset, focus, zoomIn: () => zoomCenter(ZOOM_STEP), zoomOut: () => zoomCenter(1 / ZOOM_STEP), destroy };
}
