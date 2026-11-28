// All sound is synthesised with WebAudio — no audio files, nothing fetched.
// A little jingle engine: short oscillator blips with envelopes, plus a
// two-note "gobble" made from a pitch-wobbling sawtooth.
export function createSoundBank() {
  let context = null;
  let enabled = true;
  let musicTimer = null;

  function ensure() {
    if (context) return context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    return context;
  }

  function tone(freq, duration, type, volume, slideTo, delay) {
    if (!enabled) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.16, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function noise(duration, volume, lowpass) {
    if (!enabled) return;
    const ctx = ensure();
    if (!ctx) return;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 900;
    const gain = ctx.createGain();
    gain.gain.value = volume || 0.2;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }

  return {
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    toggle() {
      enabled = !enabled;
      if (!enabled) this.stopMusic();
      return enabled;
    },
    get enabled() {
      return enabled;
    },
    jump() {
      tone(320, 0.16, 'sine', 0.14, 640);
    },
    doubleJump() {
      tone(420, 0.14, 'triangle', 0.14, 840);
    },
    dash() {
      noise(0.18, 0.16, 1600);
      tone(180, 0.18, 'sawtooth', 0.07, 520);
    },
    pickup(combo) {
      const base = 520 + Math.min(combo, 5) * 70;
      tone(base, 0.09, 'sine', 0.16);
      tone(base * 1.5, 0.12, 'sine', 0.14, null, 0.07);
    },
    corn() {
      tone(660, 0.07, 'triangle', 0.15);
      tone(880, 0.1, 'triangle', 0.13, null, 0.06);
    },
    thud() {
      noise(0.16, 0.28, 500);
      tone(140, 0.18, 'sine', 0.22, 60);
    },
    bark() {
      tone(300, 0.09, 'square', 0.1, 180);
      tone(300, 0.09, 'square', 0.1, 180, 0.12);
    },
    spotted() {
      tone(220, 0.12, 'sawtooth', 0.14, 330);
      tone(330, 0.16, 'sawtooth', 0.14, 440, 0.12);
    },
    gobble() {
      const ctx = ensure();
      if (!enabled || !ctx) return;
      [0, 0.11, 0.22].forEach((delay, i) => {
        const start = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(i === 2 ? 340 : 260, start);
        osc.frequency.exponentialRampToValueAtTime(150, start + 0.09);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.12);
      });
    },
    fanfare() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.15, null, i * 0.11));
    },
    caught() {
      [392, 330, 262, 196].forEach((freq, i) => tone(freq, 0.25, 'sawtooth', 0.12, null, i * 0.14));
    },
    startMusic() {
      if (musicTimer || !enabled) return;
      const notes = [262, 330, 392, 330, 294, 330, 392, 494];
      let i = 0;
      musicTimer = setInterval(() => {
        if (!enabled) return;
        tone(notes[i % notes.length], 0.22, 'triangle', 0.045);
        i += 1;
      }, 240);
    },
    stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
