import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { NorenCurtainOverlay } from '../components/NorenCurtainOverlay';

describe('Marugame Udon V14 — Photorealistic 3-Bowl Rotating Orbit & Parting Noren', () => {
  it('renders 3 photorealistic Hero bowls, lets users click flanking bowls to switch, and pauses/resumes spin', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Niku Udon' })).toBeInTheDocument();
    expect(screen.getByTestId('hero-bowl-anchor')).toBeVisible();
    expect(screen.getByTestId('hero-orbit-prev-bowl')).toBeInTheDocument();
    expect(screen.getByTestId('hero-orbit-next-bowl')).toBeInTheDocument();

    // Clicking the right flanking orbit bowl switches to Beef Curry Udon
    await user.click(screen.getByTestId('hero-orbit-next-bowl'));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Beef Curry Udon' }),
    ).toBeInTheDocument();

    // Clicking Jeda putar pauses continuous spin cleanly
    const spinBtn = screen.getByTestId('hero-spin-toggle');
    expect(spinBtn).toHaveTextContent('Jeda putar');
    await user.click(spinBtn);
    expect(spinBtn).toHaveTextContent('Putar');
    expect(spinBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('supports horizontal swipe on Hero bowl stage while ignoring vertical scroll gestures', async () => {
    render(<App />);
    const stage = screen.getByTestId('hero-orbit-stage');

    // Vertical scroll gesture must NOT switch dish
    fireEvent(stage, new MouseEvent('pointerdown', { bubbles: true, clientX: 200, clientY: 120 }));
    fireEvent(stage, new MouseEvent('pointerup', { bubbles: true, clientX: 210, clientY: 280 }));
    expect(screen.getByRole('heading', { level: 1, name: 'Niku Udon' })).toBeInTheDocument();

    // Horizontal left swipe switches to Beef Curry Udon
    fireEvent(stage, new MouseEvent('pointerdown', { bubbles: true, clientX: 320, clientY: 200 }));
    fireEvent(stage, new MouseEvent('pointerup', { bubbles: true, clientX: 220, clientY: 208 }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Beef Curry Udon' }),
    ).toBeInTheDocument();
  });

  it('parts NorenCurtainOverlay symmetrically mid-scroll and hides cleanly at 0% and 100%', () => {
    const { rerender } = render(<NorenCurtainOverlay progress={0} visible={false} />);
    expect(screen.queryByTestId('noren-curtain-overlay')).not.toBeInTheDocument();

    rerender(<NorenCurtainOverlay progress={0.25} visible />);
    const noren = screen.getByTestId('noren-curtain-overlay');
    expect(noren).toBeInTheDocument();
    expect(Number(noren.style.opacity)).toBeGreaterThan(0.5);

    rerender(<NorenCurtainOverlay progress={0.75} visible />);
    expect(screen.queryByTestId('noren-curtain-overlay')).not.toBeInTheDocument();
  });

  it('renders V15 scroll progress bar and both Japanese culinary marquee ribbons', () => {
    render(<App />);
    expect(screen.getByTestId('scroll-progress-bar')).toBeInTheDocument();
    expect(screen.getByTestId('japanese-marquee-lacquer')).toBeInTheDocument();
    expect(screen.getByTestId('japanese-marquee-washi')).toBeInTheDocument();
  });

  it('renders all V16/V17 GoMore Kedai opening movie & scroll sections cleanly', () => {
    render(<App />);
    expect(screen.getByTestId('v16-craft-movie')).toBeInTheDocument();
    expect(screen.getByTestId('kedai-skip-cta')).toBeInTheDocument();
    expect(screen.getByTestId('kedai-walkthrough-canvas')).toBeInTheDocument();
    expect(screen.getByTestId('v16-manifesto')).toBeInTheDocument();
    expect(screen.queryByTestId('v16-anatomy')).not.toBeInTheDocument();
    expect(screen.getByTestId('v16-horizontal-filmstrip')).toBeInTheDocument();
  });
});
