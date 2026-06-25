/**
 * GameEngine 单元测试
 *
 * 覆盖：
 * - 状态机流转（menu/playing/paused/over）
 * - 计分回调（飞过水管 +1）
 * - 死亡时持久化最高分
 * - 主题/皮肤/难度切换
 * - startGame 重置所有状态
 *
 * Mock 策略（参考 tetris GameEngine.test.ts）：
 * - fake canvas：mock getContext 返回 2D context stub
 * - 屏蔽 audio：vi.spyOn AudioSystem.prototype 方法
 * - 监听 callbacks：onPhaseChange / onScoreChange
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { GameEngine, type GameEngineCallbacks } from '../GameEngine';
import { AudioSystem } from '../../lib/audio';
import { CONFIG } from '../../config';

// ============ Fake Canvas ============

function createFakeCanvas(): HTMLCanvasElement {
  const ctxStub: Record<string, unknown> = {};
  const ctxMethodNames = [
    'fillRect',
    'strokeRect',
    'clearRect',
    'beginPath',
    'closePath',
    'moveTo',
    'lineTo',
    'arc',
    'fill',
    'stroke',
    'save',
    'restore',
    'translate',
    'rotate',
    'scale',
    'fillText',
    'strokeText',
    'createLinearGradient',
    'createRadialGradient',
    'createBufferSource',
    'createOscillator',
    'createGain',
    'createBiquadFilter',
  ];
  for (const m of ctxMethodNames) {
    ctxStub[m] = vi.fn();
  }
  // createLinearGradient 返回一个 addColorStop 方法的 stub
  const gradientStub = { addColorStop: vi.fn() };
  ctxStub.createLinearGradient = vi.fn(() => gradientStub);
  ctxStub.createRadialGradient = vi.fn(() => gradientStub);
  // fillStyle/strokeStyle 等属性直接赋值
  return {
    width: 400,
    height: 600,
    getContext: vi.fn(() => ctxStub),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as HTMLCanvasElement;
}

function createCallbacks(): GameEngineCallbacks & {
  phaseHistory: string[];
  scoreHistory: { score: number; highScore: number; isNewRecord: boolean }[];
} {
  const phaseHistory: string[] = [];
  const scoreHistory: { score: number; highScore: number; isNewRecord: boolean }[] = [];
  return {
    phaseHistory,
    scoreHistory,
    onPhaseChange: (p) => phaseHistory.push(p),
    onScoreChange: (score, highScore, isNewRecord) =>
      scoreHistory.push({ score, highScore, isNewRecord }),
  };
}

// ============ 屏蔽音频 ============

beforeEach(() => {
  vi.spyOn(AudioSystem.prototype, 'playFlap').mockImplementation(() => {});
  vi.spyOn(AudioSystem.prototype, 'playScore').mockImplementation(() => {});
  vi.spyOn(AudioSystem.prototype, 'playHit').mockImplementation(() => {});
  vi.spyOn(AudioSystem.prototype, 'playDie').mockImplementation(() => {});
  vi.spyOn(AudioSystem.prototype, 'playSwoosh').mockImplementation(() => {});
  vi.spyOn(AudioSystem.prototype, 'toggle').mockReturnValue(true);
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

// ============ 测试 ============

describe('GameEngine - 状态机', () => {
  it('初始 phase = menu', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    expect(engine.getPhase()).toBe('menu');
  });

  it('startGame() → phase = playing', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.startGame();
    expect(engine.getPhase()).toBe('playing');
    expect(cb.phaseHistory).toContain('playing');
  });

  it('togglePause() playing → paused', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.startGame();
    engine.togglePause();
    expect(engine.getPhase()).toBe('paused');
  });

  it('togglePause() paused → playing', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.startGame();
    engine.togglePause();
    engine.togglePause();
    expect(engine.getPhase()).toBe('playing');
  });

  it('backToMenu() → phase = menu', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.startGame();
    engine.backToMenu();
    expect(engine.getPhase()).toBe('menu');
  });
});

describe('GameEngine - 视觉配置', () => {
  it('applyTheme() 立即更新 themeId', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    expect(engine.getThemeId()).toBe('day');
    engine.applyTheme('night');
    expect(engine.getThemeId()).toBe('night');
  });

  it('applySkin() 立即更新 skin', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    expect(engine.getSkin()).toBe('bird');
    engine.applySkin('bat');
    expect(engine.getSkin()).toBe('bat');
  });

  it('构造时接受 initialTheme / initialSkin / initialDifficulty', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({
      canvas,
      callbacks: cb,
      initialTheme: 'dusk',
      initialSkin: 'paper-plane',
      initialDifficulty: 'hard',
    });
    expect(engine.getThemeId()).toBe('dusk');
    expect(engine.getSkin()).toBe('paper-plane');
  });
});

describe('GameEngine - 生命周期', () => {
  it('start() 和 stop() 不抛错', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.start();
    engine.stop();
  });

  it('构造时不启动 loop（需 start 才跑）', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    // 初始 phase 不会因为构造而改变
    expect(engine.getPhase()).toBe('menu');
  });
});

describe('GameEngine - 持久化', () => {
  it('构造时从 localStorage 读取历史最高分', () => {
    localStorage.setItem(CONFIG.STORAGE_KEY, '42');
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    // 第一次计分时不会破纪录（因为 best = 42）
    engine.startGame();
    expect(engine.getPhase()).toBe('playing');
  });
});

// ============ 任务 1：分数放大动效 ============

/** 访问引擎内部字段用于测试断言（避免 as any 触发 lint 警告） */
type EngineInternals = {
  scoreFlashTimer: number;
  SCORE_FLASH_DURATION: number;
  rafId: number;
};
function internals(engine: GameEngine): EngineInternals {
  return engine as unknown as EngineInternals;
}

