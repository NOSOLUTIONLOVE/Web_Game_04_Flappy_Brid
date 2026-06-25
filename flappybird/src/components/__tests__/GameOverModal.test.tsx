import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GameOverModal } from '../GameOverModal';
import { useGameStore } from '../../store/useGameStore';
import { EngineContext } from '../FlappyCanvas';
import type { GameEngine } from '../../engine/GameEngine';

// Mock engine
function createMockEngine() {
  return {
    startGame: vi.fn(),
    backToMenu: vi.fn(),
  } as unknown as GameEngine;
}

function renderWithEngine(ui: React.ReactNode, engine: GameEngine = createMockEngine()) {
  return render(<EngineContext.Provider value={engine}>{ui}</EngineContext.Provider>);
}

describe('GameOverModal', () => {
  beforeEach(() => {
    useGameStore.setState({
      phase: 'over',
      score: 0,
      highScore: 0,
      isNewRecord: false,
      audioEnabled: true,
      theme: 'day',
      skin: 'bird',
      difficulty: 'classic',
    });
  });

  it('phase=over 时渲染 GAME OVER 文字', () => {
    renderWithEngine(<GameOverModal />);
    expect(screen.getByText('GAME OVER')).toBeInTheDocument();
  });

  it('显示本局分数', () => {
    useGameStore.setState({ score: 42 });
    renderWithEngine(<GameOverModal />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('显示最高分', () => {
    useGameStore.setState({ highScore: 99 });
    renderWithEngine(<GameOverModal />);
    expect(screen.getByText('99')).toBeInTheDocument();
  });

  it('破纪录时显示 NEW RECORD 徽章', () => {
    useGameStore.setState({ isNewRecord: true });
    renderWithEngine(<GameOverModal />);
    expect(screen.getByText('NEW RECORD!')).toBeInTheDocument();
  });

  it('未破纪录时不显示 NEW RECORD 徽章', () => {
    useGameStore.setState({ isNewRecord: false });
    renderWithEngine(<GameOverModal />);
    expect(screen.queryByText('NEW RECORD!')).not.toBeInTheDocument();
  });

  it('点击"再来一局"调用 engine.startGame', async () => {
    const engine = createMockEngine();
    renderWithEngine(<GameOverModal />, engine);
    const btn = screen.getByText('再来一局');
    btn.click();
    expect(engine.startGame).toHaveBeenCalledTimes(1);
  });

  it('点击"回主菜单"调用 engine.backToMenu', async () => {
    const engine = createMockEngine();
    renderWithEngine(<GameOverModal />, engine);
    const btn = screen.getByText('回主菜单');
    btn.click();
    expect(engine.backToMenu).toHaveBeenCalledTimes(1);
  });
});
