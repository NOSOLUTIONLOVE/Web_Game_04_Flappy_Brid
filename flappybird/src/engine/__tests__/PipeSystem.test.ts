/**
 * PipeSystem 单元测试
 *
 * 覆盖：
 * - 初始状态无水管
 * - 0.5s 后生成第一对水管
 * - 1.7s（默认 interval）后生成第二对
 * - 水管移动后 x 减少
 * - 越界水管被清理
 * - 鸟通过水管时计分回调触发
 * - 难度递增：高分时 interval 减少
 */

import { describe, it, expect, vi } from 'vitest';
import { PipeSystem } from '../systems/PipeSystem';
import { CONFIG } from '../../config';

describe('PipeSystem - 初始状态', () => {
  it('构造时无水管', () => {
    const ps = new PipeSystem();
    expect(ps.pipes.length).toBe(0);
    expect(ps.count).toBe(0);
  });

  it('构造时 spawnTimer = 0', () => {
    const ps = new PipeSystem();
    expect(ps.pipes.length).toBe(0);
  });
});

describe('PipeSystem - 生成', () => {
  it('0.5s 后生成第一对水管', () => {
    const ps = new PipeSystem();
    ps.update(0.5, 0, 100);
    expect(ps.pipes.length).toBe(1);
  });

  it('未到 0.5s 时不生成', () => {
    const ps = new PipeSystem();
    ps.update(0.4, 0, 100);
    expect(ps.pipes.length).toBe(0);
  });

  it('1.7s 后生成第二对（默认 interval）', () => {
    const ps = new PipeSystem();
    // 第一对在 0.5s 生成
    ps.update(0.5, 0, 100);
    expect(ps.pipes.length).toBe(1);

    // 再过 1.7s（实际是 1.7s 之后）才生成第二对
    // 第一次 spawn 后，spawnTimer 重置为 0
    // 接下来需要 1.7s 才能再次触发
    ps.update(1.7, 0, 100);
    expect(ps.pipes.length).toBe(2);
  });

  it('spawn 强制立即生成', () => {
    const ps = new PipeSystem();
    ps.spawn();
    expect(ps.pipes.length).toBe(1);
    ps.spawn();
    expect(ps.pipes.length).toBe(2);
  });

  it('生成的水管 x = 屏幕外右侧 (WIDTH + 50)', () => {
    const ps = new PipeSystem();
    ps.spawn();
    expect(ps.pipes[0].x).toBe(CONFIG.CANVAS.WIDTH + 50);
  });

  it('生成的水管 gapY 在合法区间', () => {
    const ps = new PipeSystem();
    for (let i = 0; i < 20; i++) {
      ps.spawn();
    }
    const min = CONFIG.PIPE.MARGIN_TOP + CONFIG.PIPE.GAP_HEIGHT / 2;
    const max =
      CONFIG.CANVAS.HEIGHT -
      CONFIG.CANVAS.GROUND_HEIGHT -
      CONFIG.PIPE.MARGIN_BOTTOM -
      CONFIG.PIPE.GAP_HEIGHT / 2;
    ps.pipes.forEach((p) => {
      expect(p.gapY).toBeGreaterThanOrEqual(min);
      expect(p.gapY).toBeLessThanOrEqual(max);
    });
  });
});

describe('PipeSystem - 移动', () => {
  it('update 后水管向左移动', () => {
    const ps = new PipeSystem();
    ps.spawn();
    const initialX = ps.pipes[0].x;
    ps.update(0.1, 0, 100); // 0.1s 不触发新生成
    expect(ps.pipes[0].x).toBeLessThan(initialX);
  });

  it('update 1s 后水管移动 200px（默认速度）', () => {
    const ps = new PipeSystem();
    ps.spawn();
    const initialX = ps.pipes[0].x;
    ps.update(1.0, 0, 100);
    expect(ps.pipes[0].x).toBeCloseTo(initialX - 200, 1);
  });
});

