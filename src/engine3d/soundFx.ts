// Zero-asset Web Audio API synthesizer giving each scene (11-50) its own tactile sound cue!
class SceneSoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType,
    vol = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.02, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  public playBookClose(): void {
    if (this.muted) return;
    // Soft leather cover settle + crisp brass clasp click
    this.tone(135, 58, 0.24, 'triangle', 0.085);
    this.tone(1280, 920, 0.08, 'sine', 0.06, 0.12);
    this.tone(1760, 1520, 0.09, 'triangle', 0.045, 0.15);
  }

  public playBookOpen(): void {
    if (this.muted) return;
    // Gold latch lift + fluttering parchment rustle
    this.tone(880, 1320, 0.12, 'sine', 0.055);
    this.tone(320, 540, 0.24, 'triangle', 0.045, 0.06);
    this.tone(528, 660, 0.36, 'sine', 0.045, 0.14);
  }

  public playForScene(sceneId: number, step = 0): void {
    if (this.muted) return;
    const pent = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
    const p = pent[step % pent.length];

    switch (sceneId) {
      case 1: // Wave Temple bronze bell + cascading wave chime
        this.tone(528, 524, 0.72, 'sine', 0.085);
        this.tone(792, 786, 0.56, 'triangle', 0.04, 0.04);
        this.tone(p * 2, p * 2.01, 0.34, 'sine', 0.035, 0.12);
        break;
      case 2: // Neo Kyoto neon synth pluck + misty raindrop ping
        this.tone(p * 1.5, p * 1.49, 0.34, 'triangle', 0.065);
        this.tone(1174, 1568, 0.14, 'sine', 0.05, 0.06);
        this.tone(p * 0.75, p * 0.74, 0.42, 'sine', 0.04, 0.1);
        break;
      case 3: // Castle Siege war drum thump + bronze iron clang
        this.tone(128, 52, 0.32, 'triangle', 0.11);
        this.tone(860, 620, 0.34, 'sawtooth', 0.032, 0.03);
        this.tone(1290, 980, 0.28, 'sine', 0.05, 0.04);
        break;
      case 11: // Observatory clockwork ticks
        this.tone(1120, 980, 0.06, 'triangle', 0.07);
        this.tone(1480, 1280, 0.05, 'sine', 0.05, 0.07);
        break;
      case 12: // Candy bakery pop
        this.tone(240, 740, 0.14, 'sine', 0.09);
        this.tone(880, 520, 0.09, 'triangle', 0.05, 0.08);
        break;
      case 13: // Library rustle chime
        this.tone(420, 620, 0.18, 'sine', 0.04);
        this.tone(540, 780, 0.22, 'triangle', 0.03, 0.06);
        break;
      case 14: // Train whistle
        this.tone(330, 325, 0.42, 'sawtooth', 0.03);
        this.tone(392, 386, 0.42, 'triangle', 0.045);
        break;
      case 15: // Mirror glass ping
        this.tone(1320, 1300, 0.35, 'sine', 0.06);
        this.tone(1980, 1950, 0.25, 'sine', 0.035, 0.04);
        break;
      case 16: // Porcelain teacup clink
        this.tone(1680, 1650, 0.16, 'sine', 0.06);
        this.tone(2420, 2380, 0.12, 'sine', 0.04, 0.05);
        break;
      case 17: // Anvil clang
        this.tone(920, 680, 0.38, 'square', 0.04);
        this.tone(1480, 1180, 0.32, 'triangle', 0.055);
        break;
      case 18: // Origami snap
        this.tone(760, 280, 0.07, 'triangle', 0.07);
        this.tone(p * 1.5, p * 1.5, 0.24, 'sine', 0.04, 0.05);
        break;
      case 19: // Mushroom bass bloop
        this.tone(150, 360, 0.18, 'sine', 0.1);
        break;
      case 20: // Inverted thunder
        this.tone(140, 42, 0.55, 'sawtooth', 0.06);
        this.tone(95, 34, 0.48, 'triangle', 0.08, 0.05);
        break;
      case 21: // Rubber duck squeak!
        this.tone(680, 1280, 0.09, 'triangle', 0.09);
        this.tone(1280, 720, 0.11, 'sine', 0.08, 0.08);
        break;
      case 22: // Singing cactus marimba
        this.tone(p * 1.5, p * 1.48, 0.22, 'triangle', 0.08);
        this.tone(p * 2, p * 1.98, 0.16, 'sine', 0.04, 0.08);
        break;
      case 23: // Moon well crank
        this.tone(260, 220, 0.07, 'square', 0.03);
        this.tone(310, 250, 0.07, 'square', 0.03, 0.09);
        this.tone(660, 650, 0.35, 'sine', 0.045, 0.16);
        break;
      case 24: // Cloud lighthouse foghorn
        this.tone(110, 108, 0.55, 'triangle', 0.075);
        this.tone(165, 162, 0.55, 'sine', 0.045);
        break;
      case 25: // Bonsai wind chime
        this.tone(1046, 1040, 0.42, 'sine', 0.045);
        this.tone(1318, 1310, 0.36, 'sine', 0.035, 0.09);
        this.tone(1568, 1560, 0.32, 'sine', 0.03, 0.18);
        break;
      case 26: // 8-bit arcade coin blip!
        this.tone(988, 988, 0.08, 'square', 0.055);
        this.tone(1319, 1319, 0.22, 'square', 0.055, 0.075);
        break;
      case 27: // Honeycomb warm buzz chord
        this.tone(220, 224, 0.3, 'sawtooth', 0.025);
        this.tone(277, 281, 0.3, 'triangle', 0.035);
        break;
      case 28: // Crystal organ chord
        this.tone(p, p, 0.58, 'triangle', 0.055);
        this.tone(p * 1.25, p * 1.25, 0.55, 'sine', 0.04);
        this.tone(p * 1.5, p * 1.5, 0.52, 'sine', 0.035);
        break;
      case 29: // Paper boat breeze whoosh
        this.tone(280, 520, 0.22, 'sine', 0.04);
        break;
      case 30: // Pocket watch tick-tock bell
        this.tone(880, 880, 0.06, 'triangle', 0.06);
        this.tone(660, 660, 0.16, 'sine', 0.06, 0.14);
        break;
      case 31: // Bamboo shutter clack
        this.tone(520, 240, 0.06, 'square', 0.04);
        this.tone(440, 200, 0.06, 'square', 0.035, 0.08);
        break;
      case 32: // Fizzy soap bubble pop
        this.tone(360, 920, 0.08, 'sine', 0.07);
        this.tone(520, 1180, 0.07, 'sine', 0.05, 0.08);
        break;
      case 33: // Amber crystal bell
        this.tone(523 + (step % 5) * 90, 520 + (step % 5) * 90, 0.48, 'sine', 0.06);
        break;
      case 34: // Kite sail snap
        this.tone(420, 180, 0.11, 'triangle', 0.07);
        this.tone(340, 680, 0.15, 'sine', 0.035, 0.06);
        break;
      case 35: // Vinyl scratch + warm chord
        this.tone(560, 180, 0.09, 'sawtooth', 0.035);
        this.tone(262, 262, 0.35, 'triangle', 0.05, 0.1);
        this.tone(330, 330, 0.35, 'sine', 0.04, 0.1);
        break;
      case 36: // Pigeon gavel tap + coo
        this.tone(220, 95, 0.08, 'triangle', 0.09);
        this.tone(460, 380, 0.18, 'sine', 0.045, 0.1);
        break;
      case 37: // Prism harp arpeggio
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.28, 'sine', 0.04, i * 0.06));
        break;
      case 38: // Moon cheese spring twang
        this.tone(180, 460, 0.24, 'triangle', 0.075);
        this.tone(460, 290, 0.18, 'sine', 0.05, 0.12);
        break;
      case 39: // Stained glass chime
        this.tone(880, 872, 0.38, 'sine', 0.05);
        this.tone(1760, 1740, 0.28, 'sine', 0.025, 0.04);
        break;
      case 40: // Festival drum tap
        this.tone(160, 68, 0.22, 'triangle', 0.11);
        break;
      case 41: // Magnetic hum
        this.tone(130, 195, 0.32, 'sawtooth', 0.03);
        this.tone(195, 130, 0.32, 'sine', 0.05, 0.04);
        break;
      case 42: // Xylophone run
        [523, 587, 659, 784].forEach((f, i) => this.tone(f, f * 0.99, 0.14, 'triangle', 0.055, i * 0.055));
        break;
      case 43: // Heavy chess stone slide
        this.tone(110, 82, 0.28, 'sawtooth', 0.04);
        break;
      case 44: // Glowworm water plip
        this.tone(520, 980, 0.09, 'sine', 0.06);
        break;
      case 45: // Butterfly flutter tick
        this.tone(980, 1220, 0.05, 'triangle', 0.04);
        this.tone(1220, 980, 0.05, 'triangle', 0.04, 0.07);
        break;
      case 46: // Ping-pong tok!
        this.tone(860, 560, 0.055, 'triangle', 0.09);
        break;
      case 47: // Labyrinth stone click
        this.tone(320, 160, 0.09, 'square', 0.04);
        break;
      case 48: // Firefly mail brass ding
        this.tone(1174, 1170, 0.32, 'sine', 0.06);
        break;
      case 49: // Drive-in cosmic synth swell
        this.tone(220, 330, 0.48, 'sine', 0.05);
        this.tone(330, 440, 0.48, 'triangle', 0.035, 0.08);
        break;
      case 50: // Accordion puff chord
        [262, 330, 392].forEach((f) => this.tone(f, f * 1.01, 0.38, 'sawtooth', 0.02));
        break;
      default:
        break;
    }
  }
}

export const soundEngine = new SceneSoundEngine();
