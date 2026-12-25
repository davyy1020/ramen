import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

describe('Marugame Udon Redesign Prototype — Core User Flows', () => {
  it('switches hero slides manually and keeps title synced', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Niku Udon' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Beef Curry/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Beef Curry Udon' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Hidangan berikutnya' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Spicy Tori Baitan/i }),
    ).toBeInTheDocument();
  });

  it('builds a custom bowl, saves to bag, and manages quantities inside BagDrawer', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId('base-option-niku'));
    // Tempura items plate onto the physical ceramic serving plate
    await user.click(screen.getByTestId('side-option-ebi-tempura'));
    await user.click(screen.getByTestId('side-option-chicken-katsu'));

    const plate = screen.getByTestId('tempura-plate-droppable');
    expect(within(plate).getByTestId('plate-ingredient-ebi-tempura')).toBeInTheDocument();
    expect(within(plate).getByTestId('plate-ingredient-chicken-katsu')).toBeInTheDocument();

    // Topping items plate directly inside the blue-and-white ceramic udon bowl
    await user.click(screen.getByRole('tab', { name: 'Topping' }));
    await user.click(screen.getByTestId('side-option-demo-soft-egg'));
    const bowl = screen.getByTestId('bowl-droppable');
    expect(within(bowl).getByTestId('bowl-ingredient-demo-soft-egg')).toBeInTheDocument();

    await user.click(screen.getByTestId('builder-save-btn'));
    expect(screen.getByTestId('header-bag-count')).toHaveTextContent('1');
    const receipt = screen.getByTestId('saved-receipt-card');
    expect(within(receipt).getByRole('heading', { name: 'Niku Udon' })).toBeInTheDocument();
    expect(within(receipt).getByText('+ Ebi Tempura')).toBeInTheDocument();
    expect(within(receipt).getByTestId('assembled-meal-md')).toBeInTheDocument();
    expect(within(receipt).getByTestId('summary-tempura-plate')).toBeInTheDocument();

    // Open bag drawer directly from the saved receipt card
    await user.click(within(receipt).getByRole('button', { name: /Buka Bag Demo/i }));
    const drawer = screen.getByTestId('bag-drawer');
    expect(within(drawer).getByText('Racikan Niku Udon')).toBeInTheDocument();
    expect(within(drawer).getByTestId('assembled-meal-sm')).toBeInTheDocument();
    expect(within(drawer).getByText(/Chicken Katsu.*Ebi Tempura/i)).toBeInTheDocument();

    // Increment qty
    await user.click(within(drawer).getByRole('button', { name: /Tambah jumlah Racikan Niku Udon/i }));
    expect(screen.getByTestId('header-bag-count')).toHaveTextContent('2');

    // Escape closes drawer
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('bag-drawer')).not.toBeInTheDocument();
  });

  it('filters and searches menu items and handles empty search state', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('searchbox', { name: 'Cari menu' });
    await user.type(searchInput, 'kakiage');

    const grid = screen.getByTestId('menu-grid');
    expect(within(grid).getByText('Kakiage Tempura')).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'ramen-tidak-ada');
    expect(screen.getByText('Menu tidak ditemukan')).toBeInTheDocument();
  });
});
