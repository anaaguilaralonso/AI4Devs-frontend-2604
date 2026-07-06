import React from 'react';
import { render, screen } from '@testing-library/react';
import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn from './KanbanColumn';

describe('KanbanColumn', () => {
  it('renders the step name and one CandidateCard per candidate', () => {
    render(
      <DragDropContext onDragEnd={() => {}}>
        <KanbanColumn
          stepId={1}
          name="Technical Interview"
          candidates={[
            { id: 1, applicationId: 10, fullName: 'Jane Smith', averageScore: 4 },
            { id: 2, applicationId: 11, fullName: 'Carlos García', averageScore: 0 },
          ]}
        />
      </DragDropContext>
    );

    expect(screen.getByText('Technical Interview')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Carlos García')).toBeInTheDocument();
  });
});
