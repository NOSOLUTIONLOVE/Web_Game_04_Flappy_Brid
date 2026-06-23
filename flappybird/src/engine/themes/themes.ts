/**
 * 主题定义 - 3 套主题
 *
 * 视觉规范参考 PRD-04 §6.2（白天主题）+ V2 §4.1（黄昏+夜晚）
 * 注：游戏画面（Canvas）的颜色由 Renderer 通过本配置读取
 */

import type { ThemeId } from '../../config';

export interface Theme {
  id: ThemeId;
  name: string;
  description: string;
  colors: {
    /** 天空背景（单色或渐变） */
    sky: string | { from: string; to: string };
    /** 远层视差（云/星/远山） */
    far: string;
    /** 中层视差（远山/树/建筑） */
    mid: string;
    /** 近层视差（草地顶部） */
    near: string;
    /** 地面 */
    ground: string;
    /** 地面顶部边 */
    groundTop: string;
    /** 水管主体 */
    pipe: string;
    /** 水管亮边（高光） */
    pipeLight: string;
    /** 水管暗边（阴影） */
    pipeDark: string;
    /** 分数文字 */
    score: string;
    /** 装饰元素（云/星） */
    decoration: string;
  };
  /** 是否显示星星（仅夜晚） */
  hasStars: boolean;
  /** 是否显示云（仅白天/黄昏） */
  hasClouds: boolean;
}

export const THEMES: Record<ThemeId, Theme> = {
  day: {
    id: 'day',
    name: '白天',
    description: '明亮蓝天 · 经典原版',
    colors: {
      sky: '#70c5ce',
      far: '#9bcd9e',
      mid: '#7bb87a',
      near: '#5fa05e',
      ground: '#ded895',
      groundTop: '#c4b87a',
      pipe: '#73bf2e',
      pipeLight: '#9be83a',
      pipeDark: '#4a8c1c',
      score: '#ffffff',
      decoration: '#ffffff',
    },
    hasStars: false,
    hasClouds: true,
  },
  dusk: {
    id: 'dusk',
    name: '黄昏',
    description: '橙红夕阳 · 静谧黄昏',
    colors: {
      sky: { from: '#ff7e5f', to: '#feb47b' },
      far: '#6a4c93',
      mid: '#4a2f6c',
      near: '#3d2657',
      ground: '#c19a6b',
      groundTop: '#a07a4a',
      pipe: '#7e5f3e',
      pipeLight: '#a08256',
      pipeDark: '#4f3d27',
      score: '#ffffff',
      decoration: '#ffd9a3',
    },
    hasStars: false,
    hasClouds: true,
  },
  night: {
    id: 'night',
    name: '夜晚',
    description: '深邃夜空 · 星光闪烁',
    colors: {
      sky: { from: '#0b132b', to: '#1c2541' },
      far: '#3a506b',
      mid: '#1f3a52',
      near: '#15293d',
      ground: '#1a2a3a',
      groundTop: '#2c4255',
      pipe: '#5bc0be',
      pipeLight: '#7dd6d4',
      pipeDark: '#3a8a89',
      score: '#ffffff',
      decoration: '#ffd966',
    },
    hasStars: true,
    hasClouds: false,
  },
};

export const DEFAULT_THEME: ThemeId = 'day';

export function getTheme(id: ThemeId): Theme {
  return THEMES[id] ?? THEMES[DEFAULT_THEME];
}
