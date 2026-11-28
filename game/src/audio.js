// Synthesized sound effects with plain WebAudio: no audio files, no network.
// The context only starts after a first user gesture, as browsers require.
export function makeAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'square', 0.07, 620);
    },
    // v2: a second, higher chirp for the double jump.
    doubleJump() {
      tone(420, 0.14, 'square', 0.06, 940);
    },
    // v2: a quick whoosh for the dash.
    dash() {
      tone(900, 0.18, 'sawtooth', 0.06, 180);
    },
    // v2: a bright arpeggio for golden corn.
    gold() {
      tone(1047, 0.1, 'sine', 0.1);
      setTimeout(() => tone(1319, 0.1, 'sine', 0.09), 60);
      setTimeout(() => tone(1568, 0.14, 'sine', 0.09), 120);
    },
    // v2: a soft shimmer when the feather shield is picked up or spent.
    shield() {
      tone(660, 0.2, 'triangle', 0.09, 1320);
    },
    corn() {
      tone(880, 0.1, 'sine', 0.1);
      setTimeout(() => tone(1320, 0.12, 'sine', 0.09), 70);
    },
    hit() {
      tone(160, 0.25, 'sawtooth', 0.14, 60);
    },
    caught() {
      tone(220, 0.5, 'sawtooth', 0.12, 55);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.11), i * 130));
    },
    spotted() {
      tone(1200, 0.08, 'square', 0.06);
    },
  };
}
