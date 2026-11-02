import { Language } from '../types/game';

class SoundSystem {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isMusicPlaying: boolean = false;
  private musicInterval: number | null = null;
  private lastStepTime: number = 0;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
      this.isMusicPlaying = false;
    }
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Short cheerful children's intro melody (music box / xylophone style)
  public playIntroJingle() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;

      // Cheerful nursery-style melody: C5 - D5 - E5 - G5 - E5 - G5 - C6!
      const melody = [
        { freq: 523.25, time: 0.0, dur: 0.22 },   // C5
        { freq: 587.33, time: 0.22, dur: 0.22 },  // D5
        { freq: 659.25, time: 0.44, dur: 0.22 },  // E5
        { freq: 783.99, time: 0.66, dur: 0.32 },  // G5
        { freq: 659.25, time: 1.0, dur: 0.22 },   // E5
        { freq: 783.99, time: 1.24, dur: 0.28 },  // G5
        { freq: 1046.5, time: 1.55, dur: 0.65 },  // C6
      ];

      // Warm bass harmony notes
      const bass = [
        { freq: 261.63, time: 0.0, dur: 0.65 },   // C4
        { freq: 392.0, time: 0.66, dur: 0.65 },   // G4
        { freq: 523.25, time: 1.55, dur: 0.7 },   // C5
      ];

      melody.forEach((n) => {
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        overtone.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.time);
        overtone.frequency.setValueAtTime(n.freq * 2, now + n.time);

        gain.gain.setValueAtTime(0.001, now + n.time);
        gain.gain.linearRampToValueAtTime(0.22, now + n.time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.time + n.dur);

        const overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.06, now + n.time);
        overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + n.time + n.dur * 0.7);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.time);
        overtone.start(now + n.time);
        osc.stop(now + n.time + n.dur + 0.05);
        overtone.stop(now + n.time + n.dur + 0.05);
      });

      bass.forEach((b) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(b.freq, now + b.time);

        gain.gain.setValueAtTime(0.1, now + b.time);
        gain.gain.exponentialRampToValueAtTime(0.001, now + b.time + b.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + b.time);
        osc.stop(now + b.time + b.dur + 0.05);
      });
    } catch {}
  }

  // Magical shimmer sound when triggering the 3D Hint Aura
  public playHintShimmer() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      const notes = [587.33, 739.99, 880, 1174.66]; // D major sparkle
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.06;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    } catch {}
  }

  // Soft rhythmic footstep tap synced to character walk cycle
  public playStep() {
    if (this.isMuted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastStepTime < 220) return;
    this.lastStepTime = nowMs;

    try {
      const ctx = this.initCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.05);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {}
  }

  // Friendly elastic bounce
  public playBoing() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(330, now + 0.28);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch {}
  }

  // Warm marimba chime for collecting / tapping
  public playDing() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      const freqs = [587.33, 880]; // D5 -> A5
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.07);
        gain.gain.setValueAtTime(0.2, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.25);
      });
    } catch {}
  }

  // Soft bubble pop for UI taps
  public playPop() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.06);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.07);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.07);
    } catch {}
  }

  // Celebratory chord arpeggio
  public playSuccess() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      const now = ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const startTime = now + idx * 0.09;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.18, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.45);
      });
    } catch {}
  }

  // Calm, well-paced lullaby/marimba loop (steady 600ms beat)
  public toggleMusic(play?: boolean) {
    if (play === undefined) {
      play = !this.isMusicPlaying;
    }
    if (this.isMuted && play) return;

    if (!play && this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
      this.isMusicPlaying = false;
      return;
    }

    if (play && !this.musicInterval) {
      this.isMusicPlaying = true;
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]; // C major pentatonic
      let step = 0;
      const melody = [0, 2, 3, 2, 4, 2, 1, 0];

      this.musicInterval = window.setInterval(() => {
        if (this.isMuted) return;
        try {
          const ctx = this.initCtx();
          const noteIndex = melody[step % melody.length];
          const freq = scale[noteIndex];
          step++;

          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);

          gain.gain.setValueAtTime(0.04, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start();
          osc.stop(ctx.currentTime + 0.5);
        } catch {}
      }, 600);
    }
  }

  public isBackgroundMusicPlaying() {
    return this.isMusicPlaying;
  }

  // Clear, warm voice synthesis in Venezuelan Spanish, Portuguese, or English
  public speak(text: string, lang: Language = 'es') {
    if (this.isMuted) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const cleanText = text
          .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
          .trim();
        if (!cleanText) return;

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = lang === 'es' ? 'es-VE' : lang === 'pt' ? 'pt-BR' : 'en-US';
        utterance.pitch = 1.15;
        utterance.rate = 0.94;
        utterance.volume = 0.98;

        // Try to pick Venezuelan or Latin American Spanish voice if available
        if (lang === 'es') {
          const voices = window.speechSynthesis.getVoices();
          const esVeVoice =
            voices.find((v) => v.lang.toLowerCase() === 'es-ve') ||
            voices.find((v) => v.lang.toLowerCase().includes('es-419') || v.lang.toLowerCase().includes('es-us') || v.lang.toLowerCase().includes('es-mx')) ||
            voices.find((v) => v.lang.toLowerCase().startsWith('es'));
          if (esVeVoice) {
            utterance.voice = esVeVoice;
          }
        }

        window.speechSynthesis.speak(utterance);
      } catch {}
    }
  }
}

export const soundEffects = new SoundSystem();
