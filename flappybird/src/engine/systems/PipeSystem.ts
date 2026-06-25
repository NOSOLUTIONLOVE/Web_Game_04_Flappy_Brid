/**
 * PipeSystem - 水管生成 + 移动 + 计分
 *
 * 设计要点：
 * - 维护水管列表（pipes: Pipe[]）
 * - 定时生成（spawnTimer 累积到 spawnInterval 时新增一对）
 * - 批量移动 + 越界清理
 * - 计分判定：鸟通过 gap 中心 x 时 scored = true，调用 onScore 回调
 * - 支持难度递增（动态 spawnInterval / pipeSpeed）
 */

import { CONFIG } from '../../config';
import { Pipe } from '../entities/Pipe';
import { getPipeInterval, getPipeSpeed } from '../../config/difficulty';
import type { Difficulty } from '../../config';

export class PipeSystem {
  /** 当前所有水管 */
  public pipes: Pipe[] = [];

  /** 距离下次生成的时间（秒） */
  private spawnTimer: number = 0;

  /** 当前生成间隔（秒），动态变化 */
  private currentInterval: number;

  /** 是否还未生成过水管（首根用更短间隔） */
  private isFirstSpawn: boolean = true;

  /** 当前水管速度（px/s） */
  private currentSpeed: number;

  /** 当前难度 */
  private difficulty: Difficulty;

  /** 下一个新水管的初始 x（屏幕外右侧） */
  private readonly initialX: number = CONFIG.CANVAS.WIDTH + 50;

  /** 首次生成间隔（秒） */
  private readonly FIRST_SPAWN_INTERVAL = 0.5;

  constructor(difficulty: Difficulty = 'classic') {
    this.difficulty = difficulty;
    this.currentSpeed = getPipeSpeed(0, difficulty);
    this.currentInterval = this.FIRST_SPAWN_INTERVAL;
  }

  /**
   * 重置到初始状态
   */
  reset(): void {
    this.pipes = [];
    this.spawnTimer = 0;
    this.isFirstSpawn = true;
    this.currentInterval = this.FIRST_SPAWN_INTERVAL;
    this.currentSpeed = getPipeSpeed(0, this.difficulty);
  }

  /**
   * 设置难度（开始新局时调用）
   */
  setDifficulty(difficulty: Difficulty): void {
    this.difficulty = difficulty;
    this.currentSpeed = getPipeSpeed(0, difficulty);
  }

  /**
   * 更新水管（移动 + 生成 + 计分 + 清理）
   * @param dt 时间步长（秒）
   * @param score 当前分数（用于计算难度）
   * @param birdX 鸟的 x 位置（用于计分判定）
   * @param onScore 计分回调
   */
  update(dt: number, score: number, birdX: number, onScore?: (pipe: Pipe) => void): void {
    // 更新当前速度
    this.currentSpeed = getPipeSpeed(score, this.difficulty);

    // 移动所有水管
    for (const pipe of this.pipes) {
      pipe.move(dt, this.currentSpeed);

      // 计分判定：鸟通过水管 x 范围时
      if (!pipe.scored && birdX > pipe.x + CONFIG.PIPE.WIDTH) {
        pipe.markScored();
        onScore?.(pipe);
      }
    }

    // 清理越界水管（就地删除，零分配）
    for (let i = this.pipes.length - 1; i >= 0; i--) {
      if (this.pipes[i].isOffscreen()) {
        this.pipes.splice(i, 1);
      }
    }

    // 生成新水管
    this.spawnTimer += dt;

    // 第一次生成后，动态更新间隔
    if (!this.isFirstSpawn) {
      this.currentInterval = getPipeInterval(score, this.difficulty);
    }

    if (this.spawnTimer >= this.currentInterval) {
      this.spawnTimer = 0;
      this.spawn();

      // 第一次生成后，使用动态间隔
      if (this.isFirstSpawn) {
        this.isFirstSpawn = false;
        this.currentInterval = getPipeInterval(score, this.difficulty);
      }
    }
  }

  /**
   * 生成一对水管
   */
  spawn(): void {
    const gapY = Pipe.randomGapY();
    this.pipes.push(new Pipe(this.initialX, gapY));
  }

  /** 当前水管数量 */
  get count(): number {
    return this.pipes.length;
  }

  /** 当前水管速度 */
  get speed(): number {
    return this.currentSpeed;
  }
}
