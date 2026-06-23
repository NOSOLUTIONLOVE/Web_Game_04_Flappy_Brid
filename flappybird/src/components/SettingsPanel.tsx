/**
 * SettingsPanel - 设置面板
 *
 * Dialog 弹窗：音效开关 + 难度选择 + 重置最高分
 */

import { Volume2, VolumeX, RotateCcw, Trash2 } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { CONFIG } from '../config';
import { storage } from '../lib/storage';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { cn } from '../lib/utils';
import type { Difficulty } from '../config';

const DIFFICULTY_OPTIONS: { id: Difficulty; label: string; emoji: string; desc: string }[] = [
  { id: 'easy', label: '简单', emoji: '🌱', desc: '减速生成，不加速' },
  { id: 'classic', label: '经典', emoji: '⭐', desc: '原版参数' },
  { id: 'hard', label: '困难', emoji: '🔥', desc: '加速生成+水管更快' },
];

interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsPanel({ open, onOpenChange }: SettingsPanelProps) {
  const audioEnabled = useGameStore((s) => s.audioEnabled);
  const setAudioEnabled = useGameStore((s) => s.setAudioEnabled);
  const difficulty = useGameStore((s) => s.difficulty);
  const setDifficulty = useGameStore((s) => s.setDifficulty);
  const setScore = useGameStore((s) => s.setScore);
  const highScore = useGameStore((s) => s.highScore);

  const handleResetBest = () => {
    storage.remove(CONFIG.STORAGE_KEY);
    setScore(0, 0, false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>设置</DialogTitle>
          <DialogDescription>调整游戏参数</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* 音效开关 */}
          <div className="flex items-center justify-between">
            <Label htmlFor="audio-switch" className="flex items-center gap-2 cursor-pointer">
              {audioEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span>音效</span>
            </Label>
            <Switch
              id="audio-switch"
              checked={audioEnabled}
              onCheckedChange={setAudioEnabled}
            />
          </div>

          <Separator />

          {/* 难度选择 */}
          <div className="space-y-2">
            <Label>难度</Label>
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
            <p className="text-xs text-muted-foreground text-center">
              {DIFFICULTY_OPTIONS.find((o) => o.id === difficulty)?.desc}
            </p>
          </div>

          <Separator />

          {/* 重置最高分 */}
          <div className="space-y-2">
            <Label>最高分</Label>
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                当前：<span className="font-mono font-bold text-foreground">{highScore}</span>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleResetBest}
                disabled={highScore === 0}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                重置
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <RotateCcw className="h-4 w-4 mr-1" />
            关闭
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
