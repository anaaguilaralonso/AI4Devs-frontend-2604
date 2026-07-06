import { KanbanCandidate } from './KanbanColumn';

export type CandidatesByStep = Record<number, KanbanCandidate[]>;

export type MinimalDropResult = {
    draggableId: string;
    source: { droppableId: string };
    destination: { droppableId: string } | null;
};

export type DragMoveResult = {
    updated: CandidatesByStep;
    candidate: KanbanCandidate;
    destStepId: number;
};

export const moveCandidateBetweenSteps = (
    candidatesByStep: CandidatesByStep,
    result: MinimalDropResult
): DragMoveResult | null => {
    if (!result.destination) return null;

    const sourceStepId = parseInt(result.source.droppableId, 10);
    const destStepId = parseInt(result.destination.droppableId, 10);
    if (sourceStepId === destStepId) return null;

    const candidateId = parseInt(result.draggableId, 10);
    const sourceList = candidatesByStep[sourceStepId] || [];
    const candidate = sourceList.find((c) => c.id === candidateId);
    if (!candidate) return null;

    const updated: CandidatesByStep = {
        ...candidatesByStep,
        [sourceStepId]: sourceList.filter((c) => c.id !== candidateId),
        [destStepId]: [...(candidatesByStep[destStepId] || []), candidate],
    };

    return { updated, candidate, destStepId };
};
