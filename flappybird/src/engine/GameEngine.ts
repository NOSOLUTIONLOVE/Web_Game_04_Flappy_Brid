/**
 * GameEngine - 游戏主循环 + 状态机（v2.0，框架无关）
 *
 * 状态机：
 *   menu ──Space/开始──▶ playing ──P──▶ paused ──P──▶ playing
 *                          │                                │
 *                          └─撞管/撞地/撞天花板─▶ over ──Space/重开──▶ playing
 *
 * 设计要点：
 * - 60Hz 固定时间步长主循环（accumulator 模式）
 * - 不依赖 React / DOM（除 canvas），通过 callbacks 通知外部
 * - 死亡时自动保存最高分到 localStorage
 * - 主题/皮肤/难度切换即时生效
 */

import { CONFIG, type GamePhase, type ThemeId, type BirdSkin, type Difficulty } from '../config';
import { Bird } from './entities/Bird';
import { Background } from './entities/Background';
import { Ground } from './entities/Ground';
import { Renderer } from './Renderer';
import { Input, type InputCallbacks } from './Input';
import { CollisionSystem } from './systems/CollisionSystem';
import { PipeSystem } from './systems/PipeSystem';
import { ScoreSystem } from './systems/ScoreSystem';
import { AudioSystem } from '../lib/audio';
import { getTheme } from './themes/themes';
import { getSkin } from './skins/skins';
import { storage } from '../lib/storage';

/**
 * 引擎回调 - 桥接 UI 层（Zustand store）
 */
export interface GameEngineCallbacks {
  /** 阶段变化时通知 */
  onPhaseChange: (phase: GamePhase) => void;
  /** 分数变化时通知（score, highScore, isNewRecord） */
  onScoreChange: (score: number, highScore: number, isNewRecord: boolean) => void;
}

export interface GameEngineOptions {
  canvas: HTMLCanvasElement;
  callbacks: GameEngineCallbacks;
  initialTheme?: ThemeId;
  initialSkin?: BirdSkin;
  initialDifficulty?: Difficulty;
}

export class GameEngine {
  // ============ 状态 ============
  private phase: GamePhase = 'menu';
  private rafId = 0;
  private lastTime = 0;
  private accumulator = 0;

  /** 固定逻辑更新间隔（毫秒） */
  private readonly LOGIC_STEP = 1000 / 60; // 60Hz

  /** 闪烁/抖动定时器（秒） */
  private flashTimer = 0;
  private shakeTimer = 0;
  private readonly FLASH_DURATION = 0.3;
  private readonly SHAKE_DURATION = 0.2;
  private readonly SHAKE_INTENSITY = 6;

  /** 分数放大动效剩余时间（秒） - 得分时触发，render 中衰减 */
  private scoreFlashTimer = 0;
  private readonly SCORE_FLASH_DURATION = 0.3;

  // ============ 实体 ============
  private bird: Bird;
  private background: Background;
  private ground: Ground;

  // ============ 子系统 ============
  private pipeSystem: PipeSystem;
  private collision: CollisionSystem;
  private score: ScoreSystem;
  private audio: AudioSystem;
  private renderer: Renderer;
  private input: Input;

  // ============ 视觉配置 ============
  private themeId: ThemeId;
  private skin: BirdSkin;

  // ============ 持久化 ============
  private savedBest: number;

  // ============ 外部回调 ============
  private callbacks: GameEngineCallbacks;

