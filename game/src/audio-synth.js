// audio-synth.js — all sound is synthesised with WebAudio: gamelan-ish plinks for rain
// verdicts, a low gong for missions, wind noise for gusts, engine hum tied to throttle.

export function createAudioSynth() {
  let ctx = null, master = null, engineOsc = null, engineGain = null, muted = false;

  function ensureContext() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    engineOsc = ctx.createOscillator();
    engineOsc.type = "sawtooth";
    engineOsc.frequency.value = 72;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engineOsc.connect(filter).connect(engineGain).connect(master);
    engineOsc.start();
    return true;
  }

  function plink(freq, when, dur = 0.5, vol = 0.22) {
    if (!ensureContext()) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = "sine"; osc.frequency.value = freq;
    const overtone = ctx.createOscillator();
    overtone.type = "sine"; overtone.frequency.value = freq * 2.76;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(vol * 0.35, t);
    gain2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.5);
    osc.connect(gain).connect(master);
    overtone.connect(gain2).connect(master);
    osc.start(t); osc.stop(t + dur);
    overtone.start(t); overtone.stop(t + dur * 0.5);
  }

  // Pelog-ish scale for verdict arpeggios.
  const PELOG = [261.6, 311.1, 349.2, 392.0, 466.2, 523.3, 622.3];

  return {
    unlock() { ensureContext(); },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    setEngine(throttle, flying) {
      if (!ctx || !engineOsc) return;
      engineOsc.frequency.value = 58 + throttle * 84;
      engineGain.gain.value = flying ? 0.035 + throttle * 0.05 : 0;
    },
    rainVerdict(good) {
      if (good) PELOG.slice(2, 6).forEach((f, i) => plink(f, i * 0.09, 0.7, 0.2));
      else plink(196, 0, 0.4, 0.16);
    },
    ring(clean) { plink(clean ? 784 : 587, 0, 0.6, 0.22); plink(clean ? 1046 : 740, 0.1, 0.6, 0.18); },
    scoop() { plink(349.2, 0, 0.5, 0.18); plink(466.2, 0.12, 0.6, 0.18); },
    missionDone() { PELOG.forEach((f, i) => plink(f, i * 0.11, 0.9, 0.2)); plink(130.8, 0, 1.6, 0.3); },
    feat() { plink(1046, 0, 0.7, 0.2); plink(1318, 0.12, 0.8, 0.2); },
    hurt() { plink(110, 0, 0.5, 0.3); },
    buy() { plink(622.3, 0, 0.4, 0.2); plink(932.3, 0.08, 0.5, 0.2); },
  };
}
