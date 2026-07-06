import React from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import CandidateCard from './CandidateCard';

export type KanbanCandidate = {
    id: number;
    applicationId: number;
    fullName: string;
    averageScore: number;
};

export type KanbanColumnProps = {
    stepId: number;
    name: string;
    candidates: KanbanCandidate[];
};

const KanbanColumnComponent: React.FC<KanbanColumnProps> = ({ stepId, name, candidates }) => {
    return (
        <div className="mb-4 bg-light rounded p-3">
            <h5>{name}</h5>
            <Droppable droppableId={String(stepId)}>
                {(provided) => (
                    <div ref={provided.innerRef} {...provided.droppableProps} className="kanban-column-body">
                        {candidates.map((candidate, index) => (
                            <Draggable key={candidate.id} draggableId={String(candidate.id)} index={index}>
                                {(dragProvided) => (
                                    <div
                                        ref={dragProvided.innerRef}
                                        {...dragProvided.draggableProps}
                                        {...dragProvided.dragHandleProps}
                                    >
                                        <CandidateCard fullName={candidate.fullName} averageScore={candidate.averageScore} />
                                    </div>
                                )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </div>
    );
};

const KanbanColumn = React.memo(KanbanColumnComponent);

export default KanbanColumn;
