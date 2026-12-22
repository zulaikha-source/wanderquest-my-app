// Cozy Web Audio synthesizer for gentle travel-game music (off by default) and sound effects

const STORAGE_MUSIC_KEY = 'kancil_travel_music_enabled';
const STORAGE_SFX_KEY = 'kancil_travel_sfx_enabled';

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicEnabled = false;
  private sfxEnabled = true;
  private noteIndex = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedMusic = window.localStorage.getItem(STORAGE_MUSIC_KEY);
      const savedSfx = window.localStorage.getItem(STORAGE_SFX_KEY);
      this.musicEnabled = savedMusic === 'true';
      this.sfxEnabled = savedSfx !== 'false';
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public getSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_MUSIC_KEY, String(enabled));
    }
    if (enabled) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_SFX_KEY, String(enabled));
    }
    if (enabled) {
      this.playClick();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    this.ensureContext();

    const melody = [523.25, 659.25, 587.33, 783.99, 659.25, 523.25, 440.0, 587.33];
    const bass = [261.63, 261.63, 196.0, 196.0, 220.0, 220.0, 174.61, 196.0];

    const tick = () => {
      if (!this.musicEnabled) return;
      const idx = this.noteIndex % melody.length;
      this.playTone(melody[idx], 0.55, 'triangle', 0.028);
      if (idx % 2 === 0) {
        this.playTone(bass[idx], 0.85, 'sine', 0.022);
      }
      this.noteIndex += 1;
    };

    tick();
    this.musicTimer = window.setInterval(tick, 680);
  }

  public stopMusicLoop(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public resumeMusicIfSaved(): void {
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public playClick(): void {
    if (!this.sfxEnabled) return;
    this.playTone(540, 0.075, 'triangle', 0.06);
  }

  public playOpen(): void {
    if (!this.sfxEnabled) return;
    this.playTone(440, 0.09, 'sine', 0.055, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.055, 0.05);
  }

  public playCorrect(): void {
    if (!this.sfxEnabled) return;
    this.playTone(523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.24, 'triangle', 0.09, 0.16);
  }

  public playWrong(): void {
    if (!this.sfxEnabled) return;
    // Soft gentle buzz for wrong answers
    this.playTone(175, 0.14, 'sawtooth', 0.032, 0);
    this.playTone(145, 0.2, 'triangle', 0.045, 0.09);
  }

  public playCoin(): void {
    if (!this.sfxEnabled) return;
    this.playTone(987.77, 0.08, 'sine', 0.065, 0);
    this.playTone(1318.51, 0.22, 'sine', 0.075, 0.06);
  }

  public playCoinShower(): void {
    if (!this.sfxEnabled) return;
    const notes = [1046.5, 1318.51, 1567.98, 1318.51, 1567.98, 2093.0];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.14, 'sine', 0.055, i * 0.065);
    });
  }

  public playStamp(): void {
    if (!this.sfxEnabled) return;
    this.playTone(392.0, 0.09, 'triangle', 0.07, 0);
    this.playTone(523.25, 0.12, 'triangle', 0.07, 0.07);
    this.playTone(783.99, 0.26, 'triangle', 0.085, 0.15);
  }

  public playThud(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);

    // Subtle crisp chime right after the stamp lands
    this.playTone(659.25, 0.18, 'triangle', 0.06, 0.14);
  }

  public playHuntCompleteJingle(): void {
    if (!this.sfxEnabled) return;
    // Cheerful ascending celebration melody when all 3 hidden objects are found
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.09);
    this.playTone(783.99, 0.14, 'triangle', 0.085, 0.18);
    this.playTone(1046.5, 0.18, 'triangle', 0.09, 0.28);
    this.playTone(987.77, 0.12, 'sine', 0.075, 0.44);
    this.playTone(1046.5, 0.38, 'triangle', 0.1, 0.54);
    this.playTone(659.25, 0.38, 'sine', 0.06, 0.54);
  }
}

export const audioEngine = new CozyAudioEngine();
