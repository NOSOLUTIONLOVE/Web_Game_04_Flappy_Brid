/**
 * useGameStore - Zustand 全局状态
 *
 * 桥接 UI 层（React）与游戏层（GameEngine）
 * - GameEngine 通过 actions 通知 UI 状态变化
 * - UI 通过 actions 触发 GameEngine 行为（start/pause/restart）
 * - 持久化 highScore + audioEnabled + theme + skin + difficulty 到 localStorage
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GamePhase, ThemeId, BirdSkin, Difficulty } from '../config';

interface GameStore {
  // ============ 状态 ============
  /** 当前游戏阶段 */
  phase: GamePhase;
  /** 当前局分数 */
  score: number;
  /** 历史最高分 */
  highScore: number;
  /** 本局是否破纪录 */
  isNewRecord: boolean;
  /** 音效是否开启 */
  audioEnabled: boolean;
  /** 当前主题 */
  theme: ThemeId;
  /** 当前皮肤 */
  skin: BirdSkin;
  /** 当前难度 */
  difficulty: Difficulty;

  // ============ actions（GameEngine 调用）============
  setPhase: (phase: GamePhase) => void;
  setScore: (score: number, highScore: number, isNewRecord: boolean) => void;

  // ============ actions（UI 调用）============
  toggleAudio: () => void;
  setAudioEnabled: (enabled: boolean) => void;
  setTheme: (theme: ThemeId) => void;
  setSkin: (skin: BirdSkin) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  /** 重置局状态（用于开始新游戏前清空 isNewRecord） */
  resetRound: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      // 初始状态
      phase: 'menu',
      score: 0,
      highScore: 0,
      isNewRecord: false,
      audioEnabled: true,
      theme: 'day',
      skin: 'bird',
      difficulty: 'classic',

      // GameEngine 回调
      setPhase: (phase) => set({ phase }),
      setScore: (score, highScore, isNewRecord) =>
        set({ score, highScore, isNewRecord }),

      // UI 回调
      toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
      setAudioEnabled: (enabled) => set({ audioEnabled: enabled }),
      setTheme: (theme) => set({ theme }),
      setSkin: (skin) => set({ skin }),
      setDifficulty: (difficulty) => set({ difficulty }),
      resetRound: () => set({ score: 0, isNewRecord: false }),
    }),
    {
      name: 'flappybird:store',
      // 只持久化 highScore / audioEnabled / theme / skin / difficulty
      partialize: (s) => ({
        highScore: s.highScore,
        audioEnabled: s.audioEnabled,
        theme: s.theme,
        skin: s.skin,
        difficulty: s.difficulty,
      }),
    }
  )
);
