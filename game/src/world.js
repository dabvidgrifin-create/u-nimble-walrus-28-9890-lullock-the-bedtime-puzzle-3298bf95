// The world of Lullock: three rings around a sleepy moon, the dimming and
// quieting that follow each settled ring, and the closing breathing cue.
// There is no score, no timer and no fail state anywhere in here — only a
// phase, the rings, and how far the night has dimmed.

import { BREATH, DIM, FIELD, RINGS, TURN } from './config.js';
import { angleDistance, clamp, wrapAngle } from './random.js';

export const PHASE_PLAY = 'play';
export const PHASE_SETTLING = 'settling';
export const PHASE_BREATH = 'breath';
export const PHASE_DONE = 'done';

/** Events the step returns, as bits, so main.js can chime and announce. */
export const EVENT_RING_SETTLED = 1;
export const EVENT_BREATH_START = 2;
export const EVENT_BREATH_IN = 4;
export const EVENT_DONE = 8;

/**
 * Create a fresh night. `random` deals the stars and the drifting motes.
 * Rings always start at the angles config.js gives them.
 */
export function createWorld(random) {
  const stars = [];
  for (let index = 0; index < 110; index += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height * 0.92,
      radius: 0.6 + random() * 1.5,
      phase: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.6,
    });
  }
  const motes = [];
  for (let index = 0; index < 9; index += 1) {
    motes.push({
      x: random() * FIELD.width,
      y: 120 + random() * 480,
      radius: 1.5 + random() * 2,
      drift: 4 + random() * 7,
      phase: random() * Math.PI * 2,
    });
  }

  const state = {
    phase: PHASE_PLAY,
    time: 0,
    rings: RINGS.map((ring) => ({
      radius: ring.radius,
      colour: ring.colour,
      name: ring.name,
      angle: ring.startAngle,
      target: ring.startAngle,
      locked: false,
    })),
    selected: 0,
    settledCount: 0,
    settleTimer: 0,
    breathTime: 0,
    stars,
    motes,
  };

  function settled() {
    return state.rings.filter((ring) => ring.locked).length;
  }

  function brightness() {
    return DIM.brightness[state.settledCount] ?? 0.52;
  }

  function volume() {
    return DIM.volume[state.settledCount] ?? 0.12;
  }

  /** The current breath (0-based) and whether it is an inhale. */
  function breathNow() {
    const cycle = BREATH.inSeconds + BREATH.outSeconds;
    const within = state.breathTime % cycle;
    return {
      index: Math.floor(state.breathTime / cycle),
      breathingIn: within < BREATH.inSeconds,
      progress: within < BREATH.inSeconds ? within / BREATH.inSeconds : (within - BREATH.inSeconds) / BREATH.outSeconds,
    };
  }

  return {
    state,

    settled,
    brightness,
    volume,
    breathNow,

    reset() {
      state.phase = PHASE_PLAY;
      state.time = 0;
      state.settledCount = 0;
      state.settleTimer = 0;
      state.breathTime = 0;
      state.selected = 0;
      state.rings.forEach((ring, index) => {
        ring.angle = RINGS[index].startAngle;
        ring.target = RINGS[index].startAngle;
        ring.locked = false;
      });
    },

    /** Choose a ring to turn (0, 1 or 2). Locked rings stay put. */
    select(index) {
      if (index >= 0 && index < state.rings.length && !state.rings[index].locked) {
        state.selected = index;
      }
    },

    /** Nudge the selected ring's target by `delta` degrees (drag or keys). */
    turnSelected(delta) {
      if (state.phase !== PHASE_PLAY) return;
      const ring = state.rings[state.selected];
      if (ring.locked) return;
      ring.target = wrapAngle(ring.target + delta);
    },

    /**
     * Advance the world one fixed step. Returns event bits. Rings ease toward
     * their targets at a capped gentle speed; a ring that drifts within the
     * settle window of the top locks softly into place.
     */
    step(dt) {
      let events = 0;
      state.time += dt;

      if (state.phase === PHASE_PLAY) {
        for (const ring of state.rings) {
          if (ring.locked) continue;
          // A gentle magnet: aim close to the top and the ring is drawn home.
          if (Math.abs(wrapAngle(ring.target)) <= TURN.magnetWindow) ring.target = 0;
          const distance = angleDistance(ring.angle, ring.target);
          const move = clamp(distance, -TURN.maxSpeed * dt, TURN.maxSpeed * dt);
          ring.angle = wrapAngle(ring.angle + move);
          if (Math.abs(wrapAngle(ring.angle)) <= TURN.settleWindow && Math.abs(angleDistance(ring.angle, ring.target)) <= TURN.settleWindow + 4) {
            ring.angle = 0;
            ring.target = 0;
            ring.locked = true;
            state.settledCount = settled();
            events |= EVENT_RING_SETTLED;
          }
        }
        if (state.settledCount === state.rings.length) {
          state.phase = PHASE_SETTLING;
          state.settleTimer = 0;
        }
      } else if (state.phase === PHASE_SETTLING) {
        state.settleTimer += dt;
        if (state.settleTimer >= BREATH.settlePause) {
          state.phase = PHASE_BREATH;
          state.breathTime = 0;
          events |= EVENT_BREATH_START;
        }
      } else if (state.phase === PHASE_BREATH) {
        const before = breathNow();
        state.breathTime += dt;
        const after = breathNow();
        if (after.index !== before.index && after.index < BREATH.breaths) events |= EVENT_BREATH_IN;
        if (state.breathTime >= BREATH.breaths * (BREATH.inSeconds + BREATH.outSeconds)) {
          state.phase = PHASE_DONE;
          events |= EVENT_DONE;
        }
      }
      return events;
    },
  };
}
