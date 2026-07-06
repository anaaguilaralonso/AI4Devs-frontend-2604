## Why

Recruiters have no way to view or manage candidates for a specific position — the `Positions` list exists, but selecting a position ("Ver proceso") is a no-op. A Kanban board, grouping candidates by interview stage with drag-and-drop stage updates, is the requested interface to close this gap.

## What Changes

- Add client-side routing (`react-router-dom`) to the app — no routes exist today.
- Wire the existing "Ver proceso" button in `Positions` to navigate to a new position detail route.
- Add a Position detail page showing a Kanban board: one column per interview step (ordered), candidate cards (full name + average score) placed by current step.
- Support dragging a candidate card to a different column, optimistically updating local state and persisting the new stage via the backend, with revert-on-failure.
- Add loading and error states (independent per data source) for the new page.
- Introduce `@hello-pangea/dnd` as the drag-and-drop library and update `frontend-standards.md` accordingly. **BREAKING**: supersedes the `frontend-standards.md` reference to `react-beautiful-dnd` (unmaintained, never installed) as the standard.

## Capabilities

### New Capabilities
- `position-board`: Viewing a position's candidates on a Kanban board grouped by interview stage, and updating a candidate's stage via drag-and-drop.
- `app-routing`: Client-side route navigation between the positions list and a position's detail page.

### Modified Capabilities
(none — no existing specs)

## Impact

- Frontend: `App.tsx` (routing setup — `react-router-dom` is already a dependency but unused, no routes exist yet), `Positions.tsx` (navigation wiring), new `PositionDetails.tsx`, `KanbanColumn.tsx`, `CandidateCard.tsx` components, new `positionService.js`, extended `candidateService.js`.
- Dependencies: adds `@hello-pangea/dnd` to `frontend/package.json` (`react-router-dom` already present at `^6.23.1`, just unused so far).
- Docs: `docs/frontend-standards.md` drag-and-drop library reference (line 70) updated from React Beautiful DND to `@hello-pangea/dnd`.
- Backend: none — existing endpoints (`GET /positions/:id/interviewFlow`, `GET /positions/:id/candidates`, `PUT /candidates/:id`) already provide everything needed, confirmed by reading `positionService.ts` and `candidateController.ts`.
