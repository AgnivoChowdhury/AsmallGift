/**
 * Synthesizes a soft, intimate felt-piano instrumental using the Web Audio API.
 * Plays gently only after explicit user interaction, keeping volume very low.
 */

const NOTE_HZ: Record<string, number> = {
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
};

interface PianoEvent {
  beat: number;
  note: string;
  duration: number;
  velocity: number;
}

// Gentle 8-measure romantic felt-piano progression in F major (Fmaj7 - Dm9 - Bbmaj7 - C6sus)
const SCORE: PianoEvent[] = [
  // Bar 1: Fmaj7
  { beat: 0.0, note: 'F3', duration: 4.4, velocity: 0.38 },
  { beat: 0.0, note: 'A4', duration: 3.0, velocity: 0.32 },
  { beat: 0.55, note: 'C4', duration: 3.2, velocity: 0.25 },
  { beat: 1.15, note: 'E4', duration: 2.8, velocity: 0.22 },
  { beat: 1.75, note: 'A4', duration: 2.2, velocity: 0.26 },
  { beat: 2.35, note: 'C5', duration: 2.2, velocity: 0.32 },
  { beat: 3.15, note: 'A4', duration: 1.6, velocity: 0.22 },

  // Bar 2: Dm9
  { beat: 4.0, note: 'D3', duration: 4.4, velocity: 0.36 },
  { beat: 4.0, note: 'F4', duration: 3.1, velocity: 0.3 },
  { beat: 4.6, note: 'A3', duration: 3.0, velocity: 0.22 },
  { beat: 5.2, note: 'E4', duration: 2.8, velocity: 0.24 },
  { beat: 5.9, note: 'A4', duration: 2.4, velocity: 0.28 },
  { beat: 6.8, note: 'G4', duration: 1.8, velocity: 0.23 },
  { beat: 7.4, note: 'F4', duration: 1.4, velocity: 0.2 },

  // Bar 3: Bbmaj7
  { beat: 8.0, note: 'Bb2', duration: 4.5, velocity: 0.38 },
  { beat: 8.0, note: 'D4', duration: 3.0, velocity: 0.29 },
  { beat: 8.55, note: 'F3', duration: 3.2, velocity: 0.24 },
  { beat: 9.15, note: 'A3', duration: 2.8, velocity: 0.22 },
  { beat: 9.8, note: 'F4', duration: 2.6, velocity: 0.3 },
  { beat: 10.65, note: 'A4', duration: 2.1, velocity: 0.25 },
  { beat: 11.4, note: 'G4', duration: 1.4, velocity: 0.21 },

  // Bar 4: C6sus4 -> C
  { beat: 12.0, note: 'C3', duration: 4.4, velocity: 0.34 },
  { beat: 12.0, note: 'E4', duration: 3.0, velocity: 0.27 },
  { beat: 12.6, note: 'G3', duration: 2.8, velocity: 0.22 },
  { beat: 13.25, note: 'A3', duration: 2.5, velocity: 0.21 },
  { beat: 13.9, note: 'G4', duration: 2.2, velocity: 0.28 },
  { beat: 14.8, note: 'E4', duration: 2.0, velocity: 0.22 },

  // Bar 5: Fmaj7 (slightly higher melody)
  { beat: 16.0, note: 'F3', duration: 4.4, velocity: 0.36 },
  { beat: 16.0, note: 'C5', duration: 3.2, velocity: 0.31 },
  { beat: 16.6, note: 'C4', duration: 3.0, velocity: 0.22 },
  { beat: 17.2, note: 'A4', duration: 2.6, velocity: 0.24 },
  { beat: 18.0, note: 'D5', duration: 2.4, velocity: 0.29 },
  { beat: 18.9, note: 'C5', duration: 2.0, velocity: 0.25 },

  // Bar 6: Am7 / Dm7 whisper
  { beat: 20.0, note: 'A2', duration: 4.4, velocity: 0.33 },
  { beat: 20.0, note: 'A4', duration: 3.2, velocity: 0.29 },
  { beat: 20.6, note: 'E3', duration: 3.0, velocity: 0.2 },
  { beat: 21.2, note: 'C4', duration: 2.8, velocity: 0.22 },
  { beat: 21.95, note: 'G4', duration: 2.2, velocity: 0.24 },
  { beat: 22.8, note: 'E4', duration: 2.0, velocity: 0.21 },

  // Bar 7: Bbmaj7
  { beat: 24.0, note: 'Bb2', duration: 4.4, velocity: 0.36 },
  { beat: 24.0, note: 'F4', duration: 3.2, velocity: 0.28 },
  { beat: 24.6, note: 'F3', duration: 3.0, velocity: 0.22 },
  { beat: 25.2, note: 'D4', duration: 2.7, velocity: 0.22 },
  { beat: 25.95, note: 'G4', duration: 2.4, velocity: 0.26 },
  { beat: 26.85, note: 'F4', duration: 2.0, velocity: 0.22 },

  // Bar 8: C9sus4 resolving warmly home
  { beat: 28.0, note: 'C3', duration: 4.8, velocity: 0.32 },
  { beat: 28.0, note: 'E4', duration: 3.6, velocity: 0.24 },
  { beat: 28.7, note: 'G3', duration: 3.5, velocity: 0.2 },
  { beat: 29.4, note: 'D4', duration: 3.2, velocity: 0.22 },
  { beat: 30.3, note: 'C4', duration: 3.4, velocity: 0.24 },
];

