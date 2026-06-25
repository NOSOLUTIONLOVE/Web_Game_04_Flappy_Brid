import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Overlays } from '../Overlays';
import { useGameStore } from '../../store/useGameStore';
import { EngineContext } from '../FlappyCanvas';
import type { GameEngine } from '../../engine/GameEngine';

function createMockEngine() {
  return {
    startGame: vi.fn(),
    backToMenu: vi.fn(),
    togglePause: vi.fn(),
    applyTheme: vi.fn(),
    applySkin: vi.fn(),
    setDifficulty: vi.fn(),
    getAudio: vi.fn(() => ({ setEnabled: vi.fn() })),
  } as unknown as GameEngine;
}

function renderWithEngine(ui: React.ReactNode) {
  return render(<EngineContext.Provider value={createMockEngine()}>{ui}</EngineContext.Provider>);
}

describe('Overlays', () => {
  beforeEach(() => {
    useGameStore.setState({
      phase: 'menu',
      score: 0,
      highScore: 0,
      isNewRecord: false,
      audioEnabled: true,
      theme: 'day',
      skin: 'bird',
      difficulty: 'classic',
    });
  });

  it('phase=menu 时渲染主菜单（含开始游戏按钮）', () => {
    renderWithEngine(<Overlays />);
    expect(screen.getByText('开始游戏')).toBeInTheDocument();
  });

  it('phase=paused 时渲染暂停遮罩（含 PAUSED 文字）', () => {
    useGameStore.setState({ phase: 'paused' });
    renderWithEngine(<Overlays />);
    expect(screen.getByText('PAUSED')).toBeInTheDocument();
  });

  it('phase=over 时渲染 GameOverModal（含 GAME OVER）', () => {
    useGameStore.setState({ phase: 'over' });
    renderWithEngine(<Overlays />);
    expect(screen.getByText('GAME OVER')).toBeInTheDocument();
  });

  it('phase=playing 时不渲染任何遮罩', () => {
    useGameStore.setState({ phase: 'playing' });
    renderWithEngine(<Overlays />);
    expect(screen.queryByText('开始游戏')).not.toBeInTheDocument();
    expect(screen.queryByText('PAUSED')).not.toBeInTheDocument();
    expect(screen.queryByText('GAME OVER')).not.toBeInTheDocument();
  });
});
