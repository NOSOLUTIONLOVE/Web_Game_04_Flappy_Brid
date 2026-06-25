/**
 * 引擎通用类型定义
 */

/**
 * AABB 矩形 - 轴对齐包围盒
 * 用于碰撞检测的几何类型，由 Bird/Pipe 实体产出，CollisionSystem 消费
 */
export interface AABB {
  x: number;
  y: number;
  w: number;
  h: number;
}
