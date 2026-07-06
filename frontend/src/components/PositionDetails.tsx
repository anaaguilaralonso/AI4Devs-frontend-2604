import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Container, Row, Col, Spinner, Alert, Button } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn, { KanbanCandidate } from './KanbanColumn';
import { positionService } from '../services/positionService';
import { CandidatesByStep } from './positionBoardDragEnd';
import { useCandidateDragEnd } from './useCandidateDragEnd';

// Sentinel step id for candidates whose currentInterviewStep doesn't match any real
// column (e.g. backend step-name drift). Stored in the same CandidatesByStep map as
// real steps so it's a first-class Droppable/Draggable target, not a dead end.
const UNMATCHED_STEP_ID = -1;

type InterviewStep = {
    id: number;
    name: string;
    orderIndex: number;
};

type CandidateResponse = {
    id: number;
    applicationId: number;
    fullName: string;
    currentInterviewStep: string;
    averageScore: number;
};

const PositionDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [positionName, setPositionName] = useState<string | null>(null);
    const [steps, setSteps] = useState<InterviewStep[]>([]);
    const [positionLoading, setPositionLoading] = useState(true);
    const [positionError, setPositionError] = useState<string | null>(null);

    const [candidatesByStep, setCandidatesByStep] = useState<CandidatesByStep>({});
    const [candidatesError, setCandidatesError] = useState<string | null>(null);
    const [rawCandidates, setRawCandidates] = useState<CandidateResponse[] | null>(null);

    const { handleDragEnd, dragError } = useCandidateDragEnd(candidatesByStep, setCandidatesByStep);

    useEffect(() => {
        if (!id) return;

        // Guards against a slow response for a previous `:id` landing after the user has
        // already navigated to a different position and resetting state below.
        let cancelled = false;

        setPositionLoading(true);
        setPositionError(null);
        setPositionName(null);
        setSteps([]);
        setCandidatesError(null);
        setRawCandidates(null);
        setCandidatesByStep({});

        positionService.getInterviewFlow(id)
            .then((data: { positionName: string; interviewFlow: { interviewSteps: InterviewStep[] } }) => {
                if (cancelled) return;
                const sortedSteps = [...data.interviewFlow.interviewSteps].sort((a, b) => a.orderIndex - b.orderIndex);
                setPositionName(data.positionName);
                setSteps(sortedSteps);
            })
            .catch((error: Error) => {
                if (!cancelled) setPositionError(error.message);
            })
            .finally(() => {
                if (!cancelled) setPositionLoading(false);
            });

        positionService.getCandidates(id)
            .then((data: CandidateResponse[]) => {
                if (!cancelled) setRawCandidates(data);
            })
            .catch(() => {
                if (!cancelled) setCandidatesError('Error retrieving candidates');
            });

        return () => {
            cancelled = true;
        };
    }, [id]);

    // Grouping depends on both `steps` and `rawCandidates` and is recomputed whenever
    // either changes, regardless of which fetch resolves first (avoids the race where
    // grouping ran against a not-yet-populated `steps`).
    useEffect(() => {
        if (positionLoading || rawCandidates === null) return;

        const grouped: CandidatesByStep = {};

        rawCandidates.forEach((candidate) => {
            const matchingStep = steps.find((step) => step.name === candidate.currentInterviewStep);
            const candidateSummary: KanbanCandidate = {
                id: candidate.id,
                applicationId: candidate.applicationId,
                fullName: candidate.fullName,
                averageScore: candidate.averageScore,
            };

            const targetStepId = matchingStep ? matchingStep.id : UNMATCHED_STEP_ID;
            grouped[targetStepId] = [...(grouped[targetStepId] || []), candidateSummary];
        });

        setCandidatesByStep(grouped);
    }, [positionLoading, steps, rawCandidates]);

    if (positionLoading) {
        return (
            <Container className="mt-5 text-center" data-testid="position-details-loading">
                <Spinner animation="border" role="status" />
            </Container>
        );
    }

    if (positionError) {
        return (
            <Container className="mt-5">
                <div className="d-flex align-items-center mb-4">
                    <Button variant="link" aria-label="Back to positions" onClick={() => navigate('/positions')}>
                        <ArrowLeft size={24} />
                    </Button>
                </div>
                <Alert variant="danger" data-testid="position-error">{positionError}</Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-5" data-testid="position-details-page">
            <div className="d-flex align-items-center mb-4">
                <Button variant="link" aria-label="Back to positions" onClick={() => navigate('/positions')}>
                    <ArrowLeft size={24} />
                </Button>
                <h2 className="mb-0">{positionName}</h2>
            </div>

            {candidatesError && (
                <Alert variant="danger" data-testid="candidates-error">{candidatesError}</Alert>
            )}

            {dragError && (
                <Alert variant="danger" data-testid="drag-error">{dragError}</Alert>
            )}

            <DragDropContext onDragEnd={handleDragEnd}>
                <Row>
                    {steps.map((step) => (
                        <Col xs={12} md={Math.max(Math.floor(12 / steps.length), 1)} key={step.id} className="mb-4">
                            <KanbanColumn stepId={step.id} name={step.name} candidates={candidatesByStep[step.id] || []} />
                        </Col>
                    ))}
                </Row>

                {(candidatesByStep[UNMATCHED_STEP_ID] || []).length > 0 && (
                    <Row className="mt-2" data-testid="unmatched-candidates">
                        <Col xs={12} md={Math.max(Math.floor(12 / steps.length), 1)}>
                            <KanbanColumn
                                stepId={UNMATCHED_STEP_ID}
                                name="Unmatched"
                                candidates={candidatesByStep[UNMATCHED_STEP_ID] || []}
                            />
                        </Col>
                    </Row>
                )}
            </DragDropContext>
        </Container>
    );
};

export default PositionDetails;
