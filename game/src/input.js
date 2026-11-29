// Input for Lullock: drag a ring around the moon, or turn the selected ring
// with the arrow keys. Clicking a ring's band selects it; keys 1, 2 and 3 do
// the same. M mutes, R starts a new night. Nothing here is timed or scored.

import { FIELD, TURN } from './config.js';
import { PHASE_DONE } from './world.js';

export const ACTION_MUTE = 1;
export const ACTION_RESTART = 2;

/** Convert a pointer event to logical playfield coordinates. */
function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
  const offsetX = (rect.width - FIELD.width * scale) / 2;
  const offsetY = (rect.height - FIELD.height * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

function pointerAngle(point) {
  return (Math.atan2(point.y - FIELD.centreY, point.x - FIELD.centreX) * 180) / Math.PI;
}

/**
 * Attach input to `canvas` and drive `world`. Returns:
 *  takeActions() — mute / restart flags raised by keys since the last call;
 *  direction()   — -1, 0 or 1 while an arrow key is held;
 *  dragging      — whether a ring is being dragged right now.
 */
export function createInput(canvas, world) {
  let actions = 0;
  let heldDirection = 0;
  let dragging = false;
  let lastPointerAngle = 0;
  let downPoint = null;

  function pickRing(point) {
    const dx = point.x - FIELD.centreX;
    const dy = point.y - FIELD.centreY;
    const distance = Math.hypot(dx, dy);
    let best = -1;
    let bestGap = Infinity;
    world.state.rings.forEach((ring, index) => {
      const gap = Math.abs(distance - ring.radius);
      if (gap < bestGap) {
        bestGap = gap;
        best = index;
      }
    });
    return bestGap <= TURN.selectBand ? best : -1;
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    // On the done screen a tap/click anywhere starts a new night, exactly
    // like R — the screen promises "tap anywhere to play again".
    if (world.state.phase === PHASE_DONE) {
      actions |= ACTION_RESTART;
      return;
    }
    const point = toLogical(canvas, event);
    downPoint = point;
    const picked = pickRing(point);
    if (picked >= 0) {
      world.select(picked);
      dragging = true;
      lastPointerAngle = pointerAngle(point);
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || !downPoint) return;
    const point = toLogical(canvas, event);
    const angle = pointerAngle(point);
    let delta = angle - lastPointerAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastPointerAngle = angle;
    world.turnSelected(delta);
  });

  function endDrag() {
    dragging = false;
    downPoint = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') heldDirection = -1;
    else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') heldDirection = 1;
    else if (event.key === '1' || event.key === '2' || event.key === '3') world.select(Number(event.key) - 1);
    else if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
    else if (event.key === 'r' || event.key === 'R') actions |= ACTION_RESTART;
  });
  window.addEventListener('keyup', (event) => {
    if ((event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') && heldDirection === -1) heldDirection = 0;
    if ((event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') && heldDirection === 1) heldDirection = 0;
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    direction() {
      return heldDirection;
    },
    get dragging() {
      return dragging;
    },
  };
}
