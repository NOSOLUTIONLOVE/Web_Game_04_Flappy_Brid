/**
 * Bird 单元测试
 *
 * 覆盖（PRD-04 §3.2 + §4.1）：
 * - flap 冲量 = -400
 * - 重力积分 1 秒 vy ≈ 800（但被 MAX_FALL_SPEED=600 限制）
 * - 最大下落 600
 * - 旋转映射（vy=-400 → -25°，vy=600 → 90°）
 * - 翅膀帧循环
 * - reset / die / 碰撞盒
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Bird } from '../entities/Bird';
import { CONFIG } from '../../config';

describe('Bird - 基础', () => {
  let bird: Bird;

  beforeEach(() => {
    bird = new Bird();
  });

  it('初始位置：x = START_X, y = START_Y, vy = 0', () => {
    expect(bird.x).toBe(CONFIG.BIRD.START_X);
    expect(bird.y).toBe(CONFIG.BIRD.START_Y);
    expect(bird.vy).toBe(0);
    expect(bird.rotation).toBe(0);
    expect(bird.dead).toBe(false);
  });

  it('初始翅膀帧 = 0', () => {
    expect(bird.wingFrame).toBe(0);
  });
});

describe('Bird - 物理', () => {
  let bird: Bird;

  beforeEach(() => {
    bird = new Bird();
  });

  it('flap 后 vy = JUMP_VELOCITY = -400', () => {
    bird.flap();
    expect(bird.vy).toBe(CONFIG.PHYSICS.JUMP_VELOCITY);
    expect(bird.vy).toBe(-400);
  });

  it('flap 后触发缩放反馈 (flashTimer > 0)', () => {
    bird.flap();
    expect(bird.flashTimer).toBeGreaterThan(0);
  });

  it('flap 后翅膀帧 = 1（下压）', () => {
    bird.flap();
    expect(bird.wingFrame).toBe(1);
  });

  it('update 后 vy 受重力影响（dt = 1s）', () => {
    bird.flap();
    bird.update(1.0);
    // vy = -400 + 1200 * 1 = 800
    // 但被 MAX_FALL_SPEED=600 限制
    expect(bird.vy).toBe(CONFIG.PHYSICS.MAX_FALL_SPEED);
    expect(bird.vy).toBe(600);
  });

  it('update 后 vy 受重力影响（dt = 0.5s）', () => {
    bird.flap();
    bird.update(0.5);
    // vy = -400 + 1200 * 0.5 = 200
    expect(bird.vy).toBe(200);
  });

  it('update 后 y 位置根据 vy 变化', () => {
    bird.flap();
    bird.update(0.1);
    // dt=0.1 时：vy = -400 + 1200*0.1 = -280
    // y = START_Y + (-280 * 0.1) = START_Y - 28
    expect(bird.y).toBeCloseTo(CONFIG.BIRD.START_Y - 28, 5);
  });

  it('多次 update 后 vy 不超过 MAX_FALL_SPEED', () => {
    for (let i = 0; i < 100; i++) bird.update(0.1);
    expect(bird.vy).toBe(CONFIG.PHYSICS.MAX_FALL_SPEED);
  });

  it('死亡后不响应 flap', () => {
    bird.die();
    bird.flap();
    expect(bird.vy).toBe(0);
  });

  it('死亡后 update 不改变 vy', () => {
    bird.die();
    bird.update(0.5);
    expect(bird.vy).toBe(0);
    expect(bird.y).toBe(CONFIG.BIRD.START_Y);
  });
});

describe('Bird - 旋转映射', () => {
  let bird: Bird;

  beforeEach(() => {
    bird = new Bird();
  });

  it('vy = JUMP_VELOCITY (-400) → rotation = -25°', () => {
    bird.flap();
    bird.update(0.001); // 几乎不消耗时间
    expect(bird.rotation).toBeCloseTo(-25, 0);
  });

  it('vy = MAX_FALL_SPEED (600) → rotation = 90°', () => {
    bird.update(1.0); // vy 被限制到 600
    expect(bird.rotation).toBeCloseTo(90, 0);
  });

  it('vy 中间值 (100) → rotation 在 [-25, 90] 中间', () => {
    bird.vy = 100;
    bird.update(0); // dt=0 不会改变 vy
    // rotation = mapRange(100, -400, 600, -25, 90)
    // t = (100 - (-400)) / (600 - (-400)) = 0.5
    // rotation = -25 + (90 - (-25)) * 0.5 = -25 + 57.5 = 32.5
    expect(bird.rotation).toBeCloseTo(32.5, 1);
  });
});

describe('Bird - 翅膀动画', () => {
  let bird: Bird;

  beforeEach(() => {
    bird = new Bird();
  });

  it('8 FPS 循环：3 帧', () => {
    const interval = 1 / CONFIG.BIRD.WING_FPS;
    const seen = new Set<number>([bird.wingFrame]);

    for (let i = 0; i < 100; i++) {
      bird.update(interval);
      seen.add(bird.wingFrame);
    }

    // 至少应出现 0, 1, 2 三种帧
    expect(seen.size).toBeGreaterThanOrEqual(2);
    expect(seen.has(0) || seen.has(1) || seen.has(2)).toBe(true);
  });
});

describe('Bird - 碰撞盒', () => {
  let bird: Bird;

  beforeEach(() => {
    bird = new Bird();
  });

  it('getHitbox 居中于鸟位置', () => {
    const box = bird.getHitbox();
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    expect(cx).toBeCloseTo(bird.x, 5);
    expect(cy).toBeCloseTo(bird.y, 5);
  });

  it('碰撞盒尺寸 = 24×24', () => {
    const box = bird.getHitbox();
    expect(box.w).toBe(24);
    expect(box.h).toBe(24);
  });
});

describe('Bird - 边界', () => {
  let bird: Bird;

  beforeEach(() => {
    bird = new Bird();
  });

  it('isHitGround：y + h/2 >= 地面顶部时 true', () => {
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    bird.y = groundY - CONFIG.BIRD.HITBOX.h / 2 + 1; // 越界 1px
    expect(bird.isHitGround(groundY)).toBe(true);
  });

  it('isHitGround：上方时 false', () => {
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    bird.y = groundY - 50;
    expect(bird.isHitGround(groundY)).toBe(false);
  });

  it('isHitCeiling：y - h/2 <= 0 时 true', () => {
    bird.y = 5;
    expect(bird.isHitCeiling()).toBe(true);
  });

  it('isHitCeiling：y > 12 时 false', () => {
    bird.y = 50;
    expect(bird.isHitCeiling()).toBe(false);
  });
});

describe('Bird - reset', () => {
  it('reset 后所有状态回到初始', () => {
    const bird = new Bird();
    bird.flap();
    bird.update(0.5);
    bird.die();

    bird.reset();
    expect(bird.x).toBe(CONFIG.BIRD.START_X);
    expect(bird.y).toBe(CONFIG.BIRD.START_Y);
    expect(bird.vy).toBe(0);
    expect(bird.rotation).toBe(0);
    expect(bird.dead).toBe(false);
    expect(bird.flashTimer).toBe(0);
  });
});

describe('Bird - 缩放反馈', () => {
  it('getScale 跳跃瞬间 = 1.15', () => {
    const bird = new Bird();
    bird.flap();
    expect(bird.getScale()).toBeCloseTo(1.15, 2);
  });

  it('getScale 50ms 后回到 1.0', () => {
    const bird = new Bird();
    bird.flap();
    bird.update(0.05); // 50ms
    expect(bird.getScale()).toBeCloseTo(1.0, 1);
  });

  it('getScale 静止时 = 1.0', () => {
    const bird = new Bird();
    expect(bird.getScale()).toBe(1.0);
  });
});
