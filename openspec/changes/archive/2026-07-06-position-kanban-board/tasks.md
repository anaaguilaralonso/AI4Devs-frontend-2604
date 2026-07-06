## 0. Setup: Create Feature Branch (MANDATORY - FIRST STEP)

- [x] 0.1 Create feature branch `feature/position-kanban-board` from `solved-AAA` (contains the OpenSpec artifacts for this change; `main` predates them)
- [x] 0.2 Verify branch creation and current branch status
- [x] 0.3 Fix pre-existing broken `frontend` test runner: `package.json`'s `test` script referenced a `jest.config.js` that never existed in git history. Added `frontend/jest.config.js`, `frontend/babel.config.js` (babel-preset-react-app, already a transitive dep via react-scripts), `frontend/src/setupTests.ts` (`@testing-library/jest-dom`), and `frontend/src/__mocks__/fileMock.js` for static assets. Verified with `npx jest --config jest.config.js` (loads cleanly, 0 tests found as expected pre-implementation)

## 1. Routing Setup

- [x] 1.0 **Design correction**: discovered `frontend/src/App.js` already exists (initial commit) with its own working `BrowserRouter`/`Routes` (`/`, `/add-candidate`, `/positions`) already wired to real components. `App.tsx` was dead orphaned CRA boilerplate — never bundled, since CRA/webpack's `moduleFileExtensions` resolves `.js` before `.tsx` (`react-scripts/config/paths.js:34-46`), so `import App from './App'` always resolved to `App.js`. Deleted `App.tsx`; added the new route directly to the real `App.js`; reverted `index.tsx`'s extra `BrowserRouter` wrap (redundant — `App.js` already owns it)
- [x] 1.1 Write failing test: `App` renders `Positions` at `/positions` and `PositionDetails` at `/positions/:id` (`App.test.tsx`, real `App.js`, `window.history.pushState` to set route since `App.js` owns its own `BrowserRouter`)
- [x] 1.2 Add `<Route path="/positions/:id" element={<PositionDetails />} />` to the real `App.js`, importing new `PositionDetails.tsx`
- [x] 1.3 Verify test from 1.1 passes (2/2 green)

## 2. Positions List Navigation

- [x] 2.1 Write failing test: clicking "Ver proceso" on a position card navigates to `/positions/:id` (`Positions.test.tsx`)
- [x] 2.2 Add `id` to the `Position` type and each `mockPositions` entry in `Positions.tsx`
- [x] 2.3 Wire "Ver proceso" button to `useNavigate()` → `navigate(`/positions/${position.id}`)`
- [x] 2.4 Verify test from 2.1 passes (1/1 green)

## 3. Position Service Layer (TDD)

- [x] 3.0 **Blocker found & fixed**: `axios` was imported by existing `candidateService.js` but never installed (`node_modules` had no `axios`, `package.json` had no entry) — pre-existing break, would've crashed at runtime on any candidate submission. Ran `npm install axios` (now `^1.18.1` in `frontend/package.json`)
- [x] 3.1 Write failing tests for `positionService.js`: `getInterviewFlow(positionId)` and `getCandidates(positionId)` call the correct axios GET URLs and return `response.data` (`positionService.test.js`, `jest.mock('axios')`)
- [x] 3.2 Implement `frontend/src/services/positionService.js` following `candidateService.js`'s axios pattern (`API_BASE_URL = http://localhost:3010`), English-only error messages
- [x] 3.3 Write failing test for `candidateService.js`: `updateCandidateStage(candidateId, applicationId, currentInterviewStep)` calls `PUT /candidates/:candidateId` with body `{ applicationId, currentInterviewStep }` (`candidateService.test.js`)
- [x] 3.4 Implement `updateCandidateStage` in `candidateService.js`, English-only error messages
- [x] 3.5 Verify tests from 3.1 and 3.3 pass (4/4 green)

## 4. CandidateCard Component (TDD)

- [x] 4.1 Write failing RTL test: `CandidateCard` renders `fullName` and `averageScore`
- [x] 4.2 Implement `frontend/src/components/CandidateCard.tsx` (typed `CandidateCardProps` per `frontend-standards.md`)
- [x] 4.3 Verify test passes (1/1 green)

## 5. KanbanColumn Component (TDD)

