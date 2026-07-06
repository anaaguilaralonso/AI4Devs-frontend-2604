## 0. Setup: Create Feature Branch (MANDATORY - FIRST STEP)

- [ ] 0.1 Create feature branch `feature/position-kanban-board` from `main`
- [ ] 0.2 Verify branch creation and current branch status

## 1. Routing Setup

- [ ] 1.1 Write failing test: `App.tsx` renders `Positions` at `/positions` and `PositionDetails` at `/positions/:id` (React Testing Library + `MemoryRouter`)
- [ ] 1.2 Add `BrowserRouter`/`Routes`/`Route` to `App.tsx` (react-router-dom already a dependency) wiring `/positions` → `Positions`, `/positions/:id` → `PositionDetails`
- [ ] 1.3 Verify test from 1.1 passes

## 2. Positions List Navigation

- [ ] 2.1 Write failing test: clicking "Ver proceso" on a position card navigates to `/positions/:id`
- [ ] 2.2 Add `id` to the `Position` type and each `mockPositions` entry in `Positions.tsx`
- [ ] 2.3 Wire "Ver proceso" button to `useNavigate()` → `navigate(`/positions/${position.id}`)`
- [ ] 2.4 Verify test from 2.1 passes

## 3. Position Service Layer (TDD)

- [ ] 3.1 Write failing tests for `positionService.js`: `getInterviewFlow(positionId)` and `getCandidates(positionId)` call the correct axios GET URLs and return `response.data`
- [ ] 3.2 Implement `frontend/src/services/positionService.js` following `candidateService.js`'s axios pattern (`API_BASE_URL = http://localhost:3010`), English-only error messages
- [ ] 3.3 Write failing test for `candidateService.js`: `updateCandidateStage(candidateId, applicationId, currentInterviewStep)` calls `PUT /candidates/:candidateId` with body `{ applicationId, currentInterviewStep }`
- [ ] 3.4 Implement `updateCandidateStage` in `candidateService.js`, English-only error messages
- [ ] 3.5 Verify tests from 3.1 and 3.3 pass

## 4. CandidateCard Component (TDD)

- [ ] 4.1 Write failing RTL test: `CandidateCard` renders `fullName` and `averageScore`
- [ ] 4.2 Implement `frontend/src/components/CandidateCard.tsx` (typed `CandidateCardProps` per `frontend-standards.md`)
- [ ] 4.3 Verify test passes

## 5. KanbanColumn Component (TDD)

- [ ] 5.1 Write failing RTL test: `KanbanColumn` renders its step name and one `CandidateCard` per candidate passed in
- [ ] 5.2 Implement `frontend/src/components/KanbanColumn.tsx`
- [ ] 5.3 Verify test passes

## 6. Drag-and-Drop Dependency

- [ ] 6.1 Add `@hello-pangea/dnd` to `frontend/package.json`
- [ ] 6.2 Update `docs/frontend-standards.md:70` to reference `@hello-pangea/dnd` instead of React Beautiful DND, noting it's a maintained fork with the same API

## 7. PositionDetails Page — Data Loading (TDD)

- [ ] 7.1 Write failing tests: on mount, `PositionDetails` calls `getInterviewFlow` and `getCandidates` for the `:id` route param, and renders a loading state before both resolve
- [ ] 7.2 Write failing test: renders position title and ordered columns once `interviewFlow` resolves, independent of `candidates` state
- [ ] 7.3 Write failing test: renders a position-specific error message when `getInterviewFlow` rejects
- [ ] 7.4 Write failing test: renders a candidates-specific error message when `getCandidates` rejects, while still showing the position title/columns
- [ ] 7.5 Write failing test: candidates are grouped into columns by matching `currentInterviewStep` to column `name`; an unmatched candidate is surfaced rather than silently dropped
- [ ] 7.6 Implement `frontend/src/components/PositionDetails.tsx`: route param read, parallel fetch, independent loading/error state, column grouping, back-arrow navigation to `/positions`
- [ ] 7.7 Verify tests from 7.1–7.5 pass

## 8. Drag-and-Drop Stage Update (TDD)

