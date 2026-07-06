import React from 'react';
import { Card } from 'react-bootstrap';
import { KanbanCandidate } from './KanbanColumn';

export type CandidateCardProps = Pick<KanbanCandidate, 'fullName' | 'averageScore'>;

const CandidateCard: React.FC<CandidateCardProps> = ({ fullName, averageScore }) => {
    const dotCount = Math.max(Math.round(averageScore), 0);

    return (
        <Card className="mb-2 shadow-sm">
            <Card.Body>
                <Card.Title className="h6 mb-2">{fullName}</Card.Title>
                <div className="d-flex gap-1">
                    {Array.from({ length: dotCount }, (_, index) => (
                        <span
                            key={index}
                            data-testid="score-dot"
                            style={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                backgroundColor: '#28a745',
                                display: 'inline-block',
                            }}
                        />
                    ))}
                </div>
            </Card.Body>
        </Card>
    );
};

export default React.memo(CandidateCard);
