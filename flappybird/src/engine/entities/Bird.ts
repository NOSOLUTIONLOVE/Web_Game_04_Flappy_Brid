/**
 * Bird 实体 - Flappy Bird 核心实体
 *
 * 设计要点：
 * - x 固定（CONFIG.BIRD.START_X），仅 y 受物理影响
 * - vy 垂直速度，重力向下，跳跃向上
 * - rotation 根据 vy 映射到 [-25°, 90°]
 * - wingFrame 翅膀 3 帧循环动画（8 FPS）
 * - flashTimer 跳跃瞬间缩放反馈
 * - 碰撞盒独立于视觉尺寸，给玩家"宽容碰撞"（BIRD.HITBOX）
 *
 * PRD-04 §3.2 物理参数 100% 匹配
 */

import { CONFIG, type BirdSkin } from '../../config';
import { mapRange, clamp } from '../../lib/utils';

export class Bird {
  /** 鸟的水平位置（固定） */
  public x: number;

  /** 鸟的垂直位置 */
  public y: number;

  /** 垂直速度（向下为正） */
  public vy: number;

  /** 旋转角度（弧度，最终绘制时 * 180 / Math.PI 转为度） */
  public rotation: number;

  /** 翅膀帧（0/1/2） */
  public wingFrame: 0 | 1 | 2;

  /** 翅膀动画累计时间（秒） */
  public wingAccum: number;

  /** 跳跃缩放反馈剩余时间（秒） */
  public flashTimer: number;

  /** 当前皮肤（仅用于渲染，物理无关） */
  public skin: BirdSkin;

  /** 是否已死亡 */
  public dead: boolean;

  constructor(skin: BirdSkin = 'bird') {
    this.skin = skin;
    this.x = CONFIG.BIRD.START_X;
    this.y = CONFIG.BIRD.START_Y;
    this.vy = 0;
    this.rotation = 0;
    this.wingFrame = 0;
    this.wingAccum = 0;
    this.flashTimer = 0;
    this.dead = false;
    this.reset();
  }

  /** 重置到初始状态 */
  reset(): void {
    this.x = CONFIG.BIRD.START_X;
    this.y = CONFIG.BIRD.START_Y;
    this.vy = 0;
    this.rotation = 0;
    this.wingFrame = 0;
    this.wingAccum = 0;
    this.flashTimer = 0;
    this.dead = false;
  }

  /**
   * 跳跃 - 设置向上初速度 + 触发缩放反馈
   */
  flap(): void {
    if (this.dead) return;
    this.vy = CONFIG.PHYSICS.JUMP_VELOCITY;
    this.wingFrame = 1; // 跳跃时翅膀下压
    this.flashTimer = CONFIG.BIRD.FLAP_FLASH_MS / 1000; // 50ms
  }

  /**
   * 应用物理：重力 + 速度积分 + 旋转映射 + 翅膀动画 + 缩放反馈
   * @param dt 时间步长（秒）
   */
  update(dt: number): void {
    if (this.dead) return;

    // 重力积分
    this.vy += CONFIG.PHYSICS.GRAVITY * dt;
    // 限制最大下落速度
    this.vy = Math.min(this.vy, CONFIG.PHYSICS.MAX_FALL_SPEED);
    // 位置更新
    this.y += this.vy * dt;

    // 旋转：vy 映射到 [-25°, 90°]
    // vy = JUMP_VELOCITY (-400) → -25°
    // vy = MAX_FALL_SPEED (600)  → 90°
    this.rotation = mapRange(
      this.vy,
      CONFIG.PHYSICS.JUMP_VELOCITY,
      CONFIG.PHYSICS.MAX_FALL_SPEED,
      CONFIG.BIRD.ROTATION_MIN,
      CONFIG.BIRD.ROTATION_MAX
    );

    // 翅膀动画：8 FPS 循环
    this.wingAccum += dt;
    const wingInterval = 1 / CONFIG.BIRD.WING_FPS;
    if (this.wingAccum >= wingInterval) {
      this.wingAccum -= wingInterval;
      this.wingFrame = ((this.wingFrame + 1) % 3) as 0 | 1 | 2;
    }

    // 缩放反馈倒计时
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }
  }

  /**
   * 当前缩放系数（1.0 = 默认，1.15 = 跳跃瞬间放大）
   */
  getScale(): number {
    if (this.flashTimer > 0) {
      // 跳跃时放大 15%，线性过渡回 1.0
      const t = this.flashTimer / (CONFIG.BIRD.FLAP_FLASH_MS / 1000);
      return 1 + 0.15 * t;
    }
    return 1;
  }

  /**
   * 获取 AABB 碰撞盒（世界坐标）
   */
  getHitbox(): { x: number; y: number; w: number; h: number } {
    return {
      x: this.x + CONFIG.BIRD.HITBOX.x,
      y: this.y + CONFIG.BIRD.HITBOX.y,
      w: CONFIG.BIRD.HITBOX.w,
      h: CONFIG.BIRD.HITBOX.h,
    };
  }

  /**
   * 标记死亡
   */
  die(): void {
    this.dead = true;
    this.vy = 0;
  }

  /**
   * 是否撞到地面（y + h/2 >= 地面顶部）
   */
  isHitGround(groundY: number): boolean {
    return this.y + CONFIG.BIRD.HITBOX.h / 2 >= groundY;
  }

  /**
   * 是否撞到天花板（y - h/2 <= 0）
   */
  isHitCeiling(): boolean {
    return this.y - CONFIG.BIRD.HITBOX.h / 2 <= 0;
  }

  /** 限制 y 在合法范围内（0 ~ HEIGHT - GROUND_HEIGHT） */
  clampY(): void {
    const min = CONFIG.BIRD.HITBOX.h / 2;
    const max = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT - CONFIG.BIRD.HITBOX.h / 2;
    this.y = clamp(this.y, min, max);
  }
}
