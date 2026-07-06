import React from 'react';
import { render, screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom';
import PositionDetails from './PositionDetails';
import { positionService } from '../services/positionService';

jest.mock('../services/positionService');

const mockGetInterviewFlow = positionService.getInterviewFlow as jest.Mock;
const mockGetCandidates = positionService.getCandidates as jest.Mock;

const interviewFlowData = {
  positionName: 'Senior backend engineer',
  interviewFlow: {
    id: 1,
    description: 'Standard development interview process',
    interviewSteps: [
      { id: 2, interviewFlowId: 1, interviewTypeId: 2, name: 'Technical Interview', orderIndex: 2 },
      { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Initial Screening', orderIndex: 1 },
    ],
  },
};

const candidatesData = [
  { id: 1, applicationId: 10, fullName: 'Jane Smith', currentInterviewStep: 'Technical Interview', averageScore: 4 },
  { id: 2, applicationId: 11, fullName: 'Carlos García', currentInterviewStep: 'Initial Screening', averageScore: 0 },
];

const renderWithRoute = (extraRoutes: React.ReactNode = null, id = '1') =>
  render(
    <MemoryRouter initialEntries={[`/positions/${id}`]}>
      <Routes>
        {extraRoutes}
        <Route path="/positions/:id" element={<PositionDetails />} />
      </Routes>
    </MemoryRouter>
  );

const NavButton: React.FC<{ to: string }> = ({ to }) => {
  const navigate = useNavigate();
  return <button onClick={() => navigate(to)}>go-to {to}</button>;
};

const renderWithNavigableRoute = (initialId = '1') =>
  render(
    <MemoryRouter initialEntries={[`/positions/${initialId}`]}>
      <NavButton to="/positions/2" />
      <Routes>
        <Route path="/positions/:id" element={<PositionDetails />} />
      </Routes>
    </MemoryRouter>
  );

describe('PositionDetails', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows a loading state before interviewFlow and candidates resolve', () => {
    mockGetInterviewFlow.mockReturnValue(new Promise(() => {}));
    mockGetCandidates.mockReturnValue(new Promise(() => {}));

    renderWithRoute();

    expect(screen.getByTestId('position-details-loading')).toBeInTheDocument();
  });

  it('renders position title and ordered columns once interviewFlow resolves', async () => {
    mockGetInterviewFlow.mockResolvedValueOnce(interviewFlowData);
    mockGetCandidates.mockReturnValue(new Promise(() => {}));

    renderWithRoute();

    await waitFor(() => expect(screen.getByText('Senior backend engineer')).toBeInTheDocument());

    const headings = screen.getAllByRole('heading', { level: 5 });
    expect(headings.map((h) => h.textContent)).toEqual(['Initial Screening', 'Technical Interview']);
  });

  it('renders each column full-width below the sm breakpoint (mobile stacking)', async () => {
    mockGetInterviewFlow.mockResolvedValueOnce(interviewFlowData);
    mockGetCandidates.mockReturnValue(new Promise(() => {}));

    renderWithRoute();

    await waitFor(() => expect(screen.getByText('Senior backend engineer')).toBeInTheDocument());

    const columnWrappers = document.querySelectorAll('.col-12');
    expect(columnWrappers).toHaveLength(2);
  });

  it('shows a position-specific error message when getInterviewFlow rejects', async () => {
    mockGetInterviewFlow.mockRejectedValueOnce(new Error('Position not found'));
    mockGetCandidates.mockResolvedValueOnce([]);

    renderWithRoute();

    await waitFor(() => expect(screen.getByTestId('position-error')).toBeInTheDocument());
  });

  it('shows the real error message instead of hardcoding "Position not found" for non-404 failures', async () => {
    mockGetInterviewFlow.mockRejectedValueOnce(new Error('Error retrieving interview flow'));
    mockGetCandidates.mockResolvedValueOnce([]);

    renderWithRoute();

    await waitFor(() => expect(screen.getByTestId('position-error')).toBeInTheDocument());
    expect(screen.getByText('Error retrieving interview flow')).toBeInTheDocument();
    expect(screen.queryByText('Position not found')).not.toBeInTheDocument();
  });

  it('back arrow on the error state navigates to /positions (no dead end)', async () => {
    mockGetInterviewFlow.mockRejectedValueOnce(new Error('Position not found'));
    mockGetCandidates.mockResolvedValueOnce([]);

    renderWithRoute(<Route path="/positions" element={<div>Positions list page</div>} />);

    await waitFor(() => expect(screen.getByTestId('position-error')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /back/i }));

    expect(screen.getByText('Positions list page')).toBeInTheDocument();
  });

  it('groups candidates correctly even when getCandidates resolves before getInterviewFlow (race condition)', async () => {
    // getCandidates resolves immediately; getInterviewFlow resolves only after a delay,
    // reproducing the real-world case where the candidates response wins the race.
    mockGetCandidates.mockResolvedValueOnce(candidatesData);
    mockGetInterviewFlow.mockImplementationOnce(
      () => new Promise((resolve) => setTimeout(() => resolve(interviewFlowData), 20))
    );

    renderWithRoute();

    await waitFor(() => expect(screen.getByText('Senior backend engineer')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('Jane Smith')).toBeInTheDocument());

    const technicalColumn = screen.getByText('Technical Interview').closest('div')!;
    expect(within(technicalColumn.parentElement as HTMLElement).getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.queryByTestId('unmatched-candidates')).not.toBeInTheDocument();
  });

  it('does not let a stale response for a previous :id overwrite the board after navigating to a new position', async () => {
    const position2Data = {
      positionName: 'Data Scientist',
      interviewFlow: { id: 2, description: 'Data science interview process', interviewSteps: [] },
    };

    mockGetInterviewFlow.mockImplementation((id: string) => {
      if (id === '1') {
        // position 1's response resolves late, arriving after navigation to position 2
        return new Promise((resolve) => setTimeout(() => resolve(interviewFlowData), 50));
      }
      return Promise.resolve(position2Data);
    });
    mockGetCandidates.mockImplementation((id: string) => {
      if (id === '1') {
        return new Promise((resolve) => setTimeout(() => resolve(candidatesData), 50));
      }
      return Promise.resolve([]);
    });

    renderWithNavigableRoute('1');

    await act(async () => {
      await userEvent.click(screen.getByText('go-to /positions/2'));
    });

    // give position 1's delayed (50ms) promises time to resolve too, so both requests
    // have definitely settled by the time we assert final state
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 80));
    });

    expect(screen.getByText('Data Scientist')).toBeInTheDocument();
    expect(screen.queryByText('Senior backend engineer')).not.toBeInTheDocument();
    expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument();
  });

  it('shows a candidates-specific error while still rendering position title/columns', async () => {
    mockGetInterviewFlow.mockResolvedValueOnce(interviewFlowData);
    mockGetCandidates.mockRejectedValueOnce(new Error('Error retrieving candidates'));

    renderWithRoute();

    await waitFor(() => expect(screen.getByText('Senior backend engineer')).toBeInTheDocument());
    expect(screen.getByTestId('candidates-error')).toBeInTheDocument();
  });

  it('groups candidates into columns by matching currentInterviewStep to column name, surfacing unmatched candidates', async () => {
    mockGetInterviewFlow.mockResolvedValueOnce(interviewFlowData);
    mockGetCandidates.mockResolvedValueOnce([
      ...candidatesData,
      { id: 3, applicationId: 12, fullName: 'Unmatched Person', currentInterviewStep: 'Nonexistent Step', averageScore: 2 },
    ]);

    renderWithRoute();

    await waitFor(() => expect(screen.getByText('Jane Smith')).toBeInTheDocument());
    expect(screen.getByText('Carlos García')).toBeInTheDocument();
    expect(screen.getByTestId('unmatched-candidates')).toBeInTheDocument();
    expect(screen.getByText('Unmatched Person')).toBeInTheDocument();
    // Unmatched candidates render as the same styled CandidateCard as matched ones (score dots), not plain text
    expect(screen.getAllByTestId('score-dot').length).toBeGreaterThan(0);
    const unmatchedSection = screen.getByTestId('unmatched-candidates');
    expect(unmatchedSection.querySelector('.card')).not.toBeNull();
    // Unmatched is a real Droppable/Draggable target (stepId -1), not a dead end outside DragDropContext
    expect(unmatchedSection.querySelector('[data-rfd-droppable-id="-1"]')).not.toBeNull();
    expect(unmatchedSection.querySelector('[data-rfd-draggable-id="3"]')).not.toBeNull();
  });

  it('back arrow navigates to /positions', async () => {
    mockGetInterviewFlow.mockResolvedValueOnce(interviewFlowData);
    mockGetCandidates.mockResolvedValueOnce([]);

    renderWithRoute(<Route path="/positions" element={<div>Positions list page</div>} />);

    await waitFor(() => expect(screen.getByText('Senior backend engineer')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /back/i }));

    expect(screen.getByText('Positions list page')).toBeInTheDocument();
  });
});
