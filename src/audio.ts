export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private gainNode: GainNode | null = null;
  private lfoNode: OscillatorNode | null = null;
  private isPlaying: boolean = false;

  public init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
  }

  public play(weatherId: number) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.stop(); // Clear any existing

    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0; // Start at 0 for fade in
    this.gainNode.connect(this.ctx.destination);

    // Fade in
    this.gainNode.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 2);

    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);

    // Weather ID parsing
    const isRain = weatherId >= 200 && weatherId <= 599;
    const isWind = weatherId >= 701 && weatherId <= 781 && weatherId !== 711; // Fog/Mist/Squall etc
    const isClear = weatherId === 800;

    if (isRain) {
      // Pink-ish noise for rain
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.5;
      }
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 1000 + Math.random() * 500;
      this.filterNode.connect(this.gainNode);
    } else if (isWind || isClear) {
      // Brown-ish noise for wind/breeze
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; 
      }
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'bandpass';
      this.filterNode.frequency.value = isClear ? 300 : 600;
      this.filterNode.Q.value = 0.5;

      // Add LFO to sweep filter for wind howl effect
      this.lfoNode = this.ctx.createOscillator();
      this.lfoNode.type = 'sine';
      this.lfoNode.frequency.value = isClear ? 0.05 : 0.1; // Very slow sweep
      
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = isClear ? 100 : 400; // Sweep width
      this.lfoNode.connect(lfoGain);
      lfoGain.connect(this.filterNode.frequency);
      this.lfoNode.start();

      this.filterNode.connect(this.gainNode);
    } else {
      // Default to gentle white noise for other weathers
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.1;
      }
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 400;
      this.filterNode.connect(this.gainNode);
    }

    this.noiseNode = this.ctx.createBufferSource();
    this.noiseNode.buffer = buffer;
    this.noiseNode.loop = true;
    
    if (this.filterNode) {
      this.noiseNode.connect(this.filterNode);
    } else {
      this.noiseNode.connect(this.gainNode);
    }

    this.noiseNode.start();
    this.isPlaying = true;
  }

  public stop() {
    if (!this.isPlaying || !this.ctx) return;
    
    if (this.gainNode) {
      this.gainNode.gain.cancelScheduledValues(this.ctx.currentTime);
      this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, this.ctx.currentTime);
      this.gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1);
    }

    setTimeout(() => {
      if (this.noiseNode) {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
        this.noiseNode = null;
      }
      if (this.lfoNode) {
        this.lfoNode.stop();
        this.lfoNode.disconnect();
        this.lfoNode = null;
      }
      if (this.filterNode) {
        this.filterNode.disconnect();
        this.filterNode = null;
      }
      if (this.gainNode) {
        this.gainNode.disconnect();
        this.gainNode = null;
      }
    }, 1000);

    this.isPlaying = false;
  }

  public get isAudioPlaying() {
    return this.isPlaying;
  }
}

export const ambientEngine = new AmbientEngine();