- [x] 5.1 Write failing RTL test: `KanbanColumn` renders its step name and one `CandidateCard` per candidate passed in
- [x] 5.2 Implement `frontend/src/components/KanbanColumn.tsx` (plain render for now; drag-and-drop wiring added in Group 8)
- [x] 5.3 Verify test passes (1/1 green)

## 6. Drag-and-Drop Dependency

- [x] 6.1 Add `@hello-pangea/dnd` to `frontend/package.json` (`npm install`, resolved `^18.0.1`)
- [x] 6.2 Update `docs/frontend-standards.md:70` to reference `@hello-pangea/dnd` instead of React Beautiful DND, noting it's a maintained fork with the same API

## 7. PositionDetails Page — Data Loading (TDD)

- [x] 7.1 Write failing tests: on mount, `PositionDetails` calls `getInterviewFlow` and `getCandidates` for the `:id` route param, and renders a loading state before both resolve
- [x] 7.2 Write failing test: renders position title and ordered columns once `interviewFlow` resolves, independent of `candidates` state
- [x] 7.3 Write failing test: renders a position-specific error message when `getInterviewFlow` rejects
- [x] 7.4 Write failing test: renders a candidates-specific error message when `getCandidates` rejects, while still showing the position title/columns
- [x] 7.5 Write failing test: candidates are grouped into columns by matching `currentInterviewStep` to column `name`; an unmatched candidate is surfaced rather than silently dropped (+ back-arrow navigation test)
- [x] 7.6 Implement `frontend/src/components/PositionDetails.tsx`: route param read, parallel fetch, independent loading/error state, column grouping, back-arrow navigation to `/positions`
- [x] 7.7 Verify tests from 7.1–7.5 pass (6/6 green); updated `App.test.tsx`'s route-match assertion to check the synchronous `position-details-loading` testid instead of the old static stub's `position-details-page` testid, since the real component now fetches data on mount

## 8. Drag-and-Drop Stage Update (TDD)

- [x] 8.0 **Approach note**: real DOM drag simulation isn't practical against `@hello-pangea/dnd` in jsdom/RTL. Extracted the drag-end logic into a pure function (`positionBoardDragEnd.ts`: `moveCandidateBetweenSteps`) and a hook (`useCandidateDragEnd.ts`) so the optimistic-move/success/revert behavior is unit-testable directly; the real browser drag gesture is covered by the Playwright E2E step (Group 13)
- [x] 8.1 Write failing test: dragging a card to another column moves it optimistically in local state before the PUT resolves (`positionBoardDragEnd.test.ts` — pure transform; `useCandidateDragEnd.test.ts` — optimistic `setCandidatesByStep` call before await resolves)
- [x] 8.2 Write failing test: on successful `updateCandidateStage`, the card stays in the target column (`useCandidateDragEnd.test.ts`)
- [x] 8.3 Write failing test: on failed `updateCandidateStage`, the card reverts to its original column and an `Alert` error is shown (`useCandidateDragEnd.test.ts` hook state; `drag-error` `Alert` wired in `PositionDetails.tsx`)
- [x] 8.4 Implement `DragDropContext`/`Droppable`/`Draggable` wiring: `KanbanColumn.tsx` wraps candidates in `Droppable`/`Draggable`, `PositionDetails.tsx` wraps the board in `DragDropContext` using `handleDragEnd` from `useCandidateDragEnd`, calling `updateCandidateStage(candidateId, applicationId, targetStepId)` on drag end. Reworked `PositionDetails` state from a flat `candidates` array to `candidatesByStep: CandidatesByStep` (grouped by step id) + separate `unmatchedCandidates`, computed once when both the interview flow and candidates responses are in
- [x] 8.5 Verify tests from 8.1–8.3 pass (5/5 green: 3 pure-function + 2 hook); full suite re-run after wiring: 20/20 green, no regressions in `KanbanColumn.test.tsx`/`PositionDetails.test.tsx`

## 9. Responsive Layout

- [x] 9.1 Write test: below the `sm` breakpoint, each column wrapper carries Bootstrap's `col-12` class (jsdom doesn't evaluate real CSS media queries, so this asserts the mechanism — `Col xs={12}` — rather than a rendered viewport)
- [x] 9.2 Already satisfied: `PositionDetails.tsx`'s `<Col xs={12} md={...}>` (written in Group 7) already renders `col-12` unconditionally, guaranteeing full-width stacking below `sm` (576px); no separate implementation needed
- [x] 9.3 Verify from 9.1 (7/7 `PositionDetails.test.tsx` green)

