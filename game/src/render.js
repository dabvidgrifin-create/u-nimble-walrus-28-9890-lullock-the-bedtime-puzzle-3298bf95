// The renderer: one canvas, painted every frame from the world. A soft night
// sky, a sleepy moon, three rings with their stars, and the closing breathing
// cue. Nothing flashes or jumps: light only ever fades down, slowly.

import { BREATH, FIELD, FONT, PALETTE } from './config.js';
import { lerp } from './random.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_DONE = 'done';

/** Mix two #rrggbb colours by t (0 = first, 1 = second). */
function mix(hexA, hexB, t) {
  const part = (hex, index) => Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
  const r = Math.round(lerp(part(hexA, 0), part(hexB, 0), t));
  const g = Math.round(lerp(part(hexA, 1), part(hexB, 1), t));
  const b = Math.round(lerp(part(hexA, 2), part(hexB, 2), t));
  return `rgb(${r}, ${g}, ${b})`;
}

function starPoint(cx, cy, radius, angleDegrees) {
  const radians = (angleDegrees * Math.PI) / 180;
  return { x: cx + radius * Math.sin(radians), y: cy - radius * Math.cos(radians) };
}

/** A small four-point sparkle. */
function drawSparkle(ctx, x, y, size, colour, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
    canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function drawSky(state, brightness) {
    const dim = 1 - brightness;
    const top = mix(PALETTE.skyTop, PALETTE.skyTopDim, dim);
    const bottom = mix(PALETTE.skyBottom, PALETTE.skyBottomDim, dim);
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Stars come out as the sky darkens.
    const night = 0.35 + 0.65 * dim;
    for (const star of state.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(state.time * star.speed + star.phase);
      ctx.globalAlpha = night * twinkle;
      ctx.fillStyle = '#f4f1e2';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Slow dream motes drifting across the sky.
    for (const mote of state.motes) {
      const x = mote.x + Math.sin(state.time * 0.12 + mote.phase) * 14;
      const y = mote.y + Math.sin(state.time * 0.09 + mote.phase * 2) * 10 + Math.sin(state.time * 0.05) * 4;
      drawSparkle(ctx, x, y, mote.radius * 2.4, '#ffe9a8', 0.25 + 0.2 * dim);
    }
  }

  function drawMoon(state, brightness, sleepiness) {
    const cx = FIELD.centreX;
    const cy = FIELD.centreY;
    // Soft halo.
    const halo = ctx.createRadialGradient(cx, cy, 30, cx, cy, 150);
    halo.addColorStop(0, 'rgba(247, 232, 184, 0.35)');
    halo.addColorStop(1, 'rgba(247, 232, 184, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.fill();

    // Moon body, a little darker as the night dims.
    ctx.globalAlpha = 0.55 + 0.45 * brightness;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(227, 205, 141, 0.5)';
    for (const [ox, oy, r] of [[-22, -14, 9], [18, 8, 12], [-8, 26, 7], [26, -22, 6]]) {
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Sleepy eyes: open at the start, half-lidded as rings settle, closed
    // for the breathing cue.
    ctx.strokeStyle = '#4a3f28';
    ctx.fillStyle = '#4a3f28';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    const eyeY = cy - 8;
    for (const eyeX of [cx - 20, cx + 20]) {
      if (sleepiness >= 0.99) {
        ctx.beginPath();
        ctx.arc(eyeX, eyeY + 2, 8, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else if (sleepiness >= 0.3) {
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(eyeX - 8, eyeY - 5);
        ctx.lineTo(eyeX + 8, eyeY - 5);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // A small soft smile, and faint cheeks.
    ctx.beginPath();
    ctx.arc(cx, cy + 16, 12, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232, 150, 140, 0.35)';
    for (const cheekX of [cx - 34, cx + 34]) {
      ctx.beginPath();
      ctx.arc(cheekX, cy + 12, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRings(state, brightness) {
    const cx = FIELD.centreX;
    const cy = FIELD.centreY;
    state.rings.forEach((ring, index) => {
      const selected = index === state.selected && !ring.locked && state.phase === 'play';
      // The band.
      ctx.strokeStyle = selected ? PALETTE.ringSelected : ring.locked ? PALETTE.ringLocked : PALETTE.ringBand;
      ctx.lineWidth = selected ? 10 : 7;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
      // Tick marks around the band, so turning is visible.
      ctx.strokeStyle = 'rgba(235, 238, 250, 0.28)';
      ctx.lineWidth = 2;
      for (let tick = 0; tick < 12; tick += 1) {
        const point = starPoint(cx, cy, ring.radius, tick * 30);
        const inner = starPoint(cx, cy, ring.radius - (selected ? 12 : 9), tick * 30);
        ctx.beginPath();
        ctx.moveTo(inner.x, inner.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
      }
      // The guiding star at the top: where this ring's star belongs.
      drawSparkle(ctx, cx, cy - ring.radius, 7, PALETTE.guideStar, ring.locked ? 0.95 : 0.55);
      // The ring's own star.
      const star = starPoint(cx, cy, ring.radius, ring.angle);
      const glow = ring.locked ? 1 : selected ? 0.95 : 0.8;
      drawSparkle(ctx, star.x, star.y, ring.locked ? 15 : 13, ring.colour, glow);
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = ring.colour;
      ctx.beginPath();
      ctx.arc(star.x, star.y, ring.locked ? 22 : 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // A settled ring gets a soft "tucked in" halo at the top.
      if (ring.locked) {
        ctx.strokeStyle = ring.colour;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy - ring.radius, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });
  }

  function drawHud(state, brightness, volume, muted) {
    // Title, always in the same place.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 40px ${FONT}`;
    ctx.fillText('Lullock', 36, 58);
    ctx.font = `400 19px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('the bedtime puzzle', 36, 86);

    // The hint, centred at the top: what to do now.
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 24px ${FONT}`;
    let hint = 'Turn the rings so the three stars meet at the top';
    if (state.phase === 'settling') hint = 'All three stars are home — the moon is settling…';
    else if (state.phase === 'breath') hint = 'Breathe with the moon';
    else if (state.phase === 'done') hint = 'Good night';
    else if (state.settledCount === 1) hint = 'One star home — the night is dimming';
    else if (state.settledCount === 2) hint = 'Two stars home — nearly dark now';
    ctx.fillText(hint, FIELD.width / 2, 56);

    // Selected ring, bottom left.
    if (state.phase === 'play') {
      const ring = state.rings[state.selected];
      ctx.textAlign = 'left';
      ctx.fillStyle = ring.colour;
      ctx.font = `600 22px ${FONT}`;
      const label = ring.locked ? 'settled' : `turning — drag it, or use ← →`;
      ctx.fillText(`Ring ${state.selected + 1} · ${ring.name} · ${label}`, 36, FIELD.height - 78);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `400 18px ${FONT}`;
      ctx.fillText('Click a ring to choose it · keys 1 2 3 · M sound · R again', 36, FIELD.height - 50);
    }

    // Settled stars, bottom centre — hidden on the done screen, where the
    // restart hint sits at the same height and the stars would lie on it.
    if (state.phase !== 'done') {
      for (let index = 0; index < 3; index += 1) {
        const x = FIELD.width / 2 - 34 + index * 34;
        const y = FIELD.height - 62;
        if (index < state.settledCount) drawSparkle(ctx, x, y, 11, '#ffe9a8', 0.95);
        else {
          ctx.strokeStyle = 'rgba(235, 238, 250, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 9, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // Light and sound bars, bottom right: they only ever go down.
    ctx.textAlign = 'left';
    ctx.font = `400 17px ${FONT}`;
    const barX = FIELD.width - 268;
    for (const [row, label, value] of [
      [0, 'Light', brightness],
      [1, muted ? 'Sound · off' : 'Sound', muted ? 0 : volume],
    ]) {
      const y = FIELD.height - 82 + row * 30;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(label, barX, y);
      ctx.fillStyle = 'rgba(235, 238, 250, 0.22)';
      ctx.fillRect(barX + 82, y - 13, 140, 10);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(barX + 82, y - 13, 140 * value, 10);
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 17px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('No hurry — nothing here is timed', FIELD.width - 36, FIELD.height - 22);
    ctx.textAlign = 'left';
  }

  function drawBreathing(state, breath) {
    const cx = FIELD.centreX;
    const cy = FIELD.centreY + 10;
    const radius = breath.breathingIn
      ? lerp(72, 188, breath.progress)
      : lerp(188, 72, breath.progress);
    // The breathing circle, growing and shrinking with the breath.
    ctx.fillStyle = PALETTE.breathCircle;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(247, 232, 184, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 46px ${FONT}`;
    ctx.fillText(breath.breathingIn ? 'Breathe in…' : '…and out', cx, cy - radius - 26);
    ctx.font = `400 22px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Slow breath ${Math.min(breath.index + 1, BREATH.breaths)} of ${BREATH.breaths}`, cx, cy + radius + 44);

    // A small "z" drifting up from the moon while it sleeps.
    const drift = (state.time % 6) / 6;
    ctx.globalAlpha = 0.7 * (1 - drift);
    ctx.font = `600 30px ${FONT}`;
    ctx.fillStyle = '#c9cddb';
    ctx.fillText('z', cx + 88, cy - 60 - drift * 70);
    ctx.globalAlpha = 1;
  }

  function drawDone(state) {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 52px ${FONT}`;
    ctx.fillText('Good night.', FIELD.width / 2, 130);
    ctx.font = `400 24px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('The moon is asleep. Three slow breaths, and so are you.', FIELD.width / 2, 172);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 22px ${FONT}`;
    ctx.fillText('Press R or tap anywhere to play again', FIELD.width / 2, FIELD.height - 60);
  }

  return {
    resize,
    draw(state, view) {
      resize();
      const { brightness, volume, muted, screen, breath } = view;
      drawSky(state, brightness);
      const sleepiness =
        screen === SCREEN_PLAY ? state.settledCount / 3 : 1;
      drawMoon(state, brightness, sleepiness);
      if (screen === SCREEN_PLAY) drawRings(state, brightness);
      else if (screen === SCREEN_BREATH) drawBreathing(state, breath);
      else drawDone(state);
      // A soft vignette that deepens as the night dims.
      const vignette = ctx.createRadialGradient(
        FIELD.centreX, FIELD.centreY, FIELD.height * 0.42,
        FIELD.centreX, FIELD.centreY, FIELD.height * 0.95,
      );
      vignette.addColorStop(0, 'rgba(10, 12, 26, 0)');
      vignette.addColorStop(1, `rgba(10, 12, 26, ${0.35 * (1 - brightness)})`);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawHud(state, brightness, volume, muted);
    },
  };
}
