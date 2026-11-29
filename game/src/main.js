// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The night moves through four phases: play,
// settling, the breathing cue, and done — and R starts a new night.
//
// ?seed=N fixes the night sky. ?shot=start|play|dim|breath|done (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { DIM, STEP, TURN } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BREATH_IN, EVENT_BREATH_START, EVENT_DONE, EVENT_RING_SETTLED, PHASE_BREATH, PHASE_DONE, PHASE_PLAY } from './world.js';
import { ACTION_MUTE, ACTION_RESTART, createInput } from './input.js';
import { createLullabyAudio } from './audio.js';
import { createRenderer, SCREEN_BREATH, SCREEN_DONE, SCREEN_PLAY } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createLullabyAudio();

/** Screen readers (and anyone watching the page's text) hear the night change. */
function announce(message) {
  status.textContent = message;
}

function screenForPhase(phase) {
  if (phase === PHASE_BREATH) return SCREEN_BREATH;
  if (phase === PHASE_DONE) return SCREEN_DONE;
  return SCREEN_PLAY;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, {
      brightness: world.brightness(),
      volume: world.volume(),
      muted: audio.muted,
      screen: scene.screen,
      breath: world.breathNow(),
    });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let accumulator = 0;
  let last = performance.now();
  // The brightness the player sees eases toward the world's target instead
  // of jumping: the night dims gradually, never in one frame.
  let shownBrightness = 1;

  function handleEvents(events) {
    if (events & EVENT_RING_SETTLED) {
      audio.chime();
      audio.setQuiet(world.settled(), DIM.volume);
      const left = 3 - world.settled();
      announce(left === 0 ? 'All three stars are home. The moon is settling.' : `${world.settled()} star${world.settled() === 1 ? '' : 's'} home. ${left} to go.`);
    }
    if (events & EVENT_BREATH_START) {
      announce('Breathe with the moon. Slow breaths, in and out.');
    }
    if (events & EVENT_BREATH_IN) {
      audio.breathSwell();
    }
    if (events & EVENT_DONE) {
      announce('Good night. The moon is asleep.');
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMuted();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART) {
      world.reset();
      audio.setQuiet(0, DIM.volume);
      announce('A new night. Turn the rings so the three stars meet at the top.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    accumulator += dt;
    last = now;
    shownBrightness += (world.brightness() - shownBrightness) * (1 - Math.exp(-dt * 0.9));
    handleActions();
    const direction = input.direction();
    if (direction !== 0 && world.state.phase === PHASE_PLAY) {
      audio.start();
      world.turnSelected(direction * TURN.keysSpeed * STEP);
    }
    while (accumulator >= STEP) {
      const events = world.step(STEP);
      handleEvents(events);
      accumulator -= STEP;
    }
    renderer.draw(world.state, {
      brightness: shownBrightness,
      volume: world.volume(),
      muted: audio.muted,
      screen: screenForPhase(world.state.phase),
      breath: world.breathNow(),
    });
  }

  // The first touch starts the sound; the moon never hums uninvited.
  canvas.addEventListener('pointerdown', () => audio.start(), { once: true });
  window.addEventListener('keydown', () => audio.start(), { once: true });
  // Leaving the tab pauses nothing — there is nothing timed to lose — but the
  // sound rests while the player is away.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.setQuiet(world.settled(), DIM.volume);
  });

  // A peek at the night for tests and screenshots.
  window.__lullock = {
    world,
    get phase() {
      return world.state.phase;
    },
    get settled() {
      return world.settled();
    },
    get brightness() {
      return world.brightness();
    },
  };

  announce('Lullock. Turn the rings so the three stars meet at the top.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