## 10. Review and Update Existing Unit Tests (MANDATORY)

- [x] 10.1 Confirmed: no test files existed in `frontend/src` before this session (verified via `find` at task start) — no pre-existing `Positions.tsx` tests to break; `Positions.test.tsx` is new (Group 2)
- [x] 10.2 Confirmed: no pre-existing `candidateService` tests. Checked all other consumers of `Positions`/`candidateService` (`grep` across `src`) — only `App.js` imports `Positions`, only the new `useCandidateDragEnd.ts` imports `candidateService`; `AddCandidateForm.js` doesn't import `candidateService` at all, so the added `updateCandidateStage` export changes nothing for it

## 11. Run Unit Tests and Verify Database State (MANDATORY)

- [x] 11.1 Capture pre-test baseline: none expected (no DB-mutating unit tests in this change — all backend calls are mocked in unit tests)
- [x] 11.2 Run targeted unit tests for all new/changed frontend files (ran per task group throughout implementation, all green)
- [x] 11.3 Run full frontend unit test suite (`CI=true npx jest --config jest.config.js`): **21/21 passed, 9 suites**
- [x] 11.4 Confirm no unintended DB mutation occurred (all tests mock `axios`/services — confirmed no live network/DB calls)
- [x] 11.5 Create report `openspec/changes/position-kanban-board/reports/2026-07-06-step-11-unit-test-and-db-verification.md`
- [x] 11.6 Mark this step complete only after tests pass and report exists

## 12. Manual Endpoint Testing with curl (MANDATORY — AGENT MUST EXECUTE)

- [x] 12.0 **Critical mismatch found & fixed**: real routes are `GET /position/:id/interviewflow` and `GET /position/:id/candidates` (singular `position`, lowercase `interviewflow`) — not `/positions/.../interviewFlow` as the ticket and initial `positionService.js` assumed (`backend/src/index.ts:47`, `positionRoutes.ts`). Also the interviewFlow response is **double-wrapped**: `{ interviewFlow: { positionName, interviewFlow: {...} } }` (`positionController.ts:22` wraps an already-named `interviewFlow` result). Fixed `positionService.js` URLs + added an unwrap; updated `positionService.test.js`; full suite re-verified 21/21 green. See `reports/2026-07-06-step-12-endpoint-verification.md`
- [x] 12.1 Ensure backend server is running (`npm start` in `backend/`) and note current DB state for a test position/candidate (Postgres already running in Docker, seeded)
- [x] 12.2 `curl http://localhost:3010/position/1/interviewflow` — verify 200 and `interviewSteps` shape
- [x] 12.3 `curl http://localhost:3010/position/1/candidates` — verify 200 and `applicationId`/`fullName`/`currentInterviewStep`/`averageScore` present
- [x] 12.4 `curl -X PUT http://localhost:3010/candidates/3 -d '{"applicationId":4,"currentInterviewStep":2}'` — verify 200 and updated `currentInterviewStep`
- [x] 12.5 Restored Carlos García's application (`candidateId:3`/`applicationId:4`) `currentInterviewStep` back to `1` via a follow-up PUT, confirmed in response
- [x] 12.6 Tested error cases: non-existent position id → 404; invalid `applicationId`/`currentInterviewStep` on PUT → 400 (both)
- [x] 12.7 Documented all curl commands and responses in `reports/2026-07-06-step-12-endpoint-verification.md`

## 13. E2E Testing with Playwright MCP (MANDATORY — AGENT MUST EXECUTE)

