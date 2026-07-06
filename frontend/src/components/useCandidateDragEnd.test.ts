import { renderHook, act } from '@testing-library/react';
import { useCandidateDragEnd } from './useCandidateDragEnd';
import { candidateService } from '../services/candidateService';
import { CandidatesByStep } from './positionBoardDragEnd';

jest.mock('../services/candidateService');

const mockUpdateCandidateStage = candidateService.updateCandidateStage as jest.Mock;

describe('useCandidateDragEnd', () => {
  const initial: CandidatesByStep = {
    1: [{ id: 1, applicationId: 10, fullName: 'Jane Smith', averageScore: 4 }],
    2: [],
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('optimistically moves the candidate and keeps it on success', async () => {
    mockUpdateCandidateStage.mockResolvedValueOnce({});
    let state = initial;
    const setState = (value: CandidatesByStep | ((current: CandidatesByStep) => CandidatesByStep)) => {
      state = typeof value === 'function' ? (value as (current: CandidatesByStep) => CandidatesByStep)(state) : value;
    };

    const { result } = renderHook(() => useCandidateDragEnd(state, setState));

    await act(async () => {
      await result.current.handleDragEnd({
        draggableId: '1',
        source: { droppableId: '1' },
        destination: { droppableId: '2' },
      });
    });

    expect(state[1]).toEqual([]);
    expect(state[2]).toHaveLength(1);
    expect(mockUpdateCandidateStage).toHaveBeenCalledWith(1, 10, 2);
    expect(result.current.dragError).toBeNull();
  });

  it('reverts to the original column and sets an error on failure', async () => {
    mockUpdateCandidateStage.mockRejectedValueOnce(new Error('network error'));
    let state = initial;
    const setState = (value: CandidatesByStep | ((current: CandidatesByStep) => CandidatesByStep)) => {
      state = typeof value === 'function' ? (value as (current: CandidatesByStep) => CandidatesByStep)(state) : value;
    };

    const { result } = renderHook(() => useCandidateDragEnd(state, setState));

    await act(async () => {
      await result.current.handleDragEnd({
        draggableId: '1',
        source: { droppableId: '1' },
        destination: { droppableId: '2' },
      });
    });

    expect(state[1]).toEqual(initial[1]);
    expect(result.current.dragError).toBe('Error updating candidate stage');
  });

  it('does not let a failed revert clobber a different candidate\'s already-applied concurrent move', async () => {
    const concurrentInitial: CandidatesByStep = {
      1: [{ id: 1, applicationId: 10, fullName: 'A', averageScore: 1 }],
      2: [{ id: 2, applicationId: 20, fullName: 'B', averageScore: 2 }],
      3: [],
    };

    let state = concurrentInitial;
    const setState = (value: CandidatesByStep | ((current: CandidatesByStep) => CandidatesByStep)) => {
      state = typeof value === 'function' ? (value as (current: CandidatesByStep) => CandidatesByStep)(state) : value;
    };

    let rejectA: (error: unknown) => void = () => {};
    mockUpdateCandidateStage.mockImplementation((candidateId: number) => {
      if (candidateId === 1) {
        return new Promise((_resolve, reject) => {
          rejectA = reject;
        });
      }
      return Promise.resolve({});
    });

    const { result, rerender } = renderHook(() => useCandidateDragEnd(state, setState));

    // Drag A (candidate 1) from column 1 to column 2 — optimistic move applied
    // synchronously, request left pending (rejectA captured, not yet called).
    let dragAPromise!: Promise<void>;
    act(() => {
      dragAPromise = result.current.handleDragEnd({
        draggableId: '1',
        source: { droppableId: '1' },
        destination: { droppableId: '2' },
      });
    });
    rerender();

    // Drag B (candidate 2) from column 2 to column 3 using the fresh closure —
    // its request resolves immediately.
    await act(async () => {
      await result.current.handleDragEnd({
        draggableId: '2',
        source: { droppableId: '2' },
        destination: { droppableId: '3' },
      });
    });
    rerender();

    // Now A's request fails.
    await act(async () => {
      rejectA(new Error('network error'));
      await dragAPromise;
    });

    expect(state[3].map((c) => c.fullName)).toEqual(['B']);
    expect(state[1].map((c) => c.fullName)).toEqual(['A']);
    expect(state[2]).toHaveLength(0);
  });
});
