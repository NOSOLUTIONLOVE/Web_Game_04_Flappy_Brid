import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * cn - 合并 Tailwind 类名工具
 * 结合 clsx（条件类名）+ tailwind-merge（去重冲突）
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * mapRange - 将一个值从一个范围线性映射到另一个范围
 *
 * 例：mapRange(0, [0, 100], [0, 1]) = 0；mapRange(50, [0, 100], [0, 1]) = 0.5
 * 鸟旋转映射：mapRange(vy, [JUMP_VELOCITY, MAX_FALL_SPEED], [-25, 90])
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  clamp = true
): number {
  const t = (value - inMin) / (inMax - inMin);
  const result = outMin + (outMax - outMin) * t;
  if (!clamp) return result;
  return Math.max(Math.min(result, Math.max(outMin, outMax)), Math.min(outMin, outMax));
}

/**
 * clamp - 限制数值在 [min, max] 范围内
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * randomInt - 生成 [min, max] 范围内的整数
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * randomRange - 生成 [min, max] 范围内的浮点数
 */
export function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}