- [x] 13.0 **Tooling substitution**: no Playwright MCP tools available this session; Cypress (project's documented E2E framework) also turned out to be uninstalled/unconfigured (same gap pattern as the dnd library, but scaffolding it was judged out of scope). Used an ephemeral `playwright` install in the session scratchpad (not added to the repo) to drive a real headless Chromium against the running app — see report for full reasoning
- [x] 13.1 Ensure frontend (`npm start` in `frontend/`) and backend servers are running (both started, polled until serving)
- [x] 13.2 Navigate to `/positions`, click "Ver proceso" on a seeded position, verify navigation to `/positions/:id` and board renders with correct columns/cards (confirmed, screenshots)
- [x] 13.3 Drag a candidate card to a different column, verify optimistic move, then verify persisted via a `GET /position/:id/candidates` check (confirmed against real DB, not just UI state)
- [x] 13.4 Verify back arrow returns to `/positions` (confirmed)
- [x] 13.5 Verify mobile viewport (375px) stacks columns full-width (confirmed, screenshot)
- [x] 13.6 Restore any DB state mutated by the drag test (revert candidate's stage) — restored Carlos García to `currentInterviewStep: 1`
- [x] 13.7 Document scenarios and outcomes in `openspec/changes/position-kanban-board/reports/2026-07-06-step-13-e2e-verification.md`

## 14. Update Technical Documentation (MANDATORY)

- [x] 14.1 Confirmed `docs/frontend-standards.md` reflects `@hello-pangea/dnd` (done in 6.2). `CandidateCardProps` and `positionService.js`'s named-export/axios pattern already match documented/existing conventions (`candidateService.js`), nothing new to add there. Added one clarifying note + inline comment about the `App.js`/`App.tsx` CRA resolution footgun discovered in Group 1, so it isn't reintroduced

## 15. Post-Apply Visual Fix (user feedback after manual review)

- [x] 15.1 User compared running app against the ticket's mockup screenshot: mismatch found — `averageScore` rendered as a plain number instead of green score dots, and columns had no distinguishing background (mockup shows a light-gray panel per column). Confirmed with user these are worth matching (not just an "example" to ignore)
- [x] 15.2 Write failing tests: `CandidateCard` renders one `data-testid="score-dot"` element per point (`Math.round(averageScore)`), zero dots when score is 0
- [x] 15.3 Implement dots in `CandidateCard.tsx` (green circular `span` elements), replacing the plain-text score
- [x] 15.4 Add light-gray panel background (`bg-light rounded p-3`) to each `KanbanColumn.tsx` wrapper
- [x] 15.5 Verify: 22/22 tests green, `tsc --noEmit` clean, visually confirmed via screenshot against the running app — matches mockup (gray column panels, green score dots, zero dots for score 0)
- [x] 15.6 User pointed out the "Unmatched" bucket (e.g. John Doe under "Data Scientist", position 2 — that position's seed data has zero interview steps, so nothing matches) rendered as plain text, inconsistent with matched candidates' styled cards. Wrote a failing assertion in `PositionDetails.test.tsx` (unmatched section must contain `.card` + `score-dot`), then swapped the plain `<div>{fullName}</div>` for the same `CandidateCard` component used in `KanbanColumn`, plus a `bg-light` panel wrapper matching the column style. 22/22 green, tsc clean, visually confirmed

## 16. Post-Code-Review Fixes (race condition + error dead-end)

- [x] 16.1 `/code-review` (8-angle, verified) surfaced: (a) candidate grouping read `steps` via a `setSteps` functional-updater side-channel inside `getCandidates().then()` — if `getCandidates` resolved before `getInterviewFlow` committed `steps`, every candidate was misclassified as unmatched, permanently (no recompute once steps arrived); (b) the `positionError` branch rendered only an `Alert`, no back button — a dead end, independently confirmed live via browser E2E earlier in this session
- [x] 16.2 Wrote failing test: `getCandidates` resolves before `getInterviewFlow` (via a delayed `getInterviewFlow` mock) — candidates must still land in the correct column, not "Unmatched"
- [x] 16.3 Wrote failing test: back arrow present and functional on the `positionError` branch
- [x] 16.4 Fixed race: replaced the `setSteps`-as-side-channel grouping with a `rawCandidates` state (raw API response, set once) + a separate `useEffect` keyed on `[positionLoading, steps, rawCandidates]` that recomputes `candidatesByStep`/`unmatchedCandidates` whenever either input is ready, regardless of arrival order
- [x] 16.5 Fixed dead-end: added the same back-arrow `Button` to the `positionError` branch that loading/success already have
- [x] 16.6 Verify: 24/24 tests green (2 new), `tsc --noEmit` clean, visually confirmed in real browser (screenshot: error state now shows back arrow, clicking it navigates to `/positions`)

## 17. Post-Code-Review Fix (stale-overwrite on rapid navigation)

- [x] 17.1 `/code-review` also surfaced: the fetch effect had no cancellation guard, so a slow response for a previous `:id` could overwrite the board after the user navigated to a different position (same route element stays mounted across `/positions/:id` param changes; React Router doesn't remount)
- [x] 17.2 Wrote failing test: navigate from position 1 (mocked with a 50ms-delayed response) to position 2 (mocked immediate) — asserted final state shows position 2's data, not clobbered by position 1's late-arriving response. First attempt was flaky due to test-infra timing (needed `act()` wrapping around the router-triggered navigation and around the settle-wait, both real React Testing Library/MemoryRouter-in-jsdom quirks, not the production bug) — fixed the test harness, then confirmed it reliably reproduced the real bug (red) before fixing
- [x] 17.3 Fixed: added a `cancelled` flag + effect cleanup (`return () => { cancelled = true; }`) guarding every `setState` call in the fetch chain; also reset all position/candidate state at the start of each `id` change so the previous position's stale board doesn't stay visible during the new fetch
- [x] 17.4 Verify: 25/25 tests green, `tsc --noEmit` clean; stress-tested in real browser via rapid card1→back→card2 navigation with minimal waits — final title correctly shows the last-navigated-to position, no stale overwrite

## 18. Post-Code-Review Fix (concurrent drag clobbers revert)

- [x] 18.1 `/code-review` also surfaced: `useCandidateDragEnd`'s failure-revert restored a full stale `previous` snapshot captured at drag-start, which could silently erase a *different*, already-succeeded concurrent drag's optimistic move
- [x] 18.2 Wrote failing test (`useCandidateDragEnd.test.ts`): drag A (1→2, request left pending), then drag B (2→3, request resolves immediately) using the updated hook closure, then fail A's request — asserted B's move to column 3 survives and only A reverts to column 1. Confirmed red against the old code (B's move was erased, column 3 came back empty) — also had to fix the test's fake `setState` helper (didn't emulate React's functional-update form, breaking once production code started using it) before it could correctly prove the fix
- [x] 18.3 Fixed: revert now uses a functional `setCandidatesByStep(current => ...)` update that moves only the failed candidate back from its current (optimistic) column to its original source column, computed against the *live* state at failure time — not a snapshot from drag-start. Reused the existing `moveCandidateBetweenSteps` helper with source/destination swapped, rather than writing new grouping logic. Broadened `setCandidatesByStep`'s type to accept the functional form
- [x] 18.4 Verify: 26/26 tests green, `tsc --noEmit` clean; confirmed in real browser that a normal single drag still applies and persists correctly (no regression)

## 19. Post-Code-Review Fix (generic "Position not found" masking real errors)

- [x] 19.1 `/code-review` also surfaced: `positionService.js`'s `getInterviewFlow` collapsed every failure (404, 500, network drop) into one generic thrown error, and `PositionDetails.tsx` hardcoded `'Position not found'` regardless of what was actually thrown — a backend outage looked identical to a missing position
- [x] 19.2 Wrote failing tests: `positionService.test.js` — a 404 response throws `'Position not found'` specifically, a non-404 response and a network error (no `response`) both throw the generic `'Error retrieving interview flow'`; `PositionDetails.test.tsx` — a non-"Position not found" rejection must render its own real message, not be overwritten
- [x] 19.3 Fixed `positionService.js`: catch block now logs the real error via `console.error` (also closes the earlier conventions gap about missing logging) and only throws `'Position not found'` when `error.response.status === 404`, otherwise the generic message. Fixed `PositionDetails.tsx`: `.catch((error: Error) => setPositionError(error.message))` instead of a hardcoded string
- [x] 19.4 Verify: 30/30 tests green, `tsc --noEmit` clean; confirmed in real browser the real 404 case (mock card 3, no backend position) still correctly shows "Position not found"

## 20. Post-Code-Review Fix (unmatched candidates outside DragDropContext — dead end)

- [x] 20.1 `/code-review` also surfaced: the "Unmatched" bucket rendered as plain `CandidateCard`s outside `<DragDropContext>`, with no Droppable/Draggable wiring — a candidate landing there (e.g. backend step-name drift) had no in-app way back into the board
- [x] 20.2 Wrote failing tests: `positionBoardDragEnd.test.ts` — `moveCandidateBetweenSteps` moving a candidate into/out of a sentinel `stepId -1` (both already passed, since the pure function was already generic over any numeric key — no fix needed there, just locked in the behavior); `PositionDetails.test.tsx` — the unmatched section must contain a real `data-rfd-droppable-id="-1"` and `data-rfd-draggable-id` element, not just styled cards
- [x] 20.3 Fixed `PositionDetails.tsx`: introduced `UNMATCHED_STEP_ID = -1` sentinel, merged unmatched candidates into the *same* `candidatesByStep` map (removed the separate `unmatchedCandidates` state entirely) instead of a parallel bucket. Moved the unmatched section's rendering inside `<DragDropContext>` and swapped the manual `CandidateCard` mapping for reusing `KanbanColumn` (same component as real columns — also incidentally fixes the earlier reuse finding about duplicated CandidateCard-mapping code), so it's now a first-class Droppable/Draggable target like any other column, drag-in and drag-out both work via the existing generic `moveCandidateBetweenSteps`
- [x] 20.4 Verify: 32/32 tests green, `tsc --noEmit` clean; confirmed in real browser — unmatched section now renders a real `data-rfd-droppable-id="-1"` + `data-rfd-draggable-id` (previously absent), no visual regression (screenshot matches prior styling)

## 21. Post-Code-Review Fix (CandidateCardProps duplicate type)

- [x] 21.1 `/code-review` also surfaced: `CandidateCardProps` (CandidateCard.tsx) redeclared `fullName`/`averageScore` independently of `KanbanCandidate` (KanbanColumn.tsx), letting the two drift silently on a future rename
- [x] 21.2 Pure type-level dedup, no behavior change — no new failing test applicable (existing `CandidateCard.test.tsx` already covers the runtime behavior and stays green); verified via `tsc --noEmit` instead, which is the correct check for a type-correctness fix
- [x] 21.3 Fixed: `CandidateCardProps` is now `Pick<KanbanCandidate, 'fullName' | 'averageScore'>`, importing the type from `./KanbanColumn`. Type-only import doesn't create a runtime circular dependency (erased at compile time) even though `KanbanColumn.tsx` imports the `CandidateCard` component itself — confirmed clean by `tsc --noEmit`
- [x] 21.4 Verify: 32/32 tests green, `tsc --noEmit` clean, no runtime/behavior change

## 22. Post-Code-Review Fix (positionService not grouped as service object)

- [x] 22.1 `/code-review` also surfaced: `positionService.js` exported two standalone functions instead of a grouped `positionService` object, contradicting `docs/frontend-standards.md`'s own worked example (literally named `positionService`) for this exact file
- [x] 22.2 Updated `positionService.test.js`/`candidateService.test.js` first to import the grouped object and call methods off it (`positionService.getInterviewFlow(...)`, confirmed red — module didn't export `positionService` yet)
- [x] 22.3 Fixed: `positionService.js` now exports a single `positionService = { getInterviewFlow, getCandidates }` object (also added the missing `console.error` to `getCandidates`'s catch, matching the earlier fix already applied to `getInterviewFlow`). For consistency — the real prevailing pattern was actually named exports (`candidateService.js`, pre-existing), which is what `positionService.js` had originally matched — also converted `candidateService.js` to the same grouped-object shape so both service files now agree with each other and with the documented standard, rather than leaving the codebase with two different conventions. Updated both consumers (`PositionDetails.tsx`, `useCandidateDragEnd.ts`) and their test mocks accordingly
- [x] 22.4 Verify: 32/32 tests green, `tsc --noEmit` clean

## 23. Post-Code-Review Fix (no memoization on KanbanColumn/CandidateCard)

- [x] 23.1 `/code-review` also surfaced: neither `KanbanColumn` nor `CandidateCard` were memoized, so every drag-and-drop re-rendered every column/card on the board, not just the two affected — confirmed the codebase's existing patterns (object-spread updates in `moveCandidateBetweenSteps` and the grouping effect) already preserve array references for untouched steps, so `React.memo`'s shallow prop comparison would actually skip re-rendering unaffected columns
- [x] 23.2 Pure performance fix, no behavior change — no new failing test applicable; verified via the existing suite staying green plus a live browser check (drag-and-drop still applies/persists, zero console errors)
- [x] 23.3 Wrapped both `CandidateCard` and `KanbanColumn`'s default exports in `React.memo`
- [x] 23.4 Verify: 32/32 tests green, `tsc --noEmit` clean; confirmed in real browser — drag-and-drop still works and persists correctly, zero console errors
