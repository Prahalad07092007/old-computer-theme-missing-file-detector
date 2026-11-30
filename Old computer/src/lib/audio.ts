/**
 * audio.ts — centralized audio manager for INSERT DISK 404.
 *
 * One AudioContext, one master gain, one compressor, and one gain per sound
 * category. Every sound in the app flows through this module, so volume,
 * mute and persistence behave identically on every screen.
 *
 * Nothing is loaded from the network and no real archive audio exists —
 * every sound is synthesized with the Web Audio API.
 */

export type AudioCategory = "system" | "keyboard" | "disk" | "error" | "ambient" | "music";

export interface AudioSettings {
  /** 0..1 master output level */
  master: number;
  muted: boolean;
  categories: Record<AudioCategory, number>;
}

const STORAGE_KEY = "disk404-audio-v1";

const DEFAULT_SETTINGS: AudioSettings = {
  master: 0.85,
  muted: false,
  categories: {
    system: 0.8,
    keyboard: 0.55,
    disk: 0.7,
    error: 0.75,
    ambient: 0.4,
    music: 0.7,
  },
};

const CATEGORIES: AudioCategory[] = ["system", "keyboard", "disk", "error", "ambient", "music"];

function loadSettings(): AudioSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    const merged: AudioSettings = {
      master: typeof parsed.master === "number" ? parsed.master : DEFAULT_SETTINGS.master,
      muted: typeof parsed.muted === "boolean" ? parsed.muted : DEFAULT_SETTINGS.muted,
      categories: { ...DEFAULT_SETTINGS.categories },
    };
    if (parsed.categories) {
      for (const cat of CATEGORIES) {
        const value = parsed.categories[cat];
        if (typeof value === "number") merged.categories[cat] = value;
      }
    }
    return merged;
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

function saveSettings(settings: AudioSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* storage unavailable — settings simply won't persist */
  }
}

interface ToneOptions {
  freq: number;
  dur?: number;
  type?: OscillatorType;
  vol?: number;
  delay?: number;
  category?: AudioCategory;
  slideTo?: number;
}

