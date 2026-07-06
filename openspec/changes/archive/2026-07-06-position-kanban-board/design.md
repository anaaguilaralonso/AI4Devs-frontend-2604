## Context

`Positions.tsx` renders a static, hardcoded `mockPositions` list with a "Ver proceso" button that currently does nothing. `App.tsx` (a dead, never-bundled CRA boilerplate file — see "Apply-time corrections" below) suggested no router existed; the real entry `App.js` already had one. The backend already exposes everything this page needs, though the actual URLs and response shape differ from what the ticket describes (confirmed by curl against the running backend during apply — see below):
- `GET /position/:id/interviewflow` (singular `position`, lowercase `interviewflow` — **not** `/positions/:id/interviewFlow`) → `{ interviewFlow: { positionName, interviewFlow: { interviewSteps: [{id, name, orderIndex, ...}] } } }`, i.e. **double-wrapped**: `positionController.ts:22` does `res.json({ interviewFlow })` around a service result that's already named `interviewFlow` (`backend/src/application/services/positionService.ts:36`). `positionService.js` unwraps this.
- `GET /position/:id/candidates` (singular `position` — **not** `/positions/:id/candidates`) → `[{ id, applicationId, fullName, currentInterviewStep, averageScore }]` (`positionService.ts:12`) — `applicationId` is present, so no backend follow-up is needed.
- `PUT /candidates/:id` with body `{ applicationId, currentInterviewStep }` (`candidateController.ts:34`, `candidateRoutes.ts:22`) — this is the real route; the ticket text referencing `PUT /candidates/:id/stage` with `new_interview_step` does not exist in the codebase and must not be used.

No drag-and-drop library is installed. `docs/frontend-standards.md:70` documents "React Beautiful DND 13.1.1" but it was never added to `package.json`, and the project is unmaintained since 2022.

### Apply-time corrections (discovered during implementation, not caught at design time)
- **`App.js` vs `App.tsx`**: `frontend/src/App.js` already existed (initial commit) with a working `BrowserRouter`/`Routes` wired to real components (`/`, `/add-candidate`, `/positions`). `App.tsx` was dead code — CRA/webpack resolves `.js` before `.tsx` (`react-scripts/config/paths.js:34-46`), so `import App from './App'` always resolved to `App.js`, never `App.tsx`. The route for this change was added to the real `App.js`; `App.tsx` was deleted.
- **Position endpoint paths & response shape**: see above — confirmed via curl during the mandatory endpoint-verification step, not caught during design because the design phase verified controller/service *logic* but not the actual mounted route path (`backend/src/index.ts:47`: `app.use('/position', positionRoutes)`) or the exact response wrapping.
- **Missing dependencies**: `axios` was imported by the pre-existing `candidateService.js` but was never installed (`npm install axios` run during apply) — a latent break unrelated to this change's scope, needed for any service-layer test/usage to work at all. `frontend/package.json`'s `test` script also referenced a `jest.config.js` that never existed in git history; added it (with `babel.config.js`, `setupTests.ts`) so `npm test` works at all.

## Goals / Non-Goals

**Goals:**
- Render a Kanban board at `/positions/:id`: columns from `interviewFlow.interviewSteps` (sorted by `orderIndex`), cards from `/candidates` grouped by matching `currentInterviewStep` name to column name.
- Support drag-and-drop stage changes with optimistic UI update, backend persistence, and revert-on-error.
- Wire real navigation between `/positions` and `/positions/:id` (both directions).
- Responsive layout: columns stack full-width on mobile (≤576px / Bootstrap `xs`).

**Non-Goals:**
- Replacing `Positions.tsx`'s mock data with a real `GET /positions` call (out of scope; only the "Ver proceso" navigation is wired).
- Candidate detail views, adding/removing candidates, or editing scores from the board.
- Backend changes — everything needed already exists.

## Decisions

**Routing library**: use the already-installed `react-router-dom` v6. Add `BrowserRouter`/`Routes`/`Route` in `App.tsx` with two routes: `/positions` → `Positions`, `/positions/:id` → `PositionDetails`. Alternative considered: keep no routing and use conditional state — rejected, ticket explicitly calls for a real route and back-navigation via URL.

**Drag-and-drop library**: use `@hello-pangea/dnd` instead of the `frontend-standards.md`-documented `react-beautiful-dnd`. Same API (drop-in `DragDropContext`/`Droppable`/`Draggable`), actively maintained fork. `docs/frontend-standards.md` is updated as part of this change to reference it. Alternative considered: install `react-beautiful-dnd` as documented — rejected per team decision (flagged in ticket as unmaintained since 2022).

**Candidate identity for the PUT call**: the board must send `applicationId` (from the `/candidates` response) and the target column's step `id` as `currentInterviewStep` in the `PUT /candidates/:id` body, using the candidate's `id` (candidate id, not application id) as the URL param — matching `updateCandidateStageController`'s destructuring of `req.body` vs `req.params.id`.

**State shape**: `PositionDetails` holds candidates grouped by column in local component state (e.g. `Record<stepId, Candidate[]>`), rebuilt from the flat `/candidates` response on load using step *name* matching (API groups by `currentInterviewStep` name, not id). On drag end: move the card between arrays synchronously (optimistic), fire the PUT, and on failure move it back and show a Bootstrap `Alert`.

**Loading/error state**: two independent request states (`interviewFlow`, `candidates`) so a failure in one doesn't block rendering context from the other (e.g. show the position title even if candidates fail to load) — each surfaces its own spinner/`Alert` per `frontend-standards.md` convention.

**Service file extension**: new `positionService.js` follows the existing `candidateService.js` convention (plain JS with axios, no `.ts`) — the repo's committed pattern for the service layer is JS today, and `frontend-standards.md`'s TS-migration guidance applies to *components*, not this existing service layer. New components (`PositionDetails`, `KanbanColumn`, `CandidateCard`) are `.tsx` and fully typed. Error messages in new/edited service code are English-only (do not copy `candidateService.js`'s existing Spanish strings).

## Risks / Trade-offs

- [Risk] Matching candidates to columns by step *name* string (API doesn't return a step id on the candidate) → could silently drop a candidate into no column if names ever diverge (e.g. typo, i18n). Mitigation: log/surface unmatched candidates instead of silently dropping; covered by a test case.
- [Risk] `@hello-pangea/dnd` swap deviates from documented standard → Mitigation: update `docs/frontend-standards.md` in the same change so docs and code stay in sync (per project rule that documentation is the source of truth).
- [Risk] Optimistic update + failed PUT could leave UI briefly inconsistent with backend if the user drags again before the revert completes → Mitigation: disable further drags on the affected card while its PUT is in flight.

## Migration Plan

No data migration. Deploy is a standard frontend release: add dependency (`@hello-pangea/dnd`), ship new route/components. No rollback concerns beyond reverting the frontend deploy.

## Open Questions

None — backend behavior, response shapes, and library choice were all confirmed against the current codebase before writing this design.
