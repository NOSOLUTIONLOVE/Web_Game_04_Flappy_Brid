/**
 * Background 实体 - 视差背景
 *
 * 设计要点：
 * - 三层视差：far（×0.1）/ mid（×0.3）/ near（×0.6）
 * - far：云（白天/黄昏）/ 星（夜晚）
 * - mid：远山
 * - near：草地顶部
 * - 滚动方向：向左（与水管同步）
 * - 支持主题切换
 */

import type { Theme } from '../themes/themes';

export interface ParallaxLayer {
  /** 该层水平偏移（px） */
  scrollX: number;
  /** 滚动速度系数（0~1） */
  speedFactor: number;
}

export interface CloudData {
  x: number;
  y: number;
  radius: number;
}

export interface StarData {
  x: number;
  y: number;
  radius: number;
  twinkle: number;
}

export class Background {
  public far: ParallaxLayer;
  public mid: ParallaxLayer;
  public near: ParallaxLayer;
  public clouds: CloudData[];
  public stars: StarData[];

  constructor() {
    this.far = { scrollX: 0, speedFactor: 0.1 };
    this.mid = { scrollX: 0, speedFactor: 0.3 };
    this.near = { scrollX: 0, speedFactor: 0.6 };
    this.clouds = [];
    this.stars = [];
    this.initDecorations();
  }

  /** 初始化云/星位置（基于固定 seed，确保稳定） */
  initDecorations(): void {
    this.clouds = [
      { x: 60, y: 80, radius: 18 },
      { x: 180, y: 50, radius: 22 },
      { x: 280, y: 100, radius: 16 },
      { x: 360, y: 70, radius: 20 },
      { x: 120, y: 140, radius: 14 },
      { x: 240, y: 160, radius: 18 },
    ];
    this.stars = [
      { x: 50, y: 40, radius: 1.2, twinkle: 0 },
      { x: 120, y: 80, radius: 1, twinkle: 0.3 },
      { x: 200, y: 30, radius: 1.5, twinkle: 0.5 },
      { x: 280, y: 90, radius: 1, twinkle: 0.2 },
      { x: 350, y: 50, radius: 1.2, twinkle: 0.4 },
      { x: 80, y: 130, radius: 0.8, twinkle: 0.1 },
      { x: 160, y: 180, radius: 1, twinkle: 0.3 },
      { x: 320, y: 160, radius: 1.3, twinkle: 0.5 },
    ];
  }

  /**
   * 更新所有视差层
   * @param dt 时间步长（秒）
   * @param baseSpeed 基础速度（与水管同步，默认 200 px/s）
   */
  update(dt: number, baseSpeed: number = 200): void {
    this.far.scrollX += baseSpeed * this.far.speedFactor * dt;
    this.mid.scrollX += baseSpeed * this.mid.speedFactor * dt;
    this.near.scrollX += baseSpeed * this.near.speedFactor * dt;

    // 云也按 far 速度向左移动
    for (const c of this.clouds) {
      c.x -= baseSpeed * this.far.speedFactor * dt;
      if (c.x + c.radius * 2 < 0) {
        c.x = 400 + c.radius * 2; // 回到屏幕右侧
      }
    }
  }

  /** 应用主题（重置装饰元素） */
  applyTheme(theme: Theme): void {
    // 主题只影响颜色，装饰元素位置保持不变
    // 此方法为未来扩展预留（如不同主题不同装饰密度）
    void theme;
  }

  /** 重置到初始状态 */
  reset(): void {
    this.far.scrollX = 0;
    this.mid.scrollX = 0;
    this.near.scrollX = 0;
    this.initDecorations();
  }
}
