// Lullock tuning: every number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, centreX: 640, centreY: 340 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/**
 * The three dream-rings around the moon. Each ring turns slowly, carries one
 * glowing star, and is settled when its star meets the guiding star at the
 * top. Angles are degrees, 0 meaning "pointing straight up".
 */
export const RINGS = [
  { radius: 132, startAngle: 138, colour: '#f6c453', name: 'amber ring' },
  { radius: 196, startAngle: 222, colour: '#a8c8e8', name: 'blue ring' },
  { radius: 260, startAngle: 74, colour: '#c9a8e0', name: 'violet ring' },
];

/** How fast a ring may turn, in degrees a second: gentle on purpose. */
export const TURN = {
  /** Fastest the ring itself ever turns while easing toward where it was dragged. */
  maxSpeed: 48,
  /** Keyboard turning speed. */
  keysSpeed: 34,
  /** Within this many degrees of the top, a ring settles and locks. */
  settleWindow: 10,
  /** Within this many degrees of the top, a ring's target is gently drawn to the top, so it clicks home instead of stopping just short. */
  magnetWindow: 16,
  /** How close a click must be to a ring's band to select that ring. */
  selectBand: 30,
};

/** Dimming and quieting: brightness and volume at each settled ring. */
export const DIM = {
  /** Brightness factor with 0, 1, 2, 3 rings settled. */
  brightness: [1.0, 0.84, 0.68, 0.52],
  /** Pad volume (0..1) with 0, 1, 2, 3 rings settled. */
  volume: [0.5, 0.36, 0.22, 0.12],
};

/** The closing breathing cue: slow breaths, three of them. */
export const BREATH = {
  inSeconds: 4,
  outSeconds: 6,
  breaths: 3,
  /** Pause after the third ring settles before the breathing cue begins. */
  settlePause: 1.4,
};

export const PALETTE = {
  skyTop: '#2e3a5e',
  skyTopDim: '#141a30',
  skyBottom: '#6b7ba6',
  skyBottomDim: '#232c4a',
  moon: '#f7e8b8',
  moonShadow: '#e3cd8d',
  ringBand: 'rgba(235, 238, 250, 0.20)',
  ringSelected: 'rgba(235, 238, 250, 0.55)',
  ringLocked: 'rgba(235, 238, 250, 0.42)',
  guideStar: '#ffe9a8',
  text: '#f2f0e6',
  muted: '#c9cddb',
  panel: 'rgba(16, 20, 38, 0.55)',
  breathCircle: 'rgba(247, 232, 184, 0.30)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** How many stars drift in the night sky. */
export const STAR_COUNT = 110;
