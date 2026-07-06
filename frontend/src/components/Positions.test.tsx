import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Positions from './Positions';

describe('Positions navigation', () => {
  it('navigates to /positions/:id when "Ver proceso" is clicked', async () => {
    render(
      <MemoryRouter initialEntries={['/positions']}>
        <Routes>
          <Route path="/positions" element={<Positions />} />
          <Route path="/positions/:id" element={<div>Details page</div>} />
        </Routes>
      </MemoryRouter>
    );

    const buttons = screen.getAllByRole('button', { name: 'Ver proceso' });
    await userEvent.click(buttons[0]);

    expect(screen.getByText('Details page')).toBeInTheDocument();
  });
});
