/**
 * Pipe 单元测试
 *
 * 覆盖：
 * - 移动后 x 减少
 * - 越界判定
 * - AABB 边界（top/bottom box 合法）
 * - gapY 随机生成在合法区间
 * - markScored / scored 标志
 */

import { describe, it, expect } from 'vitest';
import { Pipe } from '../entities/Pipe';
import { CONFIG } from '../../config';

describe('Pipe - 基础', () => {
  it('构造时 x/gapY/gapHeight 正确，scored=false', () => {
    const pipe = new Pipe(500, 300, 220);
    expect(pipe.x).toBe(500);
    expect(pipe.gapY).toBe(300);
    expect(pipe.gapHeight).toBe(220);
    expect(pipe.scored).toBe(false);
  });

  it('构造时默认 gapHeight = CONFIG.PIPE.GAP_HEIGHT (220)', () => {
    const pipe = new Pipe(500, 300);
    expect(pipe.gapHeight).toBe(220);
  });
});

describe('Pipe - 移动', () => {
  it('move(1.0) 后 x 减少 200（默认速度）', () => {
    const pipe = new Pipe(500, 300);
    pipe.move(1.0);
    expect(pipe.x).toBe(300);
  });

  it('move(0.5) 后 x 减少 100', () => {
    const pipe = new Pipe(500, 300);
    pipe.move(0.5);
    expect(pipe.x).toBe(400);
  });

  it('自定义速度 300：move(1.0) 后 x 减少 300', () => {
    const pipe = new Pipe(500, 300);
    pipe.move(1.0, 300);
    expect(pipe.x).toBe(200);
  });

  it('多次 move 累积', () => {
    const pipe = new Pipe(500, 300);
    pipe.move(0.5);
    pipe.move(0.5);
    pipe.move(0.5);
    expect(pipe.x).toBe(200);
  });
});

describe('Pipe - 越界', () => {
  it('x + WIDTH = 0 时 isOffscreen = true（刚好离开）', () => {
    const pipe = new Pipe(-CONFIG.PIPE.WIDTH, 300);
    expect(pipe.isOffscreen()).toBe(true);
  });

  it('x + WIDTH > 0 时 isOffscreen = false', () => {
    const pipe = new Pipe(0, 300);
    expect(pipe.isOffscreen()).toBe(false);
  });

  it('x = -WIDTH/2 时 isOffscreen = false（还在屏幕内）', () => {
    const pipe = new Pipe(-CONFIG.PIPE.WIDTH / 2 + 1, 300);
    expect(pipe.isOffscreen()).toBe(false);
  });
});

describe('Pipe - AABB 边界', () => {
  it('getTopBox: y=0, h=gapY - gapHeight/2', () => {
    const pipe = new Pipe(500, 300, 220);
    const box = pipe.getTopBox();
    expect(box.x).toBe(500);
    expect(box.y).toBe(0);
    expect(box.w).toBe(CONFIG.PIPE.WIDTH);
    expect(box.h).toBe(300 - 110);
    expect(box.h).toBe(190);
  });

  it('getBottomBox: y=gapY + gapHeight/2, h=HEIGHT - GROUND - top', () => {
    const pipe = new Pipe(500, 300, 220);
    const box = pipe.getBottomBox();
    expect(box.x).toBe(500);
    expect(box.y).toBe(410);
    expect(box.h).toBe(CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT - 410);
  });

  it('top + bottom box 紧贴无重叠', () => {
    const pipe = new Pipe(500, 300, 220);
    const top = pipe.getTopBox();
    const bot = pipe.getBottomBox();
    expect(top.h).toBeLessThanOrEqual(pipe.gapY - pipe.gapHeight / 2);
    expect(bot.y).toBe(pipe.gapY + pipe.gapHeight / 2);
  });
});

describe('Pipe - 计分', () => {
  it('markScored 后 scored = true', () => {
    const pipe = new Pipe(500, 300);
    expect(pipe.scored).toBe(false);
    pipe.markScored();
    expect(pipe.scored).toBe(true);
  });
});

describe('Pipe - 随机间隙生成', () => {
  it('randomGapY 1000 次都在合法区间内', () => {
    const min = CONFIG.PIPE.MARGIN_TOP + CONFIG.PIPE.GAP_HEIGHT / 2;
    const max =
      CONFIG.CANVAS.HEIGHT -
      CONFIG.CANVAS.GROUND_HEIGHT -
      CONFIG.PIPE.MARGIN_BOTTOM -
      CONFIG.PIPE.GAP_HEIGHT / 2;

    for (let i = 0; i < 1000; i++) {
      const y = Pipe.randomGapY();
      expect(y).toBeGreaterThanOrEqual(min);
      expect(y).toBeLessThanOrEqual(max);
    }
  });

  it('上管最小高度 ≥ MARGIN_TOP (60)', () => {
    // 10000 次抽样验证
    let minTopH = Infinity;
    for (let i = 0; i < 10000; i++) {
      const y = Pipe.randomGapY();
      const topH = y - CONFIG.PIPE.GAP_HEIGHT / 2;
      if (topH < minTopH) minTopH = topH;
    }
    expect(minTopH).toBeGreaterThanOrEqual(CONFIG.PIPE.MARGIN_TOP);
  });

  it('下管最小高度 ≥ MARGIN_BOTTOM (80)', () => {
    let minBotH = Infinity;
    for (let i = 0; i < 10000; i++) {
      const y = Pipe.randomGapY();
      const botTop = y + CONFIG.PIPE.GAP_HEIGHT / 2;
      const botH = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT - botTop;
      if (botH < minBotH) minBotH = botH;
    }
    expect(minBotH).toBeGreaterThanOrEqual(CONFIG.PIPE.MARGIN_BOTTOM);
  });
});
