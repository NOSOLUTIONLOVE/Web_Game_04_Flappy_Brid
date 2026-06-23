/**
 * Flappy Bird Web - 全局配置（v2.0）
 *
 * 所有可调参数集中在此处，单一数据源原则
 * 含 Zod schema 用于运行时校验
 *
 * 物理参数 100% 匹配 PRD-04 §3.2：
 * - 重力 1200 px/s²
 * - 跳跃冲量 -400 px/s
 * - 最大下落 600 px/s
 * - 水管横向速度 200 px/s
 * - 水管间距 220 px（gapHeight）
 * - 水管生成间隔 1.7 秒
 * - 鸟旋转 -25°（上升）→ 90°（下落）
 */

import { z } from 'zod';

/**
 * Zod schema - 用于校验配置
 */
export const gameConfigSchema = z.object({
  canvas: z.object({
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    groundHeight: z.number().int().positive(),
  }),
  physics: z.object({
    gravity: z.number().positive(),
    jumpVelocity: z.number().negative(),
    maxFallSpeed: z.number().positive(),
  }),
  pipe: z.object({
    width: z.number().int().positive(),
    gapHeight: z.number().int().positive(),
    speed: z.number().positive(),
    spawnInterval: z.number().positive(),
    marginTop: z.number().int().nonnegative(),
    marginBottom: z.number().int().nonnegative(),
  }),
  bird: z.object({
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    startX: z.number().int().positive(),
    startY: z.number().int().positive(),
    rotationMin: z.number(),
    rotationMax: z.number(),
    wingFps: z.number().positive(),
    flapFlashMs: z.number().int().positive(),
  }),
  difficulty: z.object({
    intervalDecreasePerScore: z.number().positive(),
    intervalMin: z.number().positive(),
    intervalMax: z.number().positive(),
    speedIncreasePerScore: z.number().positive(),
    speedMax: z.number().positive(),
  }),
  touch: z.object({
    debounceMs: z.number().int().nonnegative(),
  }),
});

export type GameConfig = z.infer<typeof gameConfigSchema>;

/**
 * 游戏阶段
 */
export type GamePhase = 'menu' | 'playing' | 'paused' | 'over';

/**
 * 主题 ID
 */
export type ThemeId = 'day' | 'dusk' | 'night';

/**
 * 皮肤 ID
 */
export type BirdSkin = 'bird' | 'bat' | 'paper-plane';

/**
 * 难度 ID
 */
export type Difficulty = 'easy' | 'classic' | 'hard';

/**
 * 坐标点
 */
export interface Point {
  x: number;
  y: number;
}

/**
 * 配置常量
 */
export const CONFIG = {
  CANVAS: {
    WIDTH: 400,
    HEIGHT: 600,
    GROUND_HEIGHT: 80,
  },

  PHYSICS: {
    GRAVITY: 1200, // px/s²
    JUMP_VELOCITY: -400, // px/s（向上）
    MAX_FALL_SPEED: 600, // px/s
  },

  PIPE: {
    WIDTH: 60,
    GAP_HEIGHT: 220, // PRD 间距
    SPEED: 200, // px/s
    SPAWN_INTERVAL: 1.7, // 秒
    MARGIN_TOP: 60, // 距画布顶部最小距离
    MARGIN_BOTTOM: 80, // 距地面最小距离（= 地面高）
  },

  BIRD: {
    WIDTH: 34,
    HEIGHT: 24,
    START_X: 120,
    START_Y: 280,
    ROTATION_MIN: -25, // 上升时
    ROTATION_MAX: 90, // 下落时
    WING_FPS: 8,
    FLAP_FLASH_MS: 50,
    // 碰撞盒（比视觉小一圈，给玩家"宽容碰撞"）
    HITBOX: { x: -12, y: -12, w: 24, h: 24 },
  },

  DIFFICULTY: {
    INTERVAL_DECREASE_PER_SCORE: 0.05, // 每 10 分 -5%（每分 -0.5%）
    INTERVAL_MIN: 1.0 as number,
    INTERVAL_MAX: 1.7 as number,
    SPEED_INCREASE_PER_SCORE: 0.02, // 每 10 分 +5%（每分 +0.5%）
    SPEED_MAX: 320 as number,
  },

  TOUCH: {
    DEBOUNCE_MS: 200, // 防双击
  },

  STORAGE_KEY: 'flappybird:highscore',
  STORE_KEY: 'flappybird:store',
} as const;
