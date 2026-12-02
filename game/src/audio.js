// VOID HARVEST — all sound is synthesized with the Web Audio API. No audio files,
// no network: every blip is an oscillator shaped by a gain envelope.
export function createAudio() {
  let ctx = null;
  let muted = false;

  // The context can only start after a user gesture, so it is created lazily
  // on the first sound and unlocked again on every later gesture.
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const now = ac.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    // A bright two-note chime, pitched up with the combo.
    collect(combo) {
      const base = 520 + combo * 60;
      tone(base, 0.12, 'sine', 0.22);
      tone(base * 1.5, 0.16, 'sine', 0.16);
    },
    comet() { tone(880, 0.2, 'triangle', 0.22, 1320); },
    // A low crunch when a shard hits the ship.
    hit() { tone(160, 0.28, 'sawtooth', 0.25, 60); },
    // A soft thud when a spore is dropped on the floor.
    drop() { tone(220, 0.12, 'sine', 0.12, 140); },
    heart() { tone(660, 0.14, 'sine', 0.2); tone(990, 0.2, 'sine', 0.18); },
    // The pulse shockwave: a quick filtered sweep.
    pulse() { tone(300, 0.35, 'sawtooth', 0.16, 900); },
    // A rising arpeggio when a wave is cleared.
    waveUp() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.2), i * 90)); },
    // A slow descending line for game over.
    gameOver() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.2), i * 160)); },
  };
}
