import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

describe('Marugame Udon V12 — Core Customer Flows & State Synchronization', () => {
  it('switches hero slides manually, syncs CTA label to exact builder base, and respects non-base dishes', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Niku Udon' })).toBeInTheDocument();
    expect(screen.getByTestId('hero-primary-cta')).toHaveTextContent('Rakit Niku');

    // Clicking Rakit Niku sets Builder base to Niku (NOT Kake!)
    await user.click(screen.getByTestId('hero-primary-cta'));
    expect(screen.getByTestId('base-option-niku')).toHaveAttribute('aria-checked', 'true');

    // Switching to Beef Curry updates CTA to Rakit Beef Curry
    await user.click(screen.getByRole('tab', { name: /Beef Curry/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Beef Curry Udon' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('hero-primary-cta')).toHaveTextContent('Rakit Beef Curry');

    // Spicy Tori Baitan has no identical base -> shows explicit "Pilih dasar udon" CTA
    await user.click(screen.getByRole('button', { name: 'Hidangan berikutnya' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Spicy Tori Baitan/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('hero-primary-cta')).toHaveTextContent('Pilih dasar udon');

    await user.click(screen.getByTestId('hero-primary-cta'));
    expect(screen.getByTestId('builder-entry-banner')).toHaveTextContent(
      /belum tersedia sebagai dasar racikan/i,
    );

    // Manually choosing any base dismisses the entry banner cleanly
    await user.click(screen.getByTestId('base-option-kake'));
    expect(screen.queryByTestId('builder-entry-banner')).not.toBeInTheDocument();
  }, 15000);

  it('builds a custom meal across bowl, dual plates, and sauce cups, manages Pilihanmu & undoable reset, saves to Simpanan', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId('base-option-niku'));
    await user.click(screen.getByTestId('side-option-ebi-tempura'));
    await user.click(screen.getByTestId('side-option-chicken-katsu'));

    const plate = screen.getByTestId('tempura-plate-droppable');
    expect(within(plate).getByTestId('plate-ingredient-ebi-tempura')).toBeInTheDocument();
    expect(within(plate).getByTestId('plate-ingredient-chicken-katsu')).toBeInTheDocument();

    // Add Topping -> bowl
    await user.click(screen.getByRole('tab', { name: 'Topping' }));
    await user.click(screen.getByTestId('side-option-demo-soft-egg'));
    const bowl = screen.getByTestId('bowl-droppable');
    expect(within(bowl).getByTestId('bowl-ingredient-demo-soft-egg')).toBeInTheDocument();

    // Add Saus -> ceramic sauce cup
    await user.click(screen.getByRole('tab', { name: 'Saus' }));
    await user.click(screen.getByTestId('side-option-demo-spicy-mayo'));
    const sauceTray = screen.getByTestId('sauce-tray-droppable');
    expect(within(sauceTray).getByTestId('sauce-ingredient-demo-spicy-mayo')).toBeInTheDocument();

    // Cross-category Pilihanmu (4) panel shows items across all tabs & allows removal
    const pilihanmuBtn = screen.getByTestId('builder-pilihanmu-toggle');
    expect(pilihanmuBtn).toHaveTextContent('Pilihanmu (4)');
    await user.click(pilihanmuBtn);
    const drawerList = screen.getByTestId('builder-selected-drawer');
    expect(within(drawerList).getByText('Ebi Tempura')).toBeInTheDocument();
    expect(within(drawerList).getByText('Spicy Mayo')).toBeInTheDocument();

    // Save racikan -> opens overflow-safe summary modal with bowl + plate + sauce cups
    await user.click(screen.getByTestId('builder-save-btn'));
    expect(screen.getByTestId('header-bag-count')).toHaveTextContent('1');
    const receipt = screen.getByTestId('saved-receipt-card');
    expect(within(receipt).getByRole('heading', { name: 'Niku Udon' })).toBeInTheDocument();
    expect(within(receipt).getByText('+ Ebi Tempura')).toBeInTheDocument();
    expect(within(receipt).getByTestId('assembled-meal-md')).toBeInTheDocument();
    expect(within(receipt).getByTestId('summary-tempura-plate')).toBeInTheDocument();
    expect(within(receipt).getByTestId('summary-sauce-tray')).toBeInTheDocument();

    // Open Simpanan drawer directly from saved summary
    await user.click(within(receipt).getByTestId('summary-open-simpanan-btn'));
    const drawer = screen.getByTestId('bag-drawer');
    expect(within(drawer).getByText('Racikan Niku Udon')).toBeInTheDocument();
    expect(within(drawer).getByTestId('assembled-meal-sm')).toBeInTheDocument();

    // Increment qty
    await user.click(
      within(drawer).getByRole('button', { name: /Tambah jumlah Racikan Niku Udon/i }),
    );
    expect(screen.getByTestId('header-bag-count')).toHaveTextContent('2');

    // Escape closes Simpanan drawer
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('bag-drawer')).not.toBeInTheDocument();

    // Undoable Reset restores all selected items cleanly
    await user.click(screen.getByTestId('builder-reset-btn'));
    expect(screen.getByTestId('builder-pilihanmu-toggle')).toHaveTextContent('Pilihanmu (0)');
    await user.click(within(screen.getByTestId('builder-undo-bar')).getByRole('button', { name: /Batalkan/i }));
    expect(screen.getByTestId('builder-pilihanmu-toggle')).toHaveTextContent('Pilihanmu (4)');
  }, 15000);

  it('filters and searches menu items including Indonesian labels and displays nationwide outlet CTA first', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('searchbox', { name: 'Cari menu' });
    await user.type(searchInput, 'katsu');

    const grid = screen.getByTestId('menu-grid');
    expect(within(grid).getAllByRole('article')).toHaveLength(3);

    await user.clear(searchInput);
    await user.click(screen.getByRole('button', { name: 'Tempura', pressed: false }));
    expect(within(screen.getByTestId('menu-grid')).getAllByRole('article')).toHaveLength(10);

    await user.type(searchInput, 'ramen-tidak-ada');
    expect(screen.getByText('Menu tidak ditemukan')).toBeInTheDocument();

    expect(screen.getByTestId('outlet-nationwide-cta')).toHaveTextContent(
      'Cari outlet di seluruh Indonesia',
    );
  }, 15000);
});
