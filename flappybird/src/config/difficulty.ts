/**
 * 难度曲线 - 每 10 分加速 5%
 *
 * 公式：
 * - 生成间隔 interval = max(1.0, 1.7 - score/10 * 0.05)
 * - 水管速度 speed = min(320, 200 + score/10 * 12)
 *
 * 注：难度只在 score > 10 时开始递增（避免开局就加速）
 */

import { CONFIG, type Difficulty } from './index';

/**
 * 根据当前分数计算水管生成间隔（秒）
 */
export function getPipeInterval(score: number, difficulty: Difficulty = 'classic'): number {
  const base = CONFIG.PIPE.SPAWN_INTERVAL;
  let decrease = CONFIG.DIFFICULTY.INTERVAL_DECREASE_PER_SCORE;
  let min = CONFIG.DIFFICULTY.INTERVAL_MIN;

  // 难度系数
  if (difficulty === 'easy') {
    decrease *= 0.5; // 减缓
    min = 1.3;
  } else if (difficulty === 'hard') {
    decrease *= 1.5; // 加速
    min = 0.85;
  }

  if (score < 10) return base;
  const interval = base - (score / 10) * decrease;
  return Math.max(min, interval);
}

/**
 * 根据当前分数计算水管移动速度（px/s）
 */
export function getPipeSpeed(score: number, difficulty: Difficulty = 'classic'): number {
  const base = CONFIG.PIPE.SPEED;
  let increase = 0;
  let max = CONFIG.DIFFICULTY.SPEED_MAX;

  if (difficulty === 'easy') {
    increase = 0; // 简单模式不加速
    max = base;
  } else if (difficulty === 'hard') {
    increase = CONFIG.DIFFICULTY.SPEED_INCREASE_PER_SCORE * 1.5;
    max = CONFIG.DIFFICULTY.SPEED_MAX * 1.2;
  } else {
    increase = CONFIG.DIFFICULTY.SPEED_INCREASE_PER_SCORE;
  }

  if (score < 10) return base;
  const speed = base + (score / 10) * increase * 10;
  return Math.min(max, speed);
}
