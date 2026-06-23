/**
 * PauseOverlay - 暂停遮罩
 *
 * 半透明背景 + 已暂停文字 + 继续按钮 + 回主菜单按钮
 */

import { motion } from 'framer-motion';
import { Play, Home } from 'lucide-react';
import { useEngine } from './FlappyCanvas';
import { Button } from './ui/button';

export function PauseOverlay() {
  const engine = useEngine();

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
        className="relative z-10 flex flex-col items-center gap-6 p-8"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <h2 className="text-5xl font-extrabold tracking-widest text-primary text-glow">
          PAUSED
        </h2>
        <p className="text-sm text-muted-foreground">游戏已暂停</p>

        <div className="flex flex-col gap-2 min-w-[200px]">
          <Button onClick={() => engine.togglePause()}>
            <Play className="h-4 w-4 mr-2" />
            继续
          </Button>
          <Button variant="outline" onClick={() => engine.backToMenu()}>
            <Home className="h-4 w-4 mr-2" />
            回主菜单
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">
          按 <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">P</kbd> 继续
        </div>
      </motion.div>
    </motion.div>
  );
}
