// The quiet sound of Lullock: everything is synthesised with WebAudio, no
// sound files. A soft low pad hums underneath, and each settled ring answers
// with one gentle chime. The pad gets quieter as rings settle, never louder,
// and nothing ever plays before the player first touches the game.

/**
 * Create the sound. Returns an object with:
 *  start()        — build the audio graph on the first gesture;
 *  setQuiet(n)    — n settled rings (0..3): fade the pad down;
 *  chime()        — one soft bell for a settled ring;
 *  breathSwell()  — a slow low swell for a breath in;
 *  toggleMuted()  — mute / unmute, returns the new muted state;
 *  muted          — whether sound is off.
 */
export function createLullabyAudio() {
  let context = null;
  let padGain = null;
  let master = null;
  let muted = false;
  let started = false;

  function buildPad() {
    // Two low sines a fifth apart, beating very slowly: a hum, not a tune.
    const notes = [164.81, 246.94];
    for (const frequency of notes) {
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      gain.gain.value = 0.5;
      const lfo = context.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.07;
      const lfoGain = context.createGain();
      lfoGain.gain.value = 0.18;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      oscillator.connect(gain);
      gain.connect(padGain);
      oscillator.start();
      lfo.start();
    }
  }

  return {
    get muted() {
      return muted;
    },

    start() {
      if (started) {
        if (context && context.state === 'suspended') context.resume();
        return;
      }
      started = true;
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = muted ? 0 : 1;
        master.connect(context.destination);
        padGain = context.createGain();
        padGain.gain.value = 0.05;
        padGain.connect(master);
        buildPad();
      } catch {
        context = null;
      }
    },

    setQuiet(settled, volumes) {
      if (!context || !padGain) return;
      const target = 0.05 * (volumes[settled] ?? 0.5);
      padGain.gain.linearRampToValueAtTime(target, context.currentTime + 2.5);
    },

    chime() {
      if (!context || !master || muted) return;
      const now = context.currentTime;
      for (const [frequency, delay] of [[523.25, 0], [783.99, 0.18]]) {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.09, now + delay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.2);
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(now + delay);
        oscillator.stop(now + delay + 2.4);
      }
    },

    breathSwell() {
      if (!context || !master || muted) return;
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = 220;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 3.5);
      gain.gain.linearRampToValueAtTime(0.0001, now + 9.5);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(now);
      oscillator.stop(now + 10);
    },

    toggleMuted() {
      muted = !muted;
      if (master && context) {
        master.gain.linearRampToValueAtTime(muted ? 0 : 1, context.currentTime + 0.4);
      }
      return muted;
    },
  };
}
