/**
 * Input 输入系统（v2.0，框架无关）
 *
 * 设计要点：
 * - Flappy Bird 是单操作游戏：跳跃/确认/重开/暂停/静音
 * - 通过回调函数向 GameEngine 发送输入事件（观察者模式）
 * - 支持键盘 + 触屏双端
 * - 触屏防双击：200ms 内只触发一次（CONFIG.TOUCH.DEBOUNCE_MS）
 *
 * 键盘映射（PRD §5）：
 * - Space / ArrowUp / W / Enter → 跳跃 / 开始 / 重开
 * - P → 暂停 / 继续
 * - R → 重开
 * - M → 静音切换
 *
 * 触屏：canvas 上 touchstart → onFlap
 */

import { CONFIG } from '../config';

export interface InputCallbacks {
  /** 跳跃（菜单/游戏中通用） */
  onFlap: () => void;
  /** 暂停 / 继续 */
  onPause: () => void;
  /** 确认（菜单开始 / 结束重开） */
  onConfirm: () => void;
  /** 重开 */
  onReset: () => void;
  /** 静音切换 */
  onToggleMute: () => void;
}

export class Input {
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;
  private touchStartHandler: ((e: TouchEvent) => void) | null = null;
  private clickHandler: ((e: MouseEvent) => void) | null = null;
  private boundElement: HTMLElement | null = null;

  /** 触屏防双击：上一次触发时间戳（ms） */
  private lastTouchTime = 0;

  bind(callbacks: InputCallbacks, target: HTMLElement): void {
    this.boundElement = target;

    // 键盘
    this.keyHandler = (e: KeyboardEvent) => this.handleKey(e, callbacks);
    window.addEventListener('keydown', this.keyHandler);

    // 触屏（防双击）
    this.touchStartHandler = (e: TouchEvent) => this.handleTouchStart(e, callbacks);
    target.addEventListener('touchstart', this.touchStartHandler, { passive: false });

    // 鼠标点击（与 touchstart 共享 lastTouchTime 防抖，避免触屏单次点击触发双跳）
    this.clickHandler = () => this.handleClick(callbacks);
    target.addEventListener('click', this.clickHandler);
  }

  unbind(): void {
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
    if (this.boundElement) {
      if (this.touchStartHandler) {
        this.boundElement.removeEventListener('touchstart', this.touchStartHandler);
        this.touchStartHandler = null;
      }
      if (this.clickHandler) {
        this.boundElement.removeEventListener('click', this.clickHandler);
        this.clickHandler = null;
      }
      this.boundElement = null;
    }
  }

  // ============ 键盘 ============

  private handleKey(e: KeyboardEvent, cb: InputCallbacks): void {
    const key = e.key.toLowerCase();

    // 跳跃键
    if (key === ' ' || key === 'arrowup' || key === 'w' || key === 'enter') {
      cb.onFlap();
      e.preventDefault();
      return;
    }

    if (key === 'p') {
      cb.onPause();
      e.preventDefault();
      return;
    }

    if (key === 'r') {
      cb.onReset();
      e.preventDefault();
      return;
    }

    if (key === 'm') {
      cb.onToggleMute();
      return;
    }
  }

  // ============ 触屏 / 鼠标点击 ============

  /**
   * 鼠标点击处理。
   *
   * 桌面端：用户鼠标点击不会先触发 touchstart，lastTouchTime 默认 0，
   * performance.now() - 0 远大于 DEBOUNCE_MS，因此第一次 click 不会被错误防抖。
   *
   * 触屏端：浏览器在 touchstart 后约 300ms 内合成 click 事件，
   * 此时 lastTouchTime 已被 touchstart 更新，进入防抖分支 return，
   * 避免触屏单次点击触发双跳。
   */
  private handleClick(cb: InputCallbacks): void {
    const now = performance.now();
    if (now - this.lastTouchTime < CONFIG.TOUCH.DEBOUNCE_MS) {
      return; // 防抖：吞掉 touchstart 合成的 click
    }
    this.lastTouchTime = now;

    cb.onFlap();
  }

  private handleTouchStart(e: TouchEvent, cb: InputCallbacks): void {
    e.preventDefault(); // 阻止滚动穿透

    const now = performance.now();
    if (now - this.lastTouchTime < CONFIG.TOUCH.DEBOUNCE_MS) {
      return; // 防双击
    }
    this.lastTouchTime = now;

    cb.onFlap();
  }
}
