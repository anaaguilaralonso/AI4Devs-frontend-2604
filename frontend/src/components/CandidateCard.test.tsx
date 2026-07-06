import React from 'react';
import { render, screen } from '@testing-library/react';
import CandidateCard from './CandidateCard';

describe('CandidateCard', () => {
  it('renders full name and one score dot per point', () => {
    render(<CandidateCard fullName="Jane Smith" averageScore={4} />);

    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getAllByTestId('score-dot')).toHaveLength(4);
  });

  it('renders zero dots when averageScore is 0', () => {
    render(<CandidateCard fullName="Carlos García" averageScore={0} />);

    expect(screen.queryAllByTestId('score-dot')).toHaveLength(0);
  });
});