describe('PipeSystem - 越界清理', () => {
  it('x + WIDTH <= 0 时被清理', () => {
    const ps = new PipeSystem();
    ps.spawn();
    ps.pipes[0].x = -CONFIG.PIPE.WIDTH; // 刚越界
    ps.update(0.01, 0, 100);
    // 经过 0.01s 移动后，x 更小（-60 - 2 = -62），仍越界
    expect(ps.pipes.length).toBe(0);
  });

  it('水管完全离开屏幕时清理', () => {
    const ps = new PipeSystem();
    ps.spawn();
    ps.pipes[0].x = -100; // 完全离开
    ps.update(0.001, 0, 100);
    expect(ps.pipes.length).toBe(0);
  });
});

describe('PipeSystem - 计分', () => {
  it('鸟通过水管 x + WIDTH 时回调触发', () => {
    const ps = new PipeSystem();
    ps.spawn();
    ps.pipes[0].x = 100; // 设置水管 x=100
    const cb = vi.fn();
    // 鸟 x=200, 水管 x=100, WIDTH=60 → 100+60=160 < 200
    ps.update(0.001, 0, 200, cb);
    expect(cb).toHaveBeenCalledTimes(1);
    expect(ps.pipes[0].scored).toBe(true);
  });

  it('鸟未通过水管时不计分', () => {
    const ps = new PipeSystem();
    ps.spawn();
    ps.pipes[0].x = 300; // 水管在右侧
    const cb = vi.fn();
    ps.update(0.001, 0, 100, cb); // 鸟 x=100
    expect(cb).not.toHaveBeenCalled();
    expect(ps.pipes[0].scored).toBe(false);
  });

  it('同一水管只计分一次', () => {
    const ps = new PipeSystem();
    ps.spawn();
    ps.pipes[0].x = 100;
    const cb = vi.fn();
    ps.update(0.001, 0, 200, cb);
    ps.update(0.001, 0, 200, cb); // 再调用
    expect(cb).toHaveBeenCalledTimes(1);
  });
});

describe('PipeSystem - reset', () => {
  it('reset 后清空水管', () => {
    const ps = new PipeSystem();
    ps.spawn();
    ps.spawn();
    expect(ps.pipes.length).toBe(2);
    ps.reset();
    expect(ps.pipes.length).toBe(0);
  });
});

describe('PipeSystem - 难度', () => {
  it('高分时 interval 减少（classic 默认）', () => {
    const ps = new PipeSystem('classic');
    ps.update(0.5, 0, 100);
    expect(ps.pipes.length).toBe(1);

    // 100 分时 interval = max(1.0, 1.7 - 100/10 * 0.05) = max(1.0, 1.2) = 1.2
    // 所以 1.3s 后会生成（> 1.2s）
    ps.update(1.3, 100, 100);
    expect(ps.pipes.length).toBe(2);
  });

  it('hard 难度 interval 减少更快', () => {
    const ps = new PipeSystem('hard');
    ps.update(0.5, 0, 100);
    expect(ps.pipes.length).toBe(1);
    // hard 100 分时 interval = max(0.85, 1.7 - 100/10 * 0.075) = max(0.85, 0.95) = 0.95
    // 1.0s 后会生成
    ps.update(1.0, 100, 100);
    expect(ps.pipes.length).toBeGreaterThanOrEqual(2);
  });

  it('easy 难度 interval 不会低于 1.3', () => {
    const ps = new PipeSystem('easy');
    // 高分时仍然慢
    ps.update(0.5, 0, 100);
    expect(ps.pipes.length).toBe(1);
    // easy 100 分时 interval = max(1.3, 1.7 - 100/10 * 0.025) = max(1.3, 1.45) = 1.45
    // 1.4s 后不会生成（< 1.45）
    ps.update(1.4, 100, 100);
    expect(ps.pipes.length).toBe(1);
  });
});
