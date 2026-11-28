// Giblet's Great Escape — tiny WebAudio synth for bleeps and jingles.
// No audio files: every sound is an oscillator envelope. M toggles mute.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted || !ensureAudio()) return;
  try {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch { /* audio is garnish; never break the game */ }
}

export const sfx = {
  jump() { tone(280, 0.16, 'square', 0.10, 0, 520); },
  doubleJump() { tone(420, 0.14, 'square', 0.09, 0, 760); },
  corn() { tone(880, 0.09, 'sine', 0.12); tone(1320, 0.12, 'sine', 0.10, 0.06); },
  golden() { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.1, 'triangle', 0.12, 0.08); tone(1320, 0.18, 'triangle', 0.12, 0.16); },
  chili() { tone(200, 0.25, 'sawtooth', 0.10, 0, 900); },
  feather() { tone(520, 0.2, 'sine', 0.10, 0, 780); },
  hit() { tone(160, 0.22, 'sawtooth', 0.16, 0, 70); tone(90, 0.25, 'square', 0.12, 0.02, 50); },
  bark() { tone(220, 0.09, 'square', 0.14, 0, 140); tone(220, 0.09, 'square', 0.14, 0.14, 140); },
  caught() {
    tone(392, 0.22, 'triangle', 0.14); tone(311, 0.22, 'triangle', 0.14, 0.2);
    tone(233, 0.4, 'triangle', 0.14, 0.4); tone(175, 0.6, 'triangle', 0.12, 0.62);
  },
  escaped() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.13, i * 0.13));
  },
  click() { tone(700, 0.05, 'square', 0.07); },
  stage() { tone(440, 0.12, 'triangle', 0.10); tone(587, 0.16, 'triangle', 0.10, 0.1); },
};