  constructor(options: GameEngineOptions) {
    const { canvas, callbacks, initialTheme, initialSkin, initialDifficulty } = options;
    this.callbacks = callbacks;

    this.themeId = initialTheme ?? 'day';
    this.skin = initialSkin ?? 'bird';

    this.savedBest = storage.get<number>(CONFIG.STORAGE_KEY, 0);

    // 实例化子系统
    this.renderer = new Renderer(canvas);
    this.input = new Input();
    this.bird = new Bird(this.skin);
    this.background = new Background();
    this.ground = new Ground();
    this.collision = new CollisionSystem();
    this.audio = new AudioSystem();

    const initialDiff = initialDifficulty ?? 'classic';
    this.pipeSystem = new PipeSystem(initialDiff);
    this.pipeSystem.setDifficulty(initialDiff);

    // 计分系统：分数变化时通过回调通知外部
    this.score = new ScoreSystem(({ score, best, isNewRecord }) => {
      this.callbacks.onScoreChange(score, best, isNewRecord);
    }, this.savedBest);

    // 绑定输入回调
    const inputCallbacks: InputCallbacks = {
      onFlap: () => this.handleFlap(),
      onPause: () => this.togglePause(),
      onConfirm: () => {
        if (this.phase === 'menu' || this.phase === 'over') {
          this.startGame();
        } else if (this.phase === 'playing') {
          this.bird.flap();
        }
      },
      onReset: () => {
        if (this.phase === 'playing' || this.phase === 'over' || this.phase === 'paused') {
          this.startGame();
        }
      },
      onToggleMute: () => {
        const enabled = this.audio.toggle();
        console.info(enabled ? '🔊 音效已开启' : '🔇 音效已关闭');
      },
    };
    this.input.bind(inputCallbacks, canvas);

    // 初始化背景主题
    this.background.applyTheme(getTheme(this.themeId));
  }

  // ============ 生命周期 ============

