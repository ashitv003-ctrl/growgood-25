/**
 * CENTRALIZED AUDIO MANAGER - GROWGOOD SOUND SYSTEM V1
 *
 * This service uses the web browser's native Web Audio API to synthesize high-fidelity,
 * playful, and responsive audio clips on the fly. This architecture ensures zero latency,
 * zero broken assets links, zero heavy bandwidth downloads, and full cross-browser support.
 */

// Define the valid sound event types
export type SoundEffectType = 
  | 'tap'               // Soft playful pop
  | 'success'           // Magical sparkle
  | 'reward'            // Treasure reward sound
  | 'adventure'         // Fantasy whoosh
  | 'premium_success'   // Epic magical achievement
  | 'avatar_creation';  // Magic transformation effect

class AudioManagerService {
  private audioContext: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private volume: number = 0.5; // Default volume (0.0 to 1.0)
  private storageKey = 'growgood_sound_effects_enabled';

  constructor() {
    // Load local storage preference. Default to true ('ON') if not set
    const savedPreference = localStorage.getItem(this.storageKey);
    if (savedPreference !== null) {
      this.soundEnabled = savedPreference === 'true';
    } else {
      this.soundEnabled = true;
      localStorage.setItem(this.storageKey, 'true');
    }
  }

  /**
   * Initializes or resumes the browser's AudioContext.
   * Browsers require a user interaction to start the audio context.
   */
  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.audioContext) {
      // Create new audio context support legacy naming
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioContext = new AudioCtxClass();
      }
    }

    // Auto resume if context is suspended by browser policy
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch((err) => {
        console.warn('AudioContext failed to resume:', err);
      });
    }

    return this.audioContext;
  }

  /**
   * Toggle sound effects setting
   */
  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    localStorage.setItem(this.storageKey, String(enabled));
  }

  /**
   * Returns current sound state (ON / OFF)
   */
  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  /**
   * Get/set master volume
   */
  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  /**
   * Triggers the corresponding sound effect
   */
  public play(type: SoundEffectType): void {
    if (!this.soundEnabled) return;

    const ctx = this.getContext();
    if (!ctx) return;

    try {
      switch (type) {
        case 'tap':
          this.synthesizeTap(ctx);
          break;
        case 'success':
          this.synthesizeSuccess(ctx);
          break;
        case 'reward':
          this.synthesizeReward(ctx);
          break;
        case 'adventure':
          this.synthesizeAdventure(ctx);
          break;
        case 'premium_success':
          this.synthesizePremiumSuccess(ctx);
          break;
        case 'avatar_creation':
          this.synthesizeAvatarCreation(ctx);
          break;
        default:
          console.warn(`Sound event of type "${type}" is not defined.`);
      }
    } catch (e) {
      console.error('Failed synthesizing sound effect:', e);
    }
  }

  // 1. BUTTON TAP SOUND: Soft playful pop
  private synthesizeTap(ctx: AudioContext): void {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    osc.type = 'triangle';
    // Fast frequency pitch sweep (low-ish jump)
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
    
    gainNode.gain.setValueAtTime(this.volume * 0.7, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    
    osc.start(now);
    osc.stop(now + 0.09);
  }

  // 2. SUCCESS SOUND: Magical sparkle
  private synthesizeSuccess(ctx: AudioContext): void {
    const now = ctx.currentTime;
    // Chime pitches to trigger sequentially
    const chimes = [784.00, 987.77, 1174.66, 1567.98]; // Sol-Si-Re-Sol major sweep
    
    chimes.forEach((freq, idx) => {
      const delay = idx * 0.05;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.4, now + delay + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.18);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    });
  }

  // 3. REWARD SOUND: Treasure reward sound
  private synthesizeReward(ctx: AudioContext): void {
    const now = ctx.currentTime;
    // Ascending warm golden notes: C5, E5, G5, C6 with long rich sustain
    const notes = [523.25, 659.25, 783.99, 1046.50];
    
    notes.forEach((freq, idx) => {
      const delay = idx * 0.07;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      // Warm blend of triangle and sine harmonics
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      // Give a slight frequency glide/vibrato for rich shimmer
      osc.frequency.linearRampToValueAtTime(freq + 5, now + delay + 0.2);
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, now + delay + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.35);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.4);
    });
  }

  // 4. ADVENTURE SOUND: Fantasy whoosh
  private synthesizeAdventure(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const duration = 0.5;

    // We simulate a wind/forest elemental portal swirl sweeps
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.type = 'sine';
    // Frequency starts deeper, sweep upward and then fall back elegantly
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(650, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(240, now + duration);

    gainNode.gain.setValueAtTime(0.01, now);
    gainNode.gain.linearRampToValueAtTime(this.volume * 0.6, now + 0.15);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.start(now);
    osc.stop(now + duration + 0.05);

    // Layer a quiet high chime shimmer
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    
    chimeOsc.type = 'triangle';
    chimeOsc.frequency.setValueAtTime(1200, now + 0.1);
    chimeOsc.frequency.exponentialRampToValueAtTime(1800, now + 0.3);

    chimeGain.gain.setValueAtTime(0, now);
    chimeGain.gain.linearRampToValueAtTime(this.volume * 0.25, now + 0.15);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    chimeOsc.start(now + 0.1);
    chimeOsc.stop(now + 0.5);
  }

  // 5. PREMIUM SUCCESS SOUND: Epic magical achievement
  private synthesizePremiumSuccess(ctx: AudioContext): void {
    const now = ctx.currentTime;
    
    // Play an epic, grand chord progression with rapid ascending scale chimes
    const chordBase = [261.63, 329.63, 392.00, 523.25]; // C major chord notes
    const highScale = [1046.50, 1174.66, 1318.51, 1567.98, 2093.00]; // sparkling high cascade

    // 1. Play deep triumphant base notes
    chordBase.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.type = 'sawtooth'; // rich full sound
      osc.frequency.setValueAtTime(freq, now);
      
      // Warm filter simulation through gain ducking
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.2, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
      
      osc.start(now);
      osc.stop(now + 0.9);
    });

    // 2. Play high sparkles
    highScale.forEach((freq, idx) => {
      const delay = idx * 0.08;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.35, now + delay + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.25);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.3);
    });
  }

  // 6. AVATAR CREATION SOUND: Magic transformation effect
  private synthesizeAvatarCreation(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const duration = 0.6;

    // Bubbling / Laser warp effect: sweeping pitch upward quickly while vibrating
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.type = 'sine';
    
    // Quick vibrato setting: sweep pitch rapidly up and down while sweeping upwards
    const startFreq = 200;
    const endFreq = 1400;
    const steps = 30;
    
    for (let i = 0; i <= steps; i++) {
      const timeFraction = i / steps;
      const targetTime = now + (timeFraction * duration);
      // Sweeping frequency upwards, layered with a rapid oscillating sine wave offset
      const sweepBase = startFreq + (endFreq - startFreq) * timeFraction;
      const vibrato = Math.sin(timeFraction * Math.PI * 18) * 85; 
      
      osc.frequency.setValueAtTime(sweepBase + vibrato, targetTime);
    }
    
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, now + 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.start(now);
    osc.stop(now + duration + 0.05);

    // Complementary crystal ring
    const sparkle = ctx.createOscillator();
    const sparkleGain = ctx.createGain();
    sparkle.connect(sparkleGain);
    sparkleGain.connect(ctx.destination);
    
    sparkle.type = 'triangle';
    sparkle.frequency.setValueAtTime(1600, now + 0.2);
    sparkleGain.gain.setValueAtTime(0, now);
    sparkleGain.gain.linearRampToValueAtTime(this.volume * 0.3, now + 0.25);
    sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    sparkle.start(now + 0.2);
    sparkle.stop(now + duration + 0.1);
  }
}

export const AudioManager = new AudioManagerService();