const LOOP_BEATS = 32;
const BEAT_SECONDS = 0.88; // ~68 BPM slow romantic waltz feel
const MASTER_VOLUME = 0.16;

export class RomanticPianoPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetInput: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private isPlaying = false;
  private isMuted = false;
  private nextLoopStart = 0;

  private ensureContext(): void {
    if (this.ctx) {
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    // Warm room tone filter so everything feels like a soft upright felt piano
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.value = 1450;
    toneFilter.Q.value = 0.45;
    toneFilter.connect(masterGain);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.72;
    dryGain.connect(toneFilter);

    // Gentle convolution-style reverb via dual cross-fed soft delays
    const wetInput = ctx.createGain();
    wetInput.gain.value = 0.34;

    const delayL = ctx.createDelay(1.2);
    const delayR = ctx.createDelay(1.2);
    delayL.delayTime.value = 0.29;
    delayR.delayTime.value = 0.43;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.38;
    fbR.gain.value = 0.34;

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 950;

    wetInput.connect(delayL);
    wetInput.connect(delayR);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(reverbFilter);
    reverbFilter.connect(delayL);
    delayL.connect(toneFilter);
    delayR.connect(toneFilter);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.dryGain = dryGain;
    this.wetInput = wetInput;
  }

  private playNote(time: number, freq: number, durationSec: number, velocity: number): void {
    if (!this.ctx || !this.dryGain || !this.wetInput) {
      return;
    }

    const ctx = this.ctx;

    // Fundamental sine + subtle warm triangle harmonic for felt-piano timbre
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.11, time);
    harmonicGain.gain.exponentialRampToValueAtTime(0.015, time + durationSec * 0.55);

    const env = ctx.createGain();
    const peak = Math.max(0.001, velocity * 0.42);
    env.gain.setValueAtTime(0.0001, time);
    // Soft felt hammer attack
    env.gain.linearRampToValueAtTime(peak, time + 0.045);
    env.gain.exponentialRampToValueAtTime(peak * 0.52, time + 0.32);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc1.connect(env);
    osc2.connect(harmonicGain);
    harmonicGain.connect(env);

    env.connect(this.dryGain);
    env.connect(this.wetInput);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + durationSec + 0.08);
    osc2.stop(time + durationSec + 0.08);
  }

  private scheduleAhead(): void {
    if (!this.ctx || !this.isPlaying) {
      return;
    }

    const loopDuration = LOOP_BEATS * BEAT_SECONDS;
    const horizon = this.ctx.currentTime + 2.5;

    while (this.nextLoopStart < horizon) {
      for (const event of SCORE) {
        const freq = NOTE_HZ[event.note];
        if (!freq) {
          continue;
        }
        // Subtle natural rubato offset for warmth
        const start = this.nextLoopStart + event.beat * BEAT_SECONDS;
        if (start >= this.ctx.currentTime - 0.05) {
          this.playNote(start, freq, event.duration * BEAT_SECONDS, event.velocity);
        }
      }
      this.nextLoopStart += loopDuration;
    }
  }

  async start(): Promise<void> {
    this.ensureContext();
    if (!this.ctx || !this.masterGain) {
      return;
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.nextLoopStart = this.ctx.currentTime + 0.12;
      this.scheduleAhead();
      this.schedulerTimer = window.setInterval(() => this.scheduleAhead(), 1000);
    }

    this.setMuted(false);
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) {
      return;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : MASTER_VOLUME, now + 0.45);
  }

  getState(): { isPlaying: boolean; isMuted: boolean } {
    return { isPlaying: this.isPlaying, isMuted: this.isMuted };
  }

  dispose(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.isPlaying = false;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
