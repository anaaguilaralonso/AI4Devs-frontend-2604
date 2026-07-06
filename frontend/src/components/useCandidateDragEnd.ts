import { useCallback, useState } from 'react';
import { candidateService } from '../services/candidateService';
import { CandidatesByStep, MinimalDropResult, moveCandidateBetweenSteps } from './positionBoardDragEnd';

export const useCandidateDragEnd = (
    candidatesByStep: CandidatesByStep,
    setCandidatesByStep: (value: CandidatesByStep | ((current: CandidatesByStep) => CandidatesByStep)) => void
) => {
    const [dragError, setDragError] = useState<string | null>(null);

    const handleDragEnd = useCallback(
        async (result: MinimalDropResult) => {
            const move = moveCandidateBetweenSteps(candidatesByStep, result);
            if (!move) return;

            setCandidatesByStep(move.updated);
            setDragError(null);

            try {
                await candidateService.updateCandidateStage(move.candidate.id, move.candidate.applicationId, move.destStepId);
            } catch (error) {
                // Revert only this candidate's move against whatever the current state is
                // at failure time, rather than restoring a stale full-board snapshot — that
                // would clobber any other concurrent drag that has since succeeded.
                setCandidatesByStep((current) => {
                    const reverted = moveCandidateBetweenSteps(current, {
                        draggableId: result.draggableId,
                        source: { droppableId: String(move.destStepId) },
                        destination: result.source,
                    });
                    return reverted ? reverted.updated : current;
                });
                setDragError('Error updating candidate stage');
            }
        },
        [candidatesByStep, setCandidatesByStep]
    );

    return { handleDragEnd, dragError };
};
