/**
 * FlappyCanvas - Canvas 挂载点 + GameEngine 生命周期管理
 *
 * 职责：
 * - 渲染 <canvas> 元素（400×600）
 * - useEffect 实例化 GameEngine，卸载时清理
 * - 通过 Context 暴露 engine 实例给子组件（HUD/Overlays）
 * - 同步 store（audioEnabled/theme/skin/difficulty）到 engine
 */

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { useGameStore } from '../store/useGameStore';
import { HUD } from './HUD';
import { Overlays } from './Overlays';

// eslint-disable-next-line react-refresh/only-export-components -- 测试需要导出 EngineContext 用于注入 mock
export const EngineContext = createContext<GameEngine | null>(null);

/** 获取 GameEngine 实例（必须在 FlappyCanvas 内使用） */
export function useEngine(): GameEngine {
  const engine = useContext(EngineContext);
  if (!engine) {
    throw new Error('useEngine must be used within FlappyCanvas');
  }
  return engine;
}

export function FlappyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<GameEngine | null>(null);

  // 实例化引擎（一次性）
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initialTheme = useGameStore.getState().theme;
    const initialSkin = useGameStore.getState().skin;
    const initialDifficulty = useGameStore.getState().difficulty;

    const e = new GameEngine({
      canvas,
      callbacks: {
        onPhaseChange: (p) => useGameStore.getState().setPhase(p),
        onScoreChange: (s, h, isNew) => useGameStore.getState().setScore(s, h, isNew),
      },
      initialTheme,
      initialSkin,
      initialDifficulty,
    });
    setEngine(e);
    e.start();

    return () => {
      e.stop();
      setEngine(null);
    };
  }, []);

  // 同步 store → engine
  const audioEnabled = useGameStore((s) => s.audioEnabled);
  const theme = useGameStore((s) => s.theme);
  const skin = useGameStore((s) => s.skin);
  const difficulty = useGameStore((s) => s.difficulty);

  useEffect(() => {
    if (engine) engine.applyTheme(theme);
  }, [theme, engine]);

  useEffect(() => {
    if (engine) engine.applySkin(skin);
  }, [skin, engine]);

  useEffect(() => {
    if (engine) engine.setDifficulty(difficulty);
  }, [difficulty, engine]);

  useEffect(() => {
    if (engine) engine.getAudio().setEnabled(audioEnabled);
  }, [audioEnabled, engine]);

  return (
    <EngineContext.Provider value={engine}>
      <div className="space-y-4">
        <HUD />
        <div className="relative mx-auto canvas-container" style={{ width: 400, height: 600 }}>
          <canvas
            ref={canvasRef}
            width={400}
            height={600}
            className="rounded-xl ring-1 ring-white/10 shadow-2xl shadow-purple-500/20"
          />
          {engine && <Overlays />}
        </div>
      </div>
    </EngineContext.Provider>
  );
}
