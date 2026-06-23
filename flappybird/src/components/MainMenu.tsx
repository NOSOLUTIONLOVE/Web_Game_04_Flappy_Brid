/**
 * MainMenu - 主菜单遮罩
 *
 * 显示标题、开始按钮、主题/皮肤/难度选择、操作说明
 */

import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useEngine } from './FlappyCanvas';
import { Button } from './ui/button';
import { useGameStore } from '../store/useGameStore';
import { THEMES } from '../engine/themes/themes';
import type { ThemeId, BirdSkin, Difficulty } from '../config';
import { cn } from '../lib/utils';

const DIFFICULTY_OPTIONS: { id: Difficulty; label: string; emoji: string }[] = [
  { id: 'easy', label: '简单', emoji: '🌱' },
  { id: 'classic', label: '经典', emoji: '⭐' },
  { id: 'hard', label: '困难', emoji: '🔥' },
];

const SKIN_OPTIONS: { id: BirdSkin; label: string; emoji: string }[] = [
  { id: 'bird', label: '黄鸟', emoji: '🐤' },
  { id: 'bat', label: '蝙蝠', emoji: '🦇' },
  { id: 'paper-plane', label: '纸飞机', emoji: '✈️' },
];

export function MainMenu() {
  const engine = useEngine();
  const theme = useGameStore((s) => s.theme);
  const skin = useGameStore((s) => s.skin);
  const difficulty = useGameStore((s) => s.difficulty);
  const setTheme = useGameStore((s) => s.setTheme);
  const setSkin = useGameStore((s) => s.setSkin);
  const setDifficulty = useGameStore((s) => s.setDifficulty);

  const handleStart = () => {
    engine.startGame();
  };

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center pointer-events-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" />

      <motion.div
        className="relative z-10 flex flex-col items-center gap-5 p-6 w-full max-h-full overflow-y-auto"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <div className="text-center space-y-1">
          <h2 className="text-4xl font-extrabold tracking-widest text-primary text-glow">
            FLAPPY BIRD
          </h2>
          <p className="text-xs text-muted-foreground">经典网页版 · v2.0</p>
        </div>

        <Button size="lg" onClick={handleStart} className="min-w-[200px]">
          <Play className="h-4 w-4 mr-2" />
          开始游戏
        </Button>

        {/* 主题选择 */}
        <div className="w-full space-y-2">
          <div className="text-xs uppercase tracking-wider text-muted-foreground text-center">
            主题
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(THEMES) as ThemeId[]).map((id) => {
              const t = THEMES[id];
              return (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={cn(
                    'p-2 rounded-lg border-2 transition-all text-left',
                    theme === id
                      ? 'border-primary bg-primary/20'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  )}
                >
                  <div
                    className="w-full h-8 rounded mb-1"
                    style={{ background: typeof t.colors.sky === 'string' ? t.colors.sky : t.colors.sky.from }}
                  />
                  <div className="text-xs font-medium">{t.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 皮肤选择 */}
        <div className="w-full space-y-2">
          <div className="text-xs uppercase tracking-wider text-muted-foreground text-center">
            皮肤
          </div>
          <div className="grid grid-cols-3 gap-2">
            {SKIN_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSkin(opt.id)}
                className={cn(
                  'p-2 rounded-lg border-2 transition-all flex flex-col items-center',
                  skin === opt.id
                    ? 'border-primary bg-primary/20'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                )}
              >
                <div className="text-2xl mb-1">{opt.emoji}</div>
                <div className="text-xs font-medium">{opt.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 难度选择 */}
        <div className="w-full space-y-2">
          <div className="text-xs uppercase tracking-wider text-muted-foreground text-center">
            难度
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setDifficulty(opt.id)}
                className={cn(
                  'p-2 rounded-lg border-2 transition-all flex flex-col items-center',
                  difficulty === opt.id
                    ? 'border-primary bg-primary/20'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                )}
              >
                <div className="text-xl mb-1">{opt.emoji}</div>
                <div className="text-xs font-medium">{opt.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 操作说明 */}
        <div className="text-center space-y-1 text-xs text-muted-foreground">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">Space</kbd>
            <span>/</span>
            <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">↑</kbd>
            <span>/</span>
            <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">W</kbd>
            <span>跳跃</span>
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">P</kbd>
            <span>暂停</span>
            <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">R</kbd>
            <span>重开</span>
            <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">M</kbd>
            <span>静音</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
