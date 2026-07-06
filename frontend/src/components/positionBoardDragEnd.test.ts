import { moveCandidateBetweenSteps } from './positionBoardDragEnd';

describe('moveCandidateBetweenSteps', () => {
  const candidatesByStep = {
    1: [{ id: 1, applicationId: 10, fullName: 'Jane Smith', averageScore: 4 }],
    2: [],
  };

  it('moves the candidate from source to destination step, removing it from the source list', () => {
    const result = moveCandidateBetweenSteps(candidatesByStep, {
      draggableId: '1',
      source: { droppableId: '1' },
      destination: { droppableId: '2' },
    });

    expect(result).not.toBeNull();
    expect(result!.updated[1]).toEqual([]);
    expect(result!.updated[2]).toEqual([candidatesByStep[1][0]]);
    expect(result!.destStepId).toBe(2);
  });

  it('returns null when dropped outside any column', () => {
    const result = moveCandidateBetweenSteps(candidatesByStep, {
      draggableId: '1',
      source: { droppableId: '1' },
      destination: null,
    });

    expect(result).toBeNull();
  });

  it('returns null when dropped back in the same column', () => {
    const result = moveCandidateBetweenSteps(candidatesByStep, {
      draggableId: '1',
      source: { droppableId: '1' },
      destination: { droppableId: '1' },
    });

    expect(result).toBeNull();
  });

  it('moves a candidate out of the unmatched bucket (stepId -1) into a real column', () => {
    const withUnmatched = {
      1: [],
      '-1': [{ id: 5, applicationId: 50, fullName: 'Unmatched Person', averageScore: 2 }],
    };

    const result = moveCandidateBetweenSteps(withUnmatched, {
      draggableId: '5',
      source: { droppableId: '-1' },
      destination: { droppableId: '1' },
    });

    expect(result).not.toBeNull();
    expect(result!.updated[-1]).toEqual([]);
    expect(result!.updated[1]).toEqual([withUnmatched['-1'][0]]);
    expect(result!.destStepId).toBe(1);
  });

  it('moves a candidate into the unmatched bucket (stepId -1) from a real column', () => {
    const result = moveCandidateBetweenSteps(candidatesByStep, {
      draggableId: '1',
      source: { droppableId: '1' },
      destination: { droppableId: '-1' },
    });

    expect(result).not.toBeNull();
    expect(result!.updated[1]).toEqual([]);
    expect(result!.updated[-1]).toEqual([candidatesByStep[1][0]]);
    expect(result!.destStepId).toBe(-1);
  });
});