- [ ] 8.1 Write failing test: dragging a card to another column moves it optimistically in local state before the PUT resolves
- [ ] 8.2 Write failing test: on successful `updateCandidateStage`, the card stays in the target column
- [ ] 8.3 Write failing test: on failed `updateCandidateStage`, the card reverts to its original column and an `Alert` error is shown
- [ ] 8.4 Implement `DragDropContext`/`Droppable`/`Draggable` wiring in `PositionDetails.tsx` using `@hello-pangea/dnd`, calling `updateCandidateStage(candidateId, applicationId, targetStepId)` on drag end
- [ ] 8.5 Verify tests from 8.1–8.3 pass

## 9. Responsive Layout

- [ ] 9.1 Write failing test or visual check: at ≤576px viewport, columns render stacked full-width in `orderIndex` order
- [ ] 9.2 Implement responsive Bootstrap grid classes in `PositionDetails`/`KanbanColumn` for the `xs` breakpoint
- [ ] 9.3 Verify from 9.1

## 10. Review and Update Existing Unit Tests (MANDATORY)

- [ ] 10.1 Review existing `Positions.tsx` tests (if any) for breakage from the `id` field and navigation wiring changes; update as needed
- [ ] 10.2 Review existing `candidateService` tests for breakage from the new `updateCandidateStage` export; update as needed

## 11. Run Unit Tests and Verify Database State (MANDATORY)

- [ ] 11.1 Capture pre-test baseline: none expected (no DB-mutating unit tests in this change — all backend calls are mocked in unit tests)
- [ ] 11.2 Run targeted unit tests for all new/changed frontend files (`jest --config jest.config.js` scoped to changed paths)
- [ ] 11.3 Run full frontend unit test suite (`npm test` in `frontend/`)
- [ ] 11.4 Confirm no unintended DB mutation occurred (unit tests use mocked axios, not a live backend)
- [ ] 11.5 Create report `openspec/changes/position-kanban-board/reports/2026-07-06-step-11-unit-test-and-db-verification.md`
- [ ] 11.6 Mark this step complete only after tests pass and report exists

## 12. Manual Endpoint Testing with curl (MANDATORY — AGENT MUST EXECUTE)

- [ ] 12.1 Ensure backend server is running (`npm start` in `backend/`) and note current DB state for a test position/candidate
- [ ] 12.2 `curl -X GET http://localhost:3010/positions/:id/interviewFlow` — verify 200 and `interviewSteps` shape
- [ ] 12.3 `curl -X GET http://localhost:3010/positions/:id/candidates` — verify 200 and `applicationId`/`fullName`/`currentInterviewStep`/`averageScore` present
- [ ] 12.4 `curl -X PUT http://localhost:3010/candidates/:id -H "Content-Type: application/json" -d '{"applicationId":<id>,"currentInterviewStep":<stepId>}'` — verify 200 and updated `currentInterviewStep`
- [ ] 12.5 Restore the candidate's `currentInterviewStep` to its pre-test value via a follow-up PUT
- [ ] 12.6 Test error cases: non-existent position id (404 on interviewFlow), invalid `applicationId`/`currentInterviewStep` on PUT (400)
- [ ] 12.7 Document all curl commands and responses in the report from step 11.5 (or a dedicated `2026-07-06-step-12-endpoint-verification.md`)

## 13. E2E Testing with Playwright MCP (MANDATORY — AGENT MUST EXECUTE)

- [ ] 13.1 Ensure frontend (`npm start` in `frontend/`) and backend servers are running
- [ ] 13.2 Navigate to `/positions`, click "Ver proceso" on a seeded position, verify navigation to `/positions/:id` and board renders with correct columns/cards
- [ ] 13.3 Drag a candidate card to a different column, verify optimistic move, then verify persisted via a `GET /positions/:id/candidates` check
- [ ] 13.4 Verify back arrow returns to `/positions`
- [ ] 13.5 Verify mobile viewport (375px) stacks columns full-width
- [ ] 13.6 Restore any DB state mutated by the drag test (revert candidate's stage)
- [ ] 13.7 Document scenarios and outcomes in `openspec/changes/position-kanban-board/reports/2026-07-06-step-13-e2e-verification.md`

## 14. Update Technical Documentation (MANDATORY)

- [ ] 14.1 Confirm `docs/frontend-standards.md` reflects `@hello-pangea/dnd` (done in 6.2) and add any new component/service conventions introduced (e.g. `CandidateCardProps`, `positionService.js` pattern) if not already covered
