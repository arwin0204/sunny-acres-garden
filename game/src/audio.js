// Sunny Acres — tiny WebAudio blips, generated at run time. No sound
// files, no network: every effect is an oscillator and a gain envelope.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = audio.currentTime + when;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  return {
    play(name) {
      if (name === 'plant') tone(340, 0.12, 'sine', 0.16);
      else if (name === 'water') {
        tone(520, 0.1, 'sine', 0.12);
        tone(660, 0.12, 'sine', 0.1, 0.08);
        tone(780, 0.14, 'sine', 0.08, 0.16);
      } else if (name === 'harvest') {
        tone(523, 0.1, 'triangle', 0.16);
        tone(784, 0.16, 'triangle', 0.16, 0.09);
      } else if (name === 'coin') {
        tone(880, 0.09, 'square', 0.07);
        tone(1318, 0.18, 'square', 0.06, 0.07);
      } else if (name === 'dig') tone(180, 0.14, 'sawtooth', 0.1);
      else if (name === 'day') {
        tone(392, 0.14, 'sine', 0.12);
        tone(523, 0.2, 'sine', 0.12, 0.12);
      } else if (name === 'error') tone(140, 0.16, 'sawtooth', 0.08);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
  };
}
