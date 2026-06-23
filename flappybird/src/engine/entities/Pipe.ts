/**
 * Pipe 实体 - Flappy Bird 水管
 *
 * 设计要点：
 * - 一对上下水管（gapY 是间隙中心 y，gapHeight 是间隙高度）
 * - 横向移动：x 不断减小
 * - 越界判定：x + WIDTH < 0 时应清理
 * - 计分判定：鸟通过水管 x 时 scored = true（由 PipeSystem 处理）
 * - gapY 合法范围：[MARGIN_TOP + GAP/2, HEIGHT - GROUND_HEIGHT - MARGIN_BOTTOM - GAP/2]
 *
 * PRD-04 §3.2：
 * - 横向速度 200 px/s
 * - 间距 220 px（gapHeight）
 * - 宽度 60 px
 */

import { CONFIG } from '../../config';

export class Pipe {
  /** 水管左上角 x（移动时递减） */
  public x: number;

  /** 间隙中心 y */
  public gapY: number;

  /** 间隙高度（上下间距） */
  public gapHeight: number;

  /** 是否已计分（鸟通过后置 true） */
  public scored: boolean;

  constructor(x: number, gapY: number, gapHeight: number = CONFIG.PIPE.GAP_HEIGHT) {
    this.x = x;
    this.gapY = gapY;
    this.gapHeight = gapHeight;
    this.scored = false;
  }

  /**
   * 移动水管（向左）
   * @param dt 时间步长（秒）
   * @param speed 横向速度（px/s）
   */
  move(dt: number, speed: number = CONFIG.PIPE.SPEED): void {
    this.x -= speed * dt;
  }

  /**
   * 是否已完全离开屏幕（可清理）
   */
  isOffscreen(): boolean {
    return this.x + CONFIG.PIPE.WIDTH <= 0;
  }

  /**
   * 获取上管 AABB（从 0 到 gapY - gapHeight/2）
   */
  getTopBox(): { x: number; y: number; w: number; h: number } {
    const topH = this.gapY - this.gapHeight / 2;
    return { x: this.x, y: 0, w: CONFIG.PIPE.WIDTH, h: Math.max(0, topH) };
  }

  /**
   * 获取下管 AABB（从 gapY + gapHeight/2 到 HEIGHT - GROUND_HEIGHT）
   */
  getBottomBox(): { x: number; y: number; w: number; h: number } {
    const top = this.gapY + this.gapHeight / 2;
    const botH = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT - top;
    return { x: this.x, y: top, w: CONFIG.PIPE.WIDTH, h: Math.max(0, botH) };
  }

  /**
   * 标记为已计分
   */
  markScored(): void {
    this.scored = true;
  }

  /**
   * 生成一个合法的随机间隙中心 y
   * 范围：[MARGIN_TOP + GAP/2, HEIGHT - GROUND_HEIGHT - MARGIN_BOTTOM - GAP/2]
   */
  static randomGapY(): number {
    const min = CONFIG.PIPE.MARGIN_TOP + CONFIG.PIPE.GAP_HEIGHT / 2;
    const max =
      CONFIG.CANVAS.HEIGHT -
      CONFIG.CANVAS.GROUND_HEIGHT -
      CONFIG.PIPE.MARGIN_BOTTOM -
      CONFIG.PIPE.GAP_HEIGHT / 2;
    return min + Math.random() * (max - min);
  }
}