interface NoiseOptions {
  dur?: number;
  vol?: number;
  delay?: number;
  category?: AudioCategory;
  filterType?: BiquadFilterType;
  freq?: number;
  freqEnd?: number;
  q?: number;
}

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private categoryGains = new Map<AudioCategory, GainNode>();
  private settings: AudioSettings = loadSettings();
  private motifSources: AudioScheduledSourceNode[] = [];
  private humNodes: { osc: OscillatorNode; gain: GainNode }[] | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  /* ------------------------------------------------------------------ */
  /* Graph setup                                                         */
  /* ------------------------------------------------------------------ */

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
      // Master chain: sources -> category gains -> master gain -> compressor -> out.
      // The compressor guarantees peaks never clip, however loud the user turns it up.
      this.masterGain = this.ctx.createGain();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 20;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;
      this.masterGain.connect(compressor).connect(this.ctx.destination);
      for (const cat of CATEGORIES) {
        const gain = this.ctx.createGain();
        gain.connect(this.masterGain);
        this.categoryGains.set(cat, gain);
      }
      this.applySettings();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private applySettings(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const masterLevel = this.settings.muted ? 0 : this.settings.master;
    this.masterGain.gain.setTargetAtTime(masterLevel, now, 0.02);
    for (const cat of CATEGORIES) {
      this.categoryGains.get(cat)?.gain.setTargetAtTime(this.settings.categories[cat], now, 0.02);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Settings API (persisted)                                            */
  /* ------------------------------------------------------------------ */

  getSettings(): AudioSettings {
    return structuredClone(this.settings);
  }

  setMaster(value: number): void {
    this.settings.master = Math.min(1, Math.max(0, value));
    saveSettings(this.settings);
    this.applySettings();
  }

  setCategory(category: AudioCategory, value: number): void {
    this.settings.categories[category] = Math.min(1, Math.max(0, value));
    saveSettings(this.settings);
    this.applySettings();
  }

  setMuted(muted: boolean): void {
    this.settings.muted = muted;
    saveSettings(this.settings);
    this.applySettings();
  }

  resetSettings(): void {
    this.settings = structuredClone(DEFAULT_SETTINGS);
    saveSettings(this.settings);
    this.applySettings();
  }

  /* ------------------------------------------------------------------ */
  /* Primitives                                                          */
  /* ------------------------------------------------------------------ */

  private tone({ freq, dur = 0.08, type = "square", vol = 0.5, delay = 0, category = "system", slideTo }: ToneOptions): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const out = this.categoryGains.get(category);
    if (!out) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + dur);
    // Short attack/release fades prevent clicks and crackle.
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(out);
    osc.start(start);
    osc.stop(start + dur + 0.03);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuffer) {
      const length = ctx.sampleRate;
      this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    return this.noiseBuffer;
  }

  private noise({ dur = 0.1, vol = 0.3, delay = 0, category = "disk", filterType = "bandpass", freq = 800, freqEnd, q = 1 }: NoiseOptions): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const out = this.categoryGains.get(category);
    if (!out) return;
    const start = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this.getNoiseBuffer(ctx);
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, start);
    if (freqEnd) filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    source.connect(filter).connect(gain).connect(out);
    source.start(start);
    source.stop(start + dur + 0.03);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  /* ------------------------------------------------------------------ */
  /* Lifecycle                                                           */
  /* ------------------------------------------------------------------ */

  /** Call from a user gesture (click / key press) to unlock audio. */
  unlock(): void {
    this.ensure();
  }

  /** Stop simulated music previews (screen changes, closing the player). */
  stopMotif(): void {
    this.motifSources.forEach((source) => {
      try {
        source.stop();
      } catch {
        /* already stopped */
      }
    });
    this.motifSources = [];
  }

  /** Backwards-compatible alias. */
  stop(): void {
    this.stopMotif();
  }

  /* ------------------------------------------------------------------ */
  /* Ambient CRT hum                                                     */
  /* ------------------------------------------------------------------ */

  startHum(): void {
    const ctx = this.ensure();
    if (!ctx || this.humNodes) return;
    const out = this.categoryGains.get("ambient");
    if (!out) return;
    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    humGain.gain.exponentialRampToValueAtTime(0.022, ctx.currentTime + 1.2);
    humGain.connect(out);
    const mk = (freq: number, level: number) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = level;
      osc.connect(gain).connect(humGain);
      osc.start();
      return { osc, gain };
    };
    this.humNodes = [mk(60, 0.55), mk(120, 0.32), mk(240, 0.1)];
  }

  stopHum(): void {
    if (!this.ctx || !this.humNodes) return;
    const ctx = this.ctx;
    const nodes = this.humNodes;
    this.humNodes = null;
    nodes.forEach(({ osc, gain }) => {
      gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      window.setTimeout(() => {
        try {
          osc.stop();
        } catch {
          /* already stopped */
        }
        osc.disconnect();
        gain.disconnect();
      }, 500);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Sound effects                                                       */
  /* ------------------------------------------------------------------ */

  click(): void {
    this.tone({ freq: 700, dur: 0.04, vol: 0.5, category: "system" });
  }

  move(): void {
    this.tone({ freq: 1100, dur: 0.025, vol: 0.32, category: "keyboard" });
  }

  open(): void {
    this.tone({ freq: 520, dur: 0.06, vol: 0.5, category: "system" });
    this.tone({ freq: 780, dur: 0.07, vol: 0.45, category: "system", delay: 0.055 });
  }

  back(): void {
    this.tone({ freq: 440, dur: 0.06, vol: 0.5, category: "system" });
    this.tone({ freq: 300, dur: 0.07, vol: 0.45, category: "system", delay: 0.055 });
  }

  error(): void {
    this.tone({ freq: 150, dur: 0.2, type: "sawtooth", vol: 0.55, category: "error" });
    this.tone({ freq: 110, dur: 0.24, type: "square", vol: 0.42, category: "error", delay: 0.08 });
  }

  warning(): void {
    this.tone({ freq: 660, dur: 0.09, vol: 0.5, category: "error" });
    this.tone({ freq: 660, dur: 0.09, vol: 0.5, category: "error", delay: 0.14 });
  }

  success(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) =>
      this.tone({ freq, dur: 0.24, type: "triangle", vol: 0.55, category: "system", delay: index * 0.1 }),
    );
  }

  clue(): void {
    [880, 1174.66, 1567.98].forEach((freq, index) =>
      this.tone({ freq, dur: 0.2, type: "triangle", vol: 0.5, category: "system", delay: index * 0.09 }),
    );
  }

  report(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) =>
      this.tone({ freq, dur: 0.3, type: "triangle", vol: 0.55, category: "system", delay: index * 0.11 }),
    );
    this.tone({ freq: 1318.5, dur: 0.5, type: "triangle", vol: 0.4, category: "system", delay: 0.48 });
  }

  /** Power-on: mains thump, fan spin-up, BIOS beep. */
  powerOn(): void {
    this.tone({ freq: 58, dur: 0.32, type: "sine", vol: 0.7, slideTo: 38, category: "system" });
    this.noise({ dur: 0.9, vol: 0.22, category: "disk", filterType: "bandpass", freq: 280, freqEnd: 1500, q: 0.8 });
    this.tone({ freq: 880, dur: 0.09, vol: 0.5, category: "system", delay: 0.38 });
    this.tone({ freq: 880, dur: 0.09, vol: 0.5, category: "system", delay: 0.6 });
  }

  /** Backwards-compatible alias. */
  boot(): void {
    this.powerOn();
  }

  biosBeep(): void {
    this.tone({ freq: 1000, dur: 0.08, vol: 0.5, category: "system" });
  }

  /** Floppy disk insertion clunk. */
  floppy(): void {
    this.noise({ dur: 0.09, vol: 0.5, category: "disk", filterType: "lowpass", freq: 700 });
    this.tone({ freq: 1800, dur: 0.02, vol: 0.3, category: "disk", delay: 0.03 });
  }

  /** Drive head seek while changing directories. */
  seek(): void {
    this.noise({ dur: 0.16, vol: 0.28, category: "disk", filterType: "bandpass", freq: 1050, freqEnd: 340, q: 2 });
  }

  scanTick(): void {
    this.tone({ freq: 1400, dur: 0.02, vol: 0.2, category: "disk" });
  }

  verifyTick(): void {
    this.tone({ freq: 950, dur: 0.035, vol: 0.3, category: "disk" });
  }

  /** Simulated track preview — original motif data, generated in the browser. */
  motif(_entryId: string, notes: number[]): void {
    const ctx = this.ensure();
    if (!ctx) return;
    this.stopMotif();
    const spacing = 0.21;
    notes.forEach((freq, index) => {
      const delay = index * spacing;
      this.tone({ freq, dur: 0.28, type: "triangle", vol: 0.5, category: "music", delay });
      this.tone({ freq: freq / 2, dur: 0.32, type: "sine", vol: 0.32, category: "music", delay });
      if (index % 2 === 0) {
        this.tone({ freq: freq * 2, dur: 0.05, type: "square", vol: 0.14, category: "music", delay: delay + 0.02 });
      }
    });
    void _entryId;
  }

  /** Short sequence covering every category, used by the settings test button. */
  test(): void {
    this.unlock();
    this.click();
    this.move();
    this.seek();
    this.tone({ freq: 660, dur: 0.09, vol: 0.5, category: "error", delay: 0.45 });
    this.tone({ freq: 880, dur: 0.16, type: "triangle", vol: 0.5, category: "music", delay: 0.6 });
    this.tone({ freq: 1174.66, dur: 0.2, type: "triangle", vol: 0.45, category: "music", delay: 0.72 });
  }
}

export const audio = new AudioManager();
