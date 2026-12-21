import { Language, SensorySettings } from '../types/game';

/**
 * 100% Procedural Web Audio API + Web Speech API Engine.
 * Zero external audio assets (zero 404s), zero harsh error buzzers,
 * gentle marimba/kalimba timbres tuned for children & ADHD sensory comfort.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private sfxEnabled = true;
  private voiceEnabled = true;
  private musicEnabled = false;
  private isCalmProfile = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public syncSettings(settings: SensorySettings) {
    this.sfxEnabled = settings.sfxEnabled;
    this.voiceEnabled = settings.voiceEnabled;
    this.isCalmProfile = settings.profile === 'adhd';

    if (!settings.voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (settings.musicEnabled !== this.musicEnabled) {
      this.musicEnabled = settings.musicEnabled;
      if (this.musicEnabled) {
        this.startBackgroundMusic();
      } else {
        this.stopBackgroundMusic();
      }
    }
  }

  /** Short cheerful xylophone/music-box intro melody */
  public playIntroJingle() {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const volScale = this.isCalmProfile ? 0.65 : 1.0;

      const melody = [
        { freq: 523.25, t: 0.0, d: 0.2 }, // C5
        { freq: 587.33, t: 0.19, d: 0.2 }, // D5
        { freq: 659.25, t: 0.38, d: 0.22 }, // E5
        { freq: 783.99, t: 0.6, d: 0.3 }, // G5
        { freq: 659.25, t: 0.92, d: 0.2 }, // E5
        { freq: 783.99, t: 1.14, d: 0.24 }, // G5
        { freq: 1046.5, t: 1.4, d: 0.65 }, // C6
      ];

      const harmony = [
        { freq: 261.63, t: 0.0, d: 0.6 },
        { freq: 392.0, t: 0.6, d: 0.72 },
        { freq: 523.25, t: 1.4, d: 0.65 },
      ];

      melody.forEach((n) => {
        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const gain = ctx.createGain();
        const shimmerGain = ctx.createGain();

        osc.type = 'triangle';
        shimmer.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.t);
        shimmer.frequency.setValueAtTime(n.freq * 2, now + n.t);

        gain.gain.setValueAtTime(0.001, now + n.t);
        gain.gain.linearRampToValueAtTime(0.18 * volScale, now + n.t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

        shimmerGain.gain.setValueAtTime(0.045 * volScale, now + n.t);
        shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d * 0.7);

        osc.connect(gain);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.t);
        shimmer.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.04);
        shimmer.stop(now + n.t + n.d + 0.04);
      });

      harmony.forEach((h) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(h.freq, now + h.t);
        gain.gain.setValueAtTime(0.07 * volScale, now + h.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + h.t + h.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + h.t);
        osc.stop(now + h.t + h.d + 0.04);
      });
    } catch {
      // Ignore audio errors on restricted autoplay devices
    }
  }

  /** Soft wooden bubble pop for UI taps & navigation */
  public playPop() {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(390, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.055);

      gain.gain.setValueAtTime(this.isCalmProfile ? 0.09 : 0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    } catch {}
  }

  /** Warm marimba chime for collecting stars, flipping cards, counting */
  public playChime(pitchIndex = 0) {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
      const freq = pentatonic[Math.abs(pitchIndex) % pentatonic.length];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this.isCalmProfile ? 0.13 : 0.17, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } catch {}
  }

  /** Musical pad tone for Simon / Sequence game (4 distinct warm harmonics) */
  public playMusicalPad(padIndex: number) {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const tones = [392.0, 493.88, 587.33, 783.99]; // G4, B4, D5, G5
      const freq = tones[padIndex % tones.length];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this.isCalmProfile ? 0.16 : 0.21, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.44);
    } catch {}
  }

  /** Soft neutral wooden tap for gentle retry — NEVER a harsh buzzer! */
  public playGentleNudge() {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.14);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {}
  }

  /** Gentle magical sparkle for Hint activation */
  public playHintSparkle() {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.065;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(this.isCalmProfile ? 0.09 : 0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.32);
      });
    } catch {}
  }

  /** Warm celebratory major arpeggio */
  public playSuccess() {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const vol = this.isCalmProfile ? 0.13 : 0.17;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.085;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.44);
      });
    } catch {}
  }

  /** Soft step sound for maze walking */
  public playStep() {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch {}
  }

  /** Calm pentatonic lullaby loop (extra gentle for focus) */
  private startBackgroundMusic() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const pattern = [0, 2, 3, 2, 4, 3, 2, 1];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      try {
        const ctx = this.ensureContext();
        if (!ctx || ctx.state !== 'running') return;
        const freq = scale[pattern[this.musicStep % pattern.length]];
        this.musicStep += 1;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        const peak = this.isCalmProfile ? 0.024 : 0.036;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.72);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.75);
      } catch {}
    }, 850);
  }

  private stopBackgroundMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }

  /** Warm, clear Speech Synthesis prioritizing es-VE / LatAm, pt-BR, or en-US */
  public speak(text: string, lang: Language, force = false) {
    if (!this.voiceEnabled && !force) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!clean) return;

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = lang;
      // Slightly slower, gentler pace in ADHD Focus Mode for clearer comprehension
      utterance.rate = this.isCalmProfile ? 0.88 : 0.95;
      utterance.pitch = 1.1;
      utterance.volume = 0.98;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        let preferred: SpeechSynthesisVoice | undefined;
        if (lang === 'es-VE') {
          preferred =
            voices.find((v) => v.lang.toLowerCase() === 'es-ve') ||
            voices.find((v) =>
              ['es-co', 'es-419', 'es-us', 'es-mx', 'es-pe', 'es-cl'].some((code) =>
                v.lang.toLowerCase().startsWith(code)
              )
            ) ||
            voices.find((v) => v.lang.toLowerCase().startsWith('es'));
        } else if (lang === 'pt-BR') {
          preferred =
            voices.find((v) => v.lang.toLowerCase() === 'pt-br') ||
            voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
        } else {
          preferred =
            voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
            voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        }
        if (preferred) {
          utterance.voice = preferred;
        }
      }

      window.speechSynthesis.speak(utterance);
    } catch {}
  }
}

export const soundEngine = new SoundEngine();
