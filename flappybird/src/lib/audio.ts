/**
 * AudioSystem - 音效系统（Web Audio API 合成）
 *
 * 设计要点：
 * - 零素材：用 Oscillator + WhiteNoise 合成所有音效
 * - 懒加载 AudioContext（首次播放时才创建，避免浏览器策略警告）
 * - 浏览器策略要求 AudioContext 必须在用户交互后才能 resume
 * - 5 种音效：flap（跳跃）/ score（得分）/ hit（撞击）/ die（死亡）/ swoosh（UI 切换）
 */

type NoiseBuffer = AudioBuffer | null;

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private noiseBuffer: NoiseBuffer = null;
  private enabled = true;

  /** 获取或创建 AudioContext */
  private getCtx(): AudioContext {
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** 懒加载白噪声 buffer（用于 swoosh） */
  private getNoiseBuffer(): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const ctx = this.getCtx();
    const length = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /** 开关音效 */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /** 切换静音状态 */
  toggle(): boolean {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  /** 跳跃：短促上扬（200→600Hz，50ms，square） */
  playFlap(): void {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.05);

    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  /** 得分：清脆 bell（880Hz → 1320Hz，80ms，triangle + decay） */
  playScore(): void {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.08);

    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  /** 撞击：沉闷 thud（80Hz，200ms，sawtooth） */
  playHit(): void {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  /** 死亡：下行呜咽（200→50Hz，400ms，sawtooth + 滤波） */
  playDie(): void {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.4);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.exponentialRampToValueAtTime(200, t + 0.4);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  }

  /** UI 切换：白噪声 100ms（用于菜单/暂停/设置切换） */
  playSwoosh(): void {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    const t = ctx.currentTime;

    const source = ctx.createBufferSource();
    source.buffer = this.getNoiseBuffer();

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2000, t);
    filter.frequency.exponentialRampToValueAtTime(500, t + 0.1);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t);
    source.stop(t + 0.1);
  }
}
