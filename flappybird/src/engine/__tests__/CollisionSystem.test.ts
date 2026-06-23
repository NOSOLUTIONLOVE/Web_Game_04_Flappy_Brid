/**
 * CollisionSystem 单元测试
 *
 * 覆盖：AABB 矩形相交 / 鸟 vs 地面 / 鸟 vs 天花板 / 鸟 vs 水管（各种位置）
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { CollisionSystem, intersects } from '../systems/CollisionSystem';
import { Bird } from '../entities/Bird';
import { Pipe } from '../entities/Pipe';
import { CONFIG } from '../../config';

describe('intersects - AABB 相交', () => {
  it('完全重叠 → true', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    const b = { x: 0, y: 0, w: 10, h: 10 };
    expect(intersects(a, b)).toBe(true);
  });

  it('部分重叠 → true', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    const b = { x: 5, y: 5, w: 10, h: 10 };
    expect(intersects(a, b)).toBe(true);
  });

  it('刚好相接（边界） → false（AABB 严格相交）', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    const b = { x: 10, y: 0, w: 10, h: 10 };
    expect(intersects(a, b)).toBe(false);
  });

  it('完全分离 → false', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    const b = { x: 20, y: 20, w: 10, h: 10 };
    expect(intersects(a, b)).toBe(false);
  });
});

describe('CollisionSystem - 地面 / 天花板', () => {
  let cs: CollisionSystem;
  let bird: Bird;

  beforeEach(() => {
    cs = new CollisionSystem();
    bird = new Bird();
  });

  it('checkGround：鸟在地面线时 true', () => {
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    bird.y = groundY - CONFIG.BIRD.HITBOX.h / 2 + 1;
    expect(cs.checkGround(bird)).toBe(true);
  });

  it('checkGround：鸟在上方时 false', () => {
    bird.y = 100;
    expect(cs.checkGround(bird)).toBe(false);
  });

  it('checkCeiling：鸟顶到天花板时 true', () => {
    bird.y = 5;
    expect(cs.checkCeiling(bird)).toBe(true);
  });

  it('checkCeiling：鸟在 y=50 时 false', () => {
    bird.y = 50;
    expect(cs.checkCeiling(bird)).toBe(false);
  });
});

describe('CollisionSystem - 水管', () => {
  let cs: CollisionSystem;
  let bird: Bird;

  beforeEach(() => {
    cs = new CollisionSystem();
    bird = new Bird();
  });

  it('checkPipe：鸟在间隙中央 → false', () => {
    bird.x = 100;
    bird.y = 300; // gapY 300
    const pipe = new Pipe(100, 300, 220);
    expect(cs.checkPipe(bird, pipe)).toBe(false);
  });

  it('checkPipe：鸟在上管内 → true', () => {
    bird.x = 100;
    bird.y = 50; // gapY=300, gapH=220, top = 190
    const pipe = new Pipe(100, 300, 220);
    expect(cs.checkPipe(bird, pipe)).toBe(true);
  });

  it('checkPipe：鸟在下管内 → true', () => {
    bird.x = 100;
    bird.y = 500; // gapY=300, gapH=220, bot starts at 410
    const pipe = new Pipe(100, 300, 220);
    expect(cs.checkPipe(bird, pipe)).toBe(true);
  });

  it('checkPipe：鸟在水管左侧（未到 x 范围）→ false', () => {
    bird.x = 100;
    bird.y = 50; // 撞上管
    const pipe = new Pipe(300, 300, 220); // x=300
    expect(cs.checkPipe(bird, pipe)).toBe(false);
  });

  it('checkPipe：鸟在水管右侧（已过）→ false', () => {
    bird.x = 300;
    bird.y = 50;
    const pipe = new Pipe(0, 300, 220); // x=0
    expect(cs.checkPipe(bird, pipe)).toBe(false);
  });

  it('checkPipes：多根水管时性能优化（远离水管不参与）', () => {
    bird.x = 100;
    bird.y = 300;
    const nearPipe = new Pipe(100, 300, 220); // 在鸟附近
    const farPipe = new Pipe(500, 300, 220); // 远离
    expect(cs.checkPipes(bird, [nearPipe, farPipe])).toBe(false);
  });

  it('checkPipes：水管列表中有一根撞到 → true', () => {
    bird.x = 100;
    bird.y = 50;
    const pipe = new Pipe(100, 300, 220);
    expect(cs.checkPipes(bird, [pipe])).toBe(true);
  });
});

describe('CollisionSystem - checkAll', () => {
  let cs: CollisionSystem;
  let bird: Bird;

  beforeEach(() => {
    cs = new CollisionSystem();
    bird = new Bird();
  });

  it('无碰撞 → null', () => {
    bird.x = 100;
    bird.y = 300;
    const pipe = new Pipe(100, 300, 220);
    expect(cs.checkAll(bird, [pipe])).toBeNull();
  });

  it('撞地面 → "ground"', () => {
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    bird.y = groundY - CONFIG.BIRD.HITBOX.h / 2 + 1;
    expect(cs.checkAll(bird, [])).toBe('ground');
  });

  it('撞天花板 → "ceiling"', () => {
    bird.y = 5;
    expect(cs.checkAll(bird, [])).toBe('ceiling');
  });

  it('撞水管 → "pipe"', () => {
    bird.x = 100;
    bird.y = 50;
    const pipe = new Pipe(100, 300, 220);
    expect(cs.checkAll(bird, [pipe])).toBe('pipe');
  });

  it('地面优先于水管', () => {
    // 鸟同时撞地面和水管
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    bird.x = 100;
    bird.y = groundY - CONFIG.BIRD.HITBOX.h / 2 + 1;
    const pipe = new Pipe(100, 300, 220);
    expect(cs.checkAll(bird, [pipe])).toBe('ground');
  });
});