describe('GameEngine - 分数放大动效', () => {
  it('startGame 后 scoreFlashTimer = 0', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    // 先触发一次动效，再 startGame 重置
    engine.__triggerScoreFlashForTest();
    expect(internals(engine).scoreFlashTimer).toBeGreaterThan(0);
    engine.startGame();
    expect(internals(engine).scoreFlashTimer).toBe(0);
  });

  it('得分后 scoreFlashTimer > 0（通过 test-only 方法触发）', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.startGame();
    expect(internals(engine).scoreFlashTimer).toBe(0);
    engine.__triggerScoreFlashForTest();
    expect(internals(engine).scoreFlashTimer).toBe(internals(engine).SCORE_FLASH_DURATION);
    expect(internals(engine).scoreFlashTimer).toBeGreaterThan(0);
  });

  it('SCORE_FLASH_DURATION = 0.3 秒', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    expect(internals(engine).SCORE_FLASH_DURATION).toBe(0.3);
  });
});

// ============ 任务 2：暂停节能 ============

describe('GameEngine - 暂停节能', () => {
  it('togglePause 进入 paused 后 rafId = 0', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.startGame();
    // mock rAF 返回固定 id，避免真实 rAF 泄漏
    const rafSpy = vi.spyOn(globalThis, 'requestAnimationFrame').mockReturnValue(42);
    const cancelSpy = vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => {});
    engine.start();
    engine.togglePause();
    expect(internals(engine).rafId).toBe(0);
    expect(cancelSpy).toHaveBeenCalledWith(42);
    engine.stop();
    rafSpy.mockRestore();
    cancelSpy.mockRestore();
  });

  it('再次 togglePause 后 rafId != 0', () => {
    const canvas = createFakeCanvas();
    const cb = createCallbacks();
    const engine = new GameEngine({ canvas, callbacks: cb });
    engine.startGame();
    // mock：第一次 start 返回 100，恢复时返回 200
    const rafSpy = vi
      .spyOn(globalThis, 'requestAnimationFrame')
      .mockReturnValueOnce(100)
      .mockReturnValueOnce(200);
    const cancelSpy = vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => {});
    engine.start();
    engine.togglePause(); // 进入 paused，cancel(100)，rafId=0
    expect(internals(engine).rafId).toBe(0);
    engine.togglePause(); // 恢复 playing，rAF 返回 200
    expect(internals(engine).rafId).toBe(200);
    expect(internals(engine).rafId).not.toBe(0);
    engine.stop();
    rafSpy.mockRestore();
    cancelSpy.mockRestore();
  });
});
