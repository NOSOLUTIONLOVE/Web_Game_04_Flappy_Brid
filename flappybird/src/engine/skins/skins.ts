/**
 * 皮肤定义 - 3 套鸟皮肤
 *
 * 视觉规范参考 PRD-04 §4.2 F-16：
 * - bird：黄鸟（圆角矩形 + 橙喙 + 白翅）
 * - bat：蝙蝠（紫色翼形 + 红眼）
 * - paper-plane：纸飞机（白色三角 + 折痕）
 *
 * 皮肤只控制鸟的视觉绘制，不影响碰撞盒
 */

import type { BirdSkin } from '../../config';

export interface Skin {
  id: BirdSkin;
  name: string;
  description: string;
  /** 鸟主体颜色 */
  body: string;
  /** 鸟主体描边（暗色） */
  bodyStroke: string;
  /** 鸟主体高光（亮色） */
  bodyHighlight: string;
  /** 翅膀颜色 */
  wing: string;
  /** 翅膀描边 */
  wingStroke: string;
  /** 眼睛白色 */
  eye: string;
  /** 眼睛瞳孔 */
  pupil: string;
  /** 鸟喙/装饰 */
  beak: string;
  /** 鸟喙描边 */
  beakStroke: string;
  /** 鸟喙内侧（橘色） */
  beakInner: string;
}

export const SKINS: Record<BirdSkin, Skin> = {
  bird: {
    id: 'bird',
    name: '黄鸟',
    description: '原版经典小鸟',
    body: '#f7d51d',
    bodyStroke: '#5c4a00',
    bodyHighlight: '#fff184',
    wing: '#ffffff',
    wingStroke: '#cccccc',
    eye: '#ffffff',
    pupil: '#0f172a',
    beak: '#ff8800',
    beakStroke: '#5c2900',
    beakInner: '#ff5500',
  },
  bat: {
    id: 'bat',
    name: '蝙蝠',
    description: '暗夜飞行的紫色蝙蝠',
    body: '#6a4c93',
    bodyStroke: '#2c1f3d',
    bodyHighlight: '#9b7eb8',
    wing: '#3d2657',
    wingStroke: '#1a0e26',
    eye: '#ffeb3b',
    pupil: '#0f172a',
    beak: '#9b2828',
    beakStroke: '#4a0e0e',
    beakInner: '#cc4040',
  },
  'paper-plane': {
    id: 'paper-plane',
    name: '纸飞机',
    description: '轻盈白色折纸',
    body: '#ffffff',
    bodyStroke: '#999999',
    bodyHighlight: '#fafafa',
    wing: '#e0e0e0',
    wingStroke: '#888888',
    eye: '#ffffff',
    pupil: '#0f172a',
    beak: '#ffffff',
    beakStroke: '#666666',
    beakInner: '#cccccc',
  },
};

export const DEFAULT_SKIN: BirdSkin = 'bird';

export function getSkin(id: BirdSkin): Skin {
  return SKINS[id] ?? SKINS[DEFAULT_SKIN];
}