  public start(): void {
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  public stop(): void {
    cancelAnimationFrame(this.rafId);
    this.input.unbind();
  }

  // ============ 主循环 ============

  private loop(timestamp: number): void {
    const delta = timestamp - this.lastTime;
    this.lastTime = timestamp;

    const clampedDelta = Math.min(delta, 100); // 防止标签页切换后大跳跃
    this.accumulator += clampedDelta;

    while (this.accumulator >= this.LOGIC_STEP) {
      this.update(this.LOGIC_STEP / 1000); // 转为秒
      this.accumulator -= this.LOGIC_STEP;
    }

    this.render();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  /** 逻辑更新（60Hz） */
  private update(dt: number): void {
    if (this.phase !== 'playing') return;

    // 1. 鸟物理
    this.bird.update(dt);

    // 2. 鸟 y 限制（防止飞出顶部导致画面异常）
    this.bird.clampY();

    // 3. 背景视差
    this.background.update(dt, this.pipeSystem.speed);

    // 4. 地面滚动（不随难度加速）
    this.ground.update(dt);

    // 5. 水管（生成 + 移动 + 计分 + 清理）
    this.pipeSystem.update(dt, this.score.score, this.bird.x, () => {
      this.score.add(1);
      this.audio.playScore();
      this.scoreFlashTimer = this.SCORE_FLASH_DURATION;
    });

    // 6. 碰撞检测
    const hit = this.collision.checkAll(this.bird, this.pipeSystem.pipes);
    if (hit) {
      this.bird.die();
      this.gameOver();
    }
  }

  /** 渲染（每帧） */
  private render(): void {
    const theme = getTheme(this.themeId);
    const skinObj = getSkin(this.skin);

    // 计算抖动偏移
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - 1 / 60);
      const intensity = this.shakeTimer / this.SHAKE_DURATION;
      shakeX = (Math.random() - 0.5) * 2 * this.SHAKE_INTENSITY * intensity;
      shakeY = (Math.random() - 0.5) * 2 * this.SHAKE_INTENSITY * intensity;
    }

    this.renderer.clear(theme, shakeX, shakeY);
    this.renderer.drawBackground(this.background, theme, shakeX, shakeY);
    this.renderer.drawPipes(this.pipeSystem.pipes, theme, shakeX, shakeY);
    this.renderer.drawBird(this.bird, skinObj, shakeX, shakeY);
    this.renderer.drawGround(this.ground, theme, shakeX, shakeY);

    if (this.phase === 'playing' || this.phase === 'paused') {
      // 分数放大动效：在 render 中衰减（与 flashTimer/shakeTimer 一致）
      // 暂停态下 rAF 停止（见 togglePause），动效自动冻结
      let scoreFlashProgress = 0;
      if (this.scoreFlashTimer > 0) {
        this.scoreFlashTimer = Math.max(0, this.scoreFlashTimer - 1 / 60);
        scoreFlashProgress = this.scoreFlashTimer / this.SCORE_FLASH_DURATION;
      }
      this.renderer.drawScore(this.score.score, shakeX, shakeY, scoreFlashProgress);
    }

    // 闪烁特效
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - 1 / 60);
      const alpha = this.flashTimer / this.FLASH_DURATION;
      this.renderer.drawFlash(alpha, shakeX, shakeY);
    }
  }

  // ============ 输入处理 ============

  private handleFlap(): void {
    if (this.phase === 'playing') {
      this.bird.flap();
      this.audio.playFlap();
    } else if (this.phase === 'menu' || this.phase === 'over') {
      this.startGame();
    }
  }

  // ============ 状态切换 ============

  /** 开始新游戏（从 menu 或 over 进入 playing） */
  public startGame(): void {
    this.bird.reset();
    this.background.reset();
    this.ground.reset();
    this.pipeSystem.reset();
    this.score.reset();
    this.flashTimer = 0;
    this.shakeTimer = 0;
    this.scoreFlashTimer = 0;
    this.setPhase('playing');
    this.audio.playSwoosh();
  }

  /** 暂停 / 继续 */
  public togglePause(): void {
    if (this.phase === 'playing') {
      this.setPhase('paused');
      this.audio.playSwoosh();
      // 暂停时停止 rAF 循环节能（menu/over 态仍持续运行背景动画）
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    } else if (this.phase === 'paused') {
      this.setPhase('playing');
      this.audio.playSwoosh();
      // 重置时间基准，避免 accumulator 大跳
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  }

  /** 回主菜单 */
  public backToMenu(): void {
    this.setPhase('menu');
  }

  /** 游戏结束 */
  private gameOver(): void {
    if (this.phase !== 'playing') return;

    this.audio.playHit();
    this.flashTimer = this.FLASH_DURATION;
    this.shakeTimer = this.SHAKE_DURATION;
    this.setPhase('over');

    // 破纪录则持久化
    if (this.score.score > this.savedBest) {
      this.savedBest = this.score.score;
      storage.set(CONFIG.STORAGE_KEY, this.savedBest);
      this.score.setBest(this.savedBest);
    }

    // 死亡音
    this.audio.playDie();
  }

  private setPhase(p: GamePhase): void {
    this.phase = p;
    this.callbacks.onPhaseChange(p);
  }

  // ============ 视觉配置切换 ============

  /** 切换主题 */
  public applyTheme(themeId: ThemeId): void {
    this.themeId = themeId;
    this.background.applyTheme(getTheme(themeId));
  }

  /** 切换皮肤 */
  public applySkin(skin: BirdSkin): void {
    this.skin = skin;
    this.bird.skin = skin;
  }

  /** 切换难度 */
  public setDifficulty(difficulty: Difficulty): void {
    this.pipeSystem.setDifficulty(difficulty);
  }

  // ============ 访问器（供 UI 使用）============

  /** 获取当前阶段（供调试） */
  public getPhase(): GamePhase {
    return this.phase;
  }

  /** 获取音效系统（供 UI 控制静音） */
  public getAudio(): AudioSystem {
    return this.audio;
  }

  /** 获取当前主题 */
  public getThemeId(): ThemeId {
    return this.themeId;
  }

  /** 获取当前皮肤 */
  public getSkin(): BirdSkin {
    return this.skin;
  }

  /** @internal 仅供测试触发计分动效 */
  public __triggerScoreFlashForTest(): void {
    this.scoreFlashTimer = this.SCORE_FLASH_DURATION;
  }
}
