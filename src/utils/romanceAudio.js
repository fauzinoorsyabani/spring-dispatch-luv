/**
 * Ultra-lightweight Web Audio API synthesizer:
 * - Warm felt-piano / celesta "Jatuh Suka"-inspired romantic instrumental loop
 * - Delicate harp/chime flower-bloom romance SFX
 * - Soft playful breeze-pop when NO dodges
 * Zero external audio files = zero latency on mobile & desktop.
 */

class RomanceAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.warmFilter = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.loopTimer = null;
    this.stepIndex = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.warmFilter = this.ctx.createBiquadFilter();
      this.warmFilter.type = "lowpass";
      this.warmFilter.frequency.value = 2400;
      this.warmFilter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.44;

      this.warmFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Play a warm felt-piano / music-box note through the soft low-pass filter
  playNote(freq, startTime, duration = 1.6, volume = 0.16, type = "sine") {
    const ctx = this.ctx;
    if (!ctx || !this.warmFilter) return;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    harmonicGain.gain.setValueAtTime(volume * 0.12, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.warmFilter);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  // Dreamy romantic progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7, warm acoustic ballad feel)
  startInstrumental() {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlaying || this.isMuted) return;
    this.isPlaying = true;

    const chords = [
      { bass: 174.61, notes: [261.63, 329.63, 349.23, 440.0, 523.25] }, // Fmaj7
      { bass: 164.81, notes: [246.94, 293.66, 329.63, 392.0, 493.88] }, // Em7
      { bass: 146.83, notes: [220.0, 261.63, 293.66, 349.23, 440.0] }, // Dm7
      { bass: 130.81, notes: [246.94, 261.63, 329.63, 392.0, 493.88] }, // Cmaj7
    ];

    const melodyPattern = [
      [523.25, 587.33, 659.25, 523.25], // C5 D5 E5 C5
      [493.88, 523.25, 587.33, 493.88], // B4 C5 D5 B4
      [440.0, 493.88, 523.25, 440.0], // A4 B4 C5 A4
      [392.0, 440.0, 493.88, 523.25], // G4 A4 B4 C5
    ];

    const scheduleBar = () => {
      if (!this.isPlaying || !this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime + 0.05;
      const bar = this.stepIndex % chords.length;
      const chord = chords[bar];
      const melody = melodyPattern[bar];

      // Soft warm bass
      this.playNote(chord.bass, now, 2.8, 0.14, "sine");

      // Gentle broken-chord arpeggio
      chord.notes.forEach((freq, i) => {
        this.playNote(freq, now + i * 0.28, 1.85, 0.085, "sine");
      });

      // Tender top melody
      melody.forEach((freq, i) => {
        this.playNote(freq, now + 0.35 + i * 0.55, 1.3, 0.105, "triangle");
      });

      this.stepIndex += 1;
    };

    scheduleBar();
    this.loopTimer = window.setInterval(scheduleBar, 2600);
  }

  // Sparkling floral bloom harp glissando (romance SFX)
  playFlowerBloom() {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;

    const now = ctx.currentTime + 0.01;
    const bloomNotes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
    bloomNotes.forEach((freq, i) => {
      this.playNote(freq, now + i * 0.065, 1.45, 0.11, "sine");
    });
  }

  // Subtle playful breeze chime when NO dodges
  playDodgePop() {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime + 0.01;
    this.playNote(440, now, 0.16, 0.055, "sine");
    this.playNote(587.33, now + 0.05, 0.2, 0.048, "sine");
  }

  toggleMute() {
    this.ensureContext();
    if (!this.isPlaying && !this.isMuted) {
      this.startInstrumental();
      return false;
    }

    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.44, this.ctx.currentTime, 0.08);
    }
    if (!this.isMuted && !this.isPlaying) {
      this.startInstrumental();
    }
    return this.isMuted;
  }

  stop() {
    this.isPlaying = false;
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }
}

export const romanceAudio = new RomanceAudio();
