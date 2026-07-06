import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App routing', () => {
  it('renders Positions list at /positions', () => {
    window.history.pushState({}, '', '/positions');
    render(<App />);
    expect(screen.getByText('Posiciones')).toBeInTheDocument();
  });

  it('renders PositionDetails at /positions/:id', () => {
    window.history.pushState({}, '', '/positions/5');
    render(<App />);
    // PositionDetails fetches data on mount; assert the route matched via its
    // synchronous loading state rather than mocking services at this level.
    expect(screen.getByTestId('position-details-loading')).toBeInTheDocument();
  });
});
