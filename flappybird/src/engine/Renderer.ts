/**
 * Renderer - Canvas 2D 渲染封装（v2.0，框架无关）
 *
 * 设计要点：
 * - 封装所有 Canvas 绘制 API
 * - 支持主题/皮肤切换（每帧读取）
 * - 绘制顺序：天空 → 远层视差 → 中层视差 → 近层视差 → 水管 → 鸟 → 地面 → 分数 → 闪烁/抖动
 * - UI 覆盖层（菜单/暂停/结束）由 React 渲染，不在 Canvas 内画
 *
 * 坐标系统：世界坐标（原点在 canvas 左上角）
 *   - 画布 400×600
 *   - 地面顶部 y = HEIGHT - GROUND_HEIGHT = 520
 *   - 鸟起始 x = 120
 */

import { CONFIG } from '../config';
import type { Bird } from './entities/Bird';
import type { Pipe } from './entities/Pipe';
import type { Background } from './entities/Background';
import type { Ground } from './entities/Ground';
import type { Theme } from './themes/themes';
import type { Skin } from './skins/skins';

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;

  /** 分数字体（缓存，避免每帧重建字符串） */
  private readonly SCORE_FONT =
    'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context not supported');
    }
    this.ctx = ctx;

    canvas.width = CONFIG.CANVAS.WIDTH;
    canvas.height = CONFIG.CANVAS.HEIGHT;
  }

  // ============ 基础绘制 ============

  /** 清屏 + 天空背景（支持单色/渐变） */
  clear(theme: Theme, offsetX = 0, offsetY = 0): void {
    const sky = theme.colors.sky;
    if (typeof sky === 'string') {
      this.ctx.fillStyle = sky;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
      // 渐变
      const grad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
      grad.addColorStop(0, sky.from);
      grad.addColorStop(1, sky.to);
      this.ctx.fillStyle = grad;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    void offsetX;
    void offsetY;
  }

  // ============ 背景（视差）============

  drawBackground(bg: Background, theme: Theme, offsetX = 0, offsetY = 0): void {
    // 远层：云 / 星
    if (theme.hasClouds) {
      this.drawClouds(bg, theme);
    }
    if (theme.hasStars) {
      this.drawStars(bg, theme);
    }

    // 中层：远山 / 建筑（简化为色带）
    this.drawMidLayer(bg, theme, offsetX, offsetY);

    // 近层：草地顶部（简化为色带）
    this.drawNearLayer(theme);
  }

  private drawClouds(bg: Background, theme: Theme): void {
    this.ctx.fillStyle = theme.colors.decoration;
    for (const c of bg.clouds) {
      this.ctx.beginPath();
      this.ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      this.ctx.fill();
      // 云朵凸起
      this.ctx.beginPath();
      this.ctx.arc(c.x - c.radius * 0.6, c.y + 2, c.radius * 0.7, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.beginPath();
      this.ctx.arc(c.x + c.radius * 0.6, c.y + 2, c.radius * 0.7, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  private drawStars(bg: Background, theme: Theme): void {
    this.ctx.fillStyle = theme.colors.decoration;
    for (const s of bg.stars) {
      const twinkle = 0.7 + Math.sin(performance.now() / 1000 + s.twinkle * 10) * 0.3;
      this.ctx.globalAlpha = twinkle;
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }

  private drawMidLayer(bg: Background, theme: Theme, offsetX: number, offsetY: number): void {
    // 中层用色带表示（视差 ×0.3）
    this.ctx.fillStyle = theme.colors.mid;
    const midY = 360;
    const midH = 80;
    // 用 scrollX 偏移绘制多个色带形成视差
    const tileWidth = 200;
    const scrollOffset = (bg.mid.scrollX % tileWidth) - tileWidth;
    for (let i = 0; i < 5; i++) {
      const x = scrollOffset + i * tileWidth + offsetX;
      this.drawMountain(x, midY + offsetY, tileWidth, midH);
    }
  }

  private drawMountain(x: number, y: number, w: number, h: number): void {
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h);
    this.ctx.lineTo(x + w / 2, y);
    this.ctx.lineTo(x + w, y + h);
    this.ctx.closePath();
    this.ctx.fill();
  }

  private drawNearLayer(theme: Theme): void {
    // 近层用色带（草地顶部）
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    this.ctx.fillStyle = theme.colors.near;
    this.ctx.fillRect(0, groundY - 8, CONFIG.CANVAS.WIDTH, 8);
  }

  // ============ 水管 ============

  drawPipes(pipes: Pipe[], theme: Theme, offsetX = 0, offsetY = 0): void {
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    for (const pipe of pipes) {
      this.drawPipe(pipe, theme, offsetX, offsetY, groundY);
    }
  }

  private drawPipe(
    pipe: Pipe,
    theme: Theme,
    offsetX: number,
    offsetY: number,
    groundY: number
  ): void {
    const { x, gapY, gapHeight } = pipe;
    const w = CONFIG.PIPE.WIDTH;
    const capH = 26;
    const capOverhang = 4;
    const px = x + offsetX;
    void offsetY;

    const topH = gapY - gapHeight / 2;
    const botY = gapY + gapHeight / 2;
    const botH = groundY - botY;

    // 上管主体
    this.drawPipeSegment(px, 0, w, topH - capH, theme);
    // 上管管口
    this.drawPipeCap(px - capOverhang, topH - capH, w + capOverhang * 2, capH, theme);

    // 下管管口
    this.drawPipeCap(px - capOverhang, botY, w + capOverhang * 2, capH, theme);
    // 下管主体
    this.drawPipeSegment(px, botY + capH, w, botH - capH, theme);
  }

  private drawPipeSegment(x: number, y: number, w: number, h: number, theme: Theme): void {
    if (h <= 0) return;
    // 主体
    this.ctx.fillStyle = theme.colors.pipe;
    this.ctx.fillRect(x, y, w, h);
    // 左侧亮边
    this.ctx.fillStyle = theme.colors.pipeLight;
    this.ctx.fillRect(x, y, 4, h);
    // 右侧暗边
    this.ctx.fillStyle = theme.colors.pipeDark;
    this.ctx.fillRect(x + w - 4, y, 4, h);
  }

  private drawPipeCap(x: number, y: number, w: number, h: number, theme: Theme): void {
    // 主体
    this.ctx.fillStyle = theme.colors.pipe;
    this.ctx.fillRect(x, y, w, h);
    // 顶部亮边
    this.ctx.fillStyle = theme.colors.pipeLight;
    this.ctx.fillRect(x, y, w, 4);
    // 底部暗边
    this.ctx.fillStyle = theme.colors.pipeDark;
    this.ctx.fillRect(x, y + h - 4, w, 4);
  }

  // ============ 鸟 ============

  drawBird(bird: Bird, skin: Skin, offsetX = 0, offsetY = 0): void {
    const { x, y, rotation } = bird;
    const scale = bird.getScale();
    const px = x + offsetX;
    const py = y + offsetY;

    this.ctx.save();
    this.ctx.translate(px, py);
    this.ctx.rotate((rotation * Math.PI) / 180);
    this.ctx.scale(scale, scale);

    // 1. 身体（圆角矩形）
    this.ctx.fillStyle = skin.body;
    this.roundRect(
      -CONFIG.BIRD.WIDTH / 2,
      -CONFIG.BIRD.HEIGHT / 2,
      CONFIG.BIRD.WIDTH,
      CONFIG.BIRD.HEIGHT,
      6
    );
    this.ctx.fill();
    // 描边
    this.ctx.strokeStyle = skin.bodyStroke;
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // 2. 翅膀（按 wingFrame 切换）
    this.drawWing(bird.wingFrame, skin);

    // 3. 眼睛 + 瞳孔
    this.drawEye(skin);

    // 4. 喙
    this.drawBeak(skin);

    this.ctx.restore();
  }

  private drawWing(wingFrame: 0 | 1 | 2, skin: Skin): void {
    // wingFrame: 0=上, 1=中(下压), 2=下
    const wingY = wingFrame === 0 ? -2 : wingFrame === 1 ? 2 : 4;
    const wingW = 14;
    const wingH = 6;

    this.ctx.fillStyle = skin.wing;
    this.ctx.strokeStyle = skin.wingStroke;
    this.ctx.lineWidth = 1;
    this.roundRect(-CONFIG.BIRD.WIDTH / 2 + 2, wingY - wingH / 2, wingW, wingH, 3);
    this.ctx.fill();
    this.ctx.stroke();
  }

  private drawEye(skin: Skin): void {
    // 眼白
    this.ctx.fillStyle = skin.eye;
    this.ctx.beginPath();
    this.ctx.arc(6, -4, 4, 0, Math.PI * 2);
    this.ctx.fill();
    // 瞳孔
    this.ctx.fillStyle = skin.pupil;
    this.ctx.beginPath();
    this.ctx.arc(7.5, -4, 2, 0, Math.PI * 2);
    this.ctx.fill();
    // 眼高光
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(8, -5, 0.8, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private drawBeak(skin: Skin): void {
    // 上喙
    this.ctx.fillStyle = skin.beak;
    this.ctx.strokeStyle = skin.beakStroke;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(CONFIG.BIRD.WIDTH / 2 - 2, -2);
    this.ctx.lineTo(CONFIG.BIRD.WIDTH / 2 + 8, 0);
    this.ctx.lineTo(CONFIG.BIRD.WIDTH / 2 - 2, 2);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();
    // 下喙（内侧）
    this.ctx.fillStyle = skin.beakInner;
    this.ctx.beginPath();
    this.ctx.moveTo(CONFIG.BIRD.WIDTH / 2 - 2, 2);
    this.ctx.lineTo(CONFIG.BIRD.WIDTH / 2 + 6, 3);
    this.ctx.lineTo(CONFIG.BIRD.WIDTH / 2 - 2, 4);
    this.ctx.closePath();
    this.ctx.fill();
  }

  // ============ 地面 ============

  drawGround(ground: Ground, theme: Theme, offsetX = 0, offsetY = 0): void {
    const groundY = CONFIG.CANVAS.HEIGHT - CONFIG.CANVAS.GROUND_HEIGHT;
    // 地面主体
    this.ctx.fillStyle = theme.colors.ground;
    this.ctx.fillRect(0, groundY, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.GROUND_HEIGHT);
    // 地面顶部边
    this.ctx.fillStyle = theme.colors.groundTop;
    this.ctx.fillRect(0, groundY, CONFIG.CANVAS.WIDTH, 4);

    // 滚动贴图（草）
    const tileW = 24;
    const offset = (ground.offsetX + offsetX) % tileW;
    this.ctx.fillStyle = theme.colors.near;
    for (let x = offset - tileW; x < CONFIG.CANVAS.WIDTH; x += tileW) {
      // 短草
      this.ctx.fillRect(x, groundY - 6, 2, 6);
      this.ctx.fillRect(x + 6, groundY - 4, 2, 4);
      this.ctx.fillRect(x + 14, groundY - 8, 2, 8);
      this.ctx.fillRect(x + 20, groundY - 5, 2, 5);
    }
    void offsetY;
  }

  // ============ 分数 ============

  drawScore(score: number, offsetX = 0, offsetY = 0, flashProgress = 0): void {
    const text = String(score);
    const x = CONFIG.CANVAS.WIDTH / 2 + offsetX;
    const y = 60 + offsetY;

    // 分数放大动效：以 (x, y) 为中心进行缩放（flashProgress=1 时放大 1.3 倍）
    const scale = 1 + 0.3 * flashProgress;

    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.scale(scale, scale);
    this.ctx.translate(-x, -y);
    this.ctx.font = this.SCORE_FONT;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    // 阴影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillText(text, x + 2, y + 2);

    // 描边
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 4;
    this.ctx.strokeText(text, x, y);

    // 主色
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillText(text, x, y);

    this.ctx.restore();
  }

  // ============ 特效 ============

  /** 屏幕白闪（alpha 衰减） */
  drawFlash(alpha: number, offsetX = 0, offsetY = 0): void {
    this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    this.ctx.fillRect(offsetX, offsetY, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);
  }

  // ============ 工具方法 ============

  private roundRect(x: number, y: number, w: number, h: number, r: number): void {
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.lineTo(x + w - r, y);
    this.ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    this.ctx.lineTo(x + w, y + h - r);
    this.ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.ctx.lineTo(x + r, y + h);
    this.ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    this.ctx.lineTo(x, y + r);
    this.ctx.quadraticCurveTo(x, y, x + r, y);
    this.ctx.closePath();
  }
}
