/**
 * useTheme - 主题切换 hook
 *
 * 提供一个简单的方式让 UI 组件响应主题变化
 * 注：实际主题应用由 GameEngine/Renderer 处理，本 hook 仅用于 UI 反馈
 */

import { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getTheme, type Theme } from '../engine/themes/themes';

export function useTheme(): {
  themeId: string;
  theme: Theme;
  setTheme: (id: 'day' | 'dusk' | 'night') => void;
} {
  const themeId = useGameStore((s) => s.theme);
  const storeSetTheme = useGameStore((s) => s.setTheme);
  const [theme, setLocal] = useState<Theme>(getTheme(themeId));

  useEffect(() => {
    setLocal(getTheme(themeId));
  }, [themeId]);

  return {
    themeId,
    theme,
    setTheme: storeSetTheme,
  };
}
