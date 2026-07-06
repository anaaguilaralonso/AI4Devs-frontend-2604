# Step 13 Report - E2E Verification

- Date: 2026-07-06
- Change: position-kanban-board
- Agent: Claude Code (Sonnet 5)

## Tooling Note

The mandatory-steps checklist specifies Playwright **MCP** tools; none were available in this session (confirmed via `ToolSearch`). Options discussed with the user:
1. Use Cypress (project's documented E2E framework) — but Cypress, like the dnd library, is documented in `frontend-standards.md` but was never actually installed or configured (no `cypress.config`, not in `node_modules`). Scaffolding it from scratch was judged out of scope for this change.
2. Manual browser verification — **chosen**.

Since this machine is a real macOS host (not a headless container) with network access, drove the app with an **ephemeral** `playwright` install (`npm install playwright@1.61.1` + `npx playwright install chromium`) inside the session scratchpad directory only — nothing added to the repo, no new dependency, no committed test file. This satisfies "drive the actual golden path in a real browser and observe it," per the `run` skill's guidance, without expanding the change's scope with new permanent E2E tooling.

## Environment
- Backend: `npm start` in `backend/` → `http://localhost:3010` (Postgres already running in Docker, seeded)
- Frontend: `npm start` in `frontend/` → `http://localhost:3000` (`BROWSER=none` to avoid opening a real browser tab)

## Scenarios Executed

1. **Navigate `/positions` → `/positions/:id`**: clicked "Ver proceso" on the first position card, URL changed to `/positions/1`, board rendered with title "Senior Full-Stack Engineer" and 3 ordered columns (Initial Screening, Technical Interview, Manager Interview) with correct candidates/scores. Screenshot: `02b-kanban-board.png`.
2. **Drag-and-drop**: dragged "Carlos García" from Initial Screening to Technical Interview via real mouse down/move/up events. UI updated immediately (screenshot `03-after-drag.png`). Confirmed **actual backend persistence** via `curl http://localhost:3010/position/1/candidates` — Carlos García's `currentInterviewStep` was `"Technical Interview"` in the live DB, not just optimistic local state.
3. **Back arrow**: clicked the back arrow, URL returned to `/positions`, "Posiciones" list rendered (screenshot `04-back-to-positions.png`).
4. **Mobile viewport (375×800)**: re-navigated to the board at 375px width — columns stack vertically, each full-width (screenshot `05-mobile-375.png`).
5. **Console errors**: zero console errors captured across the entire flow (`CONSOLE_ERRORS: []`).

## Database State Verification
- Pre-test baseline: Carlos García (candidateId 3 / applicationId 4) at `currentInterviewStep: 1` (Initial Screening)
- Mutated by the real drag interaction: `currentInterviewStep` became `2` (Technical Interview), confirmed via `GET /position/1/candidates`
- Restored: `PUT /candidates/3` with `currentInterviewStep: 1`, confirmed in response
- Post-test state matches pre-test baseline

## Cleanup
- Killed frontend (`react-scripts start`) and backend (`node dist/index.js`) background processes
- Ephemeral `playwright` install lives only under the session scratchpad directory, never touched the repo

## Outcome
- Step 13 status: PASS (verified manually in a real browser, Playwright MCP unavailable; Cypress scaffolding declined as out of scope)
- Blocking issues: none
