# position-board Specification

## Purpose
TBD - created by archiving change position-kanban-board. Update Purpose after archive.

## Requirements

### Requirement: Position header context
The position detail page SHALL display the position title and a back-navigation control at the top of the page.

#### Scenario: Title shown after load
- **WHEN** `GET /positions/:id/interviewFlow` resolves successfully
- **THEN** the page header shows the returned `positionName`

#### Scenario: Back arrow returns to list
- **WHEN** the user activates the back arrow control
- **THEN** the app navigates to `/positions`

### Requirement: Kanban columns from interview steps
The board SHALL render one column per interview step returned by `GET /positions/:id/interviewFlow`, ordered by `orderIndex` ascending, labeled with the step's `name`.

#### Scenario: Columns in order
- **WHEN** `interviewFlow.interviewSteps` is `[{id:2,name:"Technical Interview",orderIndex:2},{id:1,name:"Initial Screening",orderIndex:1}]`
- **THEN** the board renders "Initial Screening" as the first column and "Technical Interview" as the second column

### Requirement: Candidate cards placed by current interview step
Each candidate returned by `GET /positions/:id/candidates` SHALL appear as a card in the column whose `name` matches the candidate's `currentInterviewStep`, showing the candidate's `fullName` and `averageScore`.

#### Scenario: Candidate placed in matching column
- **WHEN** a candidate has `currentInterviewStep: "Technical Interview"` and `fullName: "Jane Smith"`, `averageScore: 4`
- **THEN** a card reading "Jane Smith" with score `4` renders in the "Technical Interview" column

#### Scenario: Candidate step does not match any column
- **WHEN** a candidate's `currentInterviewStep` does not match any returned column name
- **THEN** the candidate is not silently dropped — it is surfaced (e.g. logged or shown in an "Unmatched" state) rather than disappearing without trace

### Requirement: Drag-and-drop stage update
Dragging a candidate card to a different column SHALL optimistically move the card, then persist the change via `PUT /candidates/:id` with body `{ applicationId, currentInterviewStep: <target step id> }`, reverting the card to its original column and showing an error message if the request fails.

#### Scenario: Successful stage update
- **WHEN** a candidate card is dragged from "Initial Screening" to "Technical Interview" and the `PUT /candidates/:id` call succeeds
- **THEN** the card remains in "Technical Interview" and no error is shown

#### Scenario: Failed stage update reverts
- **WHEN** a candidate card is dragged from "Initial Screening" to "Technical Interview" and the `PUT /candidates/:id` call fails
- **THEN** the card returns to "Initial Screening" and an error alert is displayed

### Requirement: Independent loading and error states
The page SHALL track loading and error state independently for the interview flow request and the candidates request, so a failure in one does not prevent the other's data from rendering.

#### Scenario: Candidates fail, position context still shown
- **WHEN** `GET /positions/:id/interviewFlow` succeeds and `GET /positions/:id/candidates` fails
- **THEN** the position title and empty columns render, and a candidates-specific error message is shown

#### Scenario: Position not found
- **WHEN** `GET /positions/:id/interviewFlow` returns a not-found error
- **THEN** a position-specific error message is shown instead of the board

### Requirement: Responsive mobile layout
On viewports at or below the Bootstrap `xs` breakpoint (≤576px), the board SHALL stack columns vertically, each spanning the full available width.

#### Scenario: Mobile stacking
- **WHEN** the viewport width is 375px
- **THEN** each interview-step column renders full-width, stacked vertically in `orderIndex` order
