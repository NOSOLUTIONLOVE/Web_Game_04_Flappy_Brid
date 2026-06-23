/**
 * CollisionSystem - 碰撞检测
 *
 * 设计要点：
 * - 纯函数设计，无状态
 * - AABB 碰撞：鸟 vs 水管（上/下）/ 鸟 vs 地面 / 鸟 vs 天花板
 * - 鸟使用"宽容碰撞盒"（BIRD.HITBOX），比视觉小一圈
 */

import { CONFIG } from '../../config';
import type { Bird } from '../entities/Bird';
import type { Pipe } from '../entities/Pipe';

export interface AABB {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** AABB 矩形相交判定 */
export function intersects(a: AABB, b: AABB): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class CollisionSystem {
  /** 地面顶部 y 坐标 */
  private readonly groundY: number;

  constructor(groundY: number = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT) {
    this.groundY = groundY;
  }

  /**
   * 鸟与地面碰撞
   */
  checkGround(bird: Bird): boolean {
    return bird.isHitGround(this.groundY);
  }

  /**
   * 鸟与天花板碰撞
   */
  checkCeiling(bird: Bird): boolean {
    return bird.isHitCeiling();
  }

  /**
   * 鸟与单个水管的碰撞（上管 + 下管）
   */
  checkPipe(bird: Bird, pipe: Pipe): boolean {
    const birdBox = bird.getHitbox();
    const topBox = pipe.getTopBox();
    const botBox = pipe.getBottomBox();
    return intersects(birdBox, topBox) || intersects(birdBox, botBox);
  }

  /**
   * 鸟与任意水管的碰撞
   */
  checkPipes(bird: Bird, pipes: Pipe[]): boolean {
    for (const pipe of pipes) {
      // 性能优化：只检测 x 范围在鸟 ± 60px 内（即 ±1 根水管宽）
      if (Math.abs(pipe.x - bird.x) > CONFIG.PIPE.WIDTH * 1.5) continue;
      if (this.checkPipe(bird, pipe)) return true;
    }
    return false;
  }

  /**
   * 综合碰撞检测（地面 + 天花板 + 所有水管）
   * @returns 碰撞原因（'ground' / 'ceiling' / 'pipe' / null）
   */
  checkAll(bird: Bird, pipes: Pipe[]): 'ground' | 'ceiling' | 'pipe' | null {
    if (this.checkGround(bird)) return 'ground';
    if (this.checkCeiling(bird)) return 'ceiling';
    if (this.checkPipes(bird, pipes)) return 'pipe';
    return null;
  }
}
