// The screenshot scenes behind ?shot=start|play|dim|breath. Each one stages
// the real world at a different point of the night — the bright opening, one
// star home, two stars home in a darker sky, and the closing breathing cue —
// so the screenshots are honest frames of the game itself, and the same seed
// always gives the same frame.

import { PHASE_BREATH } from './world.js';
import { SCREEN_BREATH, SCREEN_DONE, SCREEN_PLAY } from './render.js';

/**
 * Put `world` into the named scene and return the screen to draw over it.
 * Any other name stages the start.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'play') {
    state.rings[0].angle = 0;
    state.rings[0].target = 0;
    state.rings[0].locked = true;
    state.rings[1].angle = 122;
    state.rings[1].target = 122;
    state.rings[2].angle = 205;
    state.rings[2].target = 205;
    state.selected = 1;
    state.settledCount = 1;
    state.time = 34;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'dim') {
    state.rings[0].angle = 0;
    state.rings[0].target = 0;
    state.rings[0].locked = true;
    state.rings[1].angle = 0;
    state.rings[1].target = 0;
    state.rings[1].locked = true;
    state.rings[2].angle = 34;
    state.rings[2].target = 34;
    state.selected = 2;
    state.settledCount = 2;
    state.time = 71;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breath') {
    for (const ring of state.rings) {
      ring.angle = 0;
      ring.target = 0;
      ring.locked = true;
    }
    state.settledCount = 3;
    state.phase = PHASE_BREATH;
    // Mid-inhale of the second slow breath: the circle is large, the words
    // say "Breathe in…", and the moon's eyes are closed.
    state.breathTime = 12.5;
    state.time = 118;
    return { screen: SCREEN_BREATH };
  }
  if (name === 'done') {
    for (const ring of state.rings) {
      ring.angle = 0;
      ring.target = 0;
      ring.locked = true;
    }
    state.settledCount = 3;
    state.phase = 'done';
    state.time = 152;
    return { screen: SCREEN_DONE };
  }
  state.time = 6;
  return { screen: SCREEN_PLAY };
}
