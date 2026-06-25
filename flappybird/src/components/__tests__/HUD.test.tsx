import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HUD } from '../HUD';
import { useGameStore } from '../../store/useGameStore';

describe('HUD', () => {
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

  it('渲染 FLAPPY BIRD 标题', () => {
    render(<HUD />);
    // HUD 里有标题
    expect(screen.getAllByText('FLAPPY BIRD').length).toBeGreaterThan(0);
  });

  it('显示 Score 标签', () => {
    render(<HUD />);
    expect(screen.getByText('Score')).toBeInTheDocument();
  });

  it('显示 Best 标签', () => {
    render(<HUD />);
    expect(screen.getByText('Best')).toBeInTheDocument();
  });

  it('显示当前分数', () => {
    useGameStore.setState({ score: 7 });
    render(<HUD />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('未破纪录时不显示 NEW! 徽章', () => {
    useGameStore.setState({ isNewRecord: false });
    render(<HUD />);
    expect(screen.queryByText('NEW!')).not.toBeInTheDocument();
  });

  it('破纪录时显示 NEW! 徽章', () => {
    useGameStore.setState({ isNewRecord: true });
    render(<HUD />);
    expect(screen.getByText('NEW!')).toBeInTheDocument();
  });

  it('显示音效按钮', () => {
    render(<HUD />);
    expect(screen.getByLabelText('关闭音效')).toBeInTheDocument();
  });

  it('音效关闭时显示开启音效按钮', () => {
    useGameStore.setState({ audioEnabled: false });
    render(<HUD />);
    expect(screen.getByLabelText('开启音效')).toBeInTheDocument();
  });
});
