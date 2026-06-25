/**
 * Input 单元测试
 *
 * 覆盖：
 * - 单次 touchstart 仅触发一次 onFlap
 * - touchstart 后 0ms 合成 click，防抖生效，仅触发一次 onFlap
 * - touchstart 后 250ms click，防抖过期，触发第二次 onFlap
 * - 桌面端单次 click 触发一次 onFlap
 * - 连续两次 click 间隔 250ms，触发两次 onFlap
 * - 连续两次 click 间隔 100ms，仅触发一次 onFlap（防抖）
 *
 * 实现策略：
 * - 通过 vi.spyOn(target, 'addEventListener') 捕获 handler，绕过 TouchEvent 构造
 * - 通过 vi.spyOn(performance, 'now') 控制 performance.now() 返回值
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Input, type InputCallbacks } from '../Input';
import { CONFIG } from '../../config';

// ============ 辅助 ============

/** 捕获 target.addEventListener 注册的 handler */
function captureHandlers(target: HTMLElement): Record<string, EventListener> {
  const handlers: Record<string, EventListener> = {};
  vi.spyOn(target, 'addEventListener').mockImplementation(
    (type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === 'function') {
        handlers[type] = listener;
      }
      return undefined as unknown as void;
    }
  );
  return handlers;
}

/** 构造一个最小可用的 TouchEvent-like 对象（仅需 preventDefault） */
function makeTouchStartEvent(): TouchEvent {
  return { preventDefault: vi.fn() } as unknown as TouchEvent;
}

/** clickHandler 不读 event，传一个空对象即可 */
function makeClickEvent(): MouseEvent {
  return {} as MouseEvent;
}

/** 用闭包计数器构造 callbacks */
function makeCountingCallbacks(): {
  callbacks: InputCallbacks;
  getCount: () => number;
} {
  let count = 0;
  const callbacks: InputCallbacks = {
    onFlap: () => {
      count++;
    },
    onPause: () => {},
    onConfirm: () => {},
    onReset: () => {},
    onToggleMute: () => {},
  };
  return { callbacks, getCount: () => count };
}

// ============ 测试 ============

describe('Input - 防抖与双跳修复', () => {
  let input: Input;
  let target: HTMLElement;
  let nowMs: number;

  beforeEach(() => {
    input = new Input();
    target = document.createElement('div');
    nowMs = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => nowMs);
  });

  afterEach(() => {
    input.unbind();
    vi.restoreAllMocks();
  });

  /** 推进 performance.now() 时间 */
  function advance(ms: number): void {
    nowMs += ms;
  }

  it('单次 touchstart 仅触发一次 onFlap', () => {
    const { callbacks, getCount } = makeCountingCallbacks();
    const handlers = captureHandlers(target);
    input.bind(callbacks, target);

    handlers.touchstart(makeTouchStartEvent());

    expect(getCount()).toBe(1);
  });

  it('touchstart 后 0ms 立即合成 click，仅触发一次 onFlap（防抖生效）', () => {
    const { callbacks, getCount } = makeCountingCallbacks();
    const handlers = captureHandlers(target);
    input.bind(callbacks, target);

    handlers.touchstart(makeTouchStartEvent());
    expect(getCount()).toBe(1);

    // 浏览器合成的 click 几乎同时到达（0ms）
    advance(0);
    handlers.click(makeClickEvent());

    // 防抖吞掉合成 click
    expect(getCount()).toBe(1);
  });

  it('touchstart 后 250ms 的 click，触发第二次 onFlap（防抖已过期）', () => {
    const { callbacks, getCount } = makeCountingCallbacks();
    const handlers = captureHandlers(target);
    input.bind(callbacks, target);

    handlers.touchstart(makeTouchStartEvent());
    expect(getCount()).toBe(1);

    // 推进 250ms，超过 DEBOUNCE_MS=200
    advance(250);
    handlers.click(makeClickEvent());

    expect(getCount()).toBe(2);
  });

  it('桌面端单次 click 触发一次 onFlap', () => {
    const { callbacks, getCount } = makeCountingCallbacks();
    const handlers = captureHandlers(target);
    input.bind(callbacks, target);

    // 桌面端没有 touchstart，直接 click
    // lastTouchTime 初始为 0，performance.now() - 0 远大于 200ms，不会被防抖
    handlers.click(makeClickEvent());

    expect(getCount()).toBe(1);
  });

  it('连续两次 click 间隔 250ms，触发两次 onFlap', () => {
    const { callbacks, getCount } = makeCountingCallbacks();
    const handlers = captureHandlers(target);
    input.bind(callbacks, target);

    handlers.click(makeClickEvent());
    expect(getCount()).toBe(1);

    advance(250);
    handlers.click(makeClickEvent());

    expect(getCount()).toBe(2);
  });

  it('连续两次 click 间隔 100ms，仅触发一次 onFlap', () => {
    const { callbacks, getCount } = makeCountingCallbacks();
    const handlers = captureHandlers(target);
    input.bind(callbacks, target);

    handlers.click(makeClickEvent());
    expect(getCount()).toBe(1);

    // 间隔 100ms < DEBOUNCE_MS=200，第二次 click 被防抖
    advance(100);
    handlers.click(makeClickEvent());

    expect(getCount()).toBe(1);
  });
});

// 校验 CONFIG 配置（防止误改）
describe('Input - 配置常量', () => {
  it('CONFIG.TOUCH.DEBOUNCE_MS = 200', () => {
    expect(CONFIG.TOUCH.DEBOUNCE_MS).toBe(200);
  });
});
