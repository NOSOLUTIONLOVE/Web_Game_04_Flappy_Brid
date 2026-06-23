/**
 * Ground 实体 - 滚动地面
 *
 * 设计要点：
 * - 贴图无缝循环（scrollX 增加后取模 tileWidth）
 * - 移动方向：向左（与水管同步）
 * - 移动速度：与水管一致（200 px/s）
 * - 不受难度递增影响（保持原速，避免玩家"飞"过地面）
 */

export class Ground {
  /** 水平偏移（px） */
  public scrollX: number;

  /** 贴图 tile 宽度（虚拟值，渲染时按此重复） */
  public tileWidth: number;

  constructor(tileWidth: number = 24) {
    this.scrollX = 0;
    this.tileWidth = tileWidth;
  }

  /**
   * 更新滚动
   * @param dt 时间步长（秒）
   * @param speed 横向速度（px/s）
   */
  update(dt: number, speed: number = 200): void {
    this.scrollX += speed * dt;
    // 取模防止数值无限增大（视觉上无影响）
    this.scrollX = this.scrollX % this.tileWidth;
  }

  /** 重置 */
  reset(): void {
    this.scrollX = 0;
  }

  /** 当前 tile 起始 x（取模后） */
  get offsetX(): number {
    return -this.scrollX;
  }
}
