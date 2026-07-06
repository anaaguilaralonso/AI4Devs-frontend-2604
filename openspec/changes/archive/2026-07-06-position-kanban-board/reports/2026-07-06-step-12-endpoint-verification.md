# Step 12 Report - Manual Endpoint Testing with curl

- Date: 2026-07-06
- Change: position-kanban-board
- Agent: Claude Code (Sonnet 5)

## Environment
- Backend started with `npm start` (`node dist/index.js`) → `Server is running at http://localhost:3010`
- Postgres already running in Docker (`ai4devs-frontend-2604-db-1`, port 5432), seeded via `prisma/seed.ts`

## Critical Finding: Real API Contract Differs From Ticket/Design

While curl-testing, discovered the position endpoints don't match what the ticket described and what `positionService.js` was originally written against:

| Assumed (ticket + initial code) | Actual (`backend/src/index.ts:47`, `positionRoutes.ts`) |
|---|---|
| `GET /positions/:id/interviewFlow` | `GET /position/:id/interviewflow` (singular, lowercase) |
| `GET /positions/:id/candidates` | `GET /position/:id/candidates` (singular) |
| Response: `{ positionName, interviewFlow: {...} }` | Response: `{ interviewFlow: { positionName, interviewFlow: {...} } }` (double-wrapped — `positionController.ts:22` wraps an already-named `interviewFlow` service result in another `{ interviewFlow }` key) |

Fixed `frontend/src/services/positionService.js`:
- URLs corrected to `/position/:id/interviewflow` and `/position/:id/candidates`
- `getInterviewFlow` now unwraps `response.data.interviewFlow` before returning

Updated `positionService.test.js` to assert against the corrected URLs and the double-unwrap. Full frontend suite re-run after fix: **21/21 green**.

The `/candidates/:id` PUT route was correct as originally assumed (`backend/src/index.ts:41` mounts `candidateRoutes` at `/candidates`).

## Commands Executed & Responses

### GET /position/:id/interviewflow
```
curl -s http://localhost:3010/position/1/interviewflow
→ 200 {"interviewFlow":{"positionName":"Senior Full-Stack Engineer","interviewFlow":{"id":1,"description":"Standard development interview process","interviewSteps":[{"id":1,...,"name":"Initial Screening","orderIndex":1},{"id":2,...,"name":"Technical Interview","orderIndex":2},{"id":3,...,"name":"Manager Interview","orderIndex":2}]}}}
```

### GET /position/:id/candidates
```
curl -s http://localhost:3010/position/1/candidates
→ 200 [{"fullName":"John Doe","currentInterviewStep":"Technical Interview","averageScore":5,"id":1,"applicationId":1},{"fullName":"Jane Smith",...},{"fullName":"Carlos García","currentInterviewStep":"Initial Screening","averageScore":0,"id":3,"applicationId":4}]
```
Confirms `applicationId` is present, matching the design decision.

### PUT /candidates/:id (success)
```
curl -X PUT http://localhost:3010/candidates/3 -H "Content-Type: application/json" -d '{"applicationId":4,"currentInterviewStep":2}'
→ 200 {"message":"Candidate stage updated successfully","data":{"id":4,"positionId":1,"candidateId":3,"applicationDate":"2026-07-06T14:31:56.273Z","currentInterviewStep":2,"notes":null,"interviews":[]}}
```
**Restored** immediately after with a follow-up PUT setting `currentInterviewStep` back to `1` (original value) — confirmed 200 response with reverted value.

### Error cases
```
curl http://localhost:3010/position/9999/interviewflow
→ 404 {"message":"Position not found","error":"Position not found"}

curl -X PUT http://localhost:3010/candidates/3 -d '{"applicationId":"not-a-number","currentInterviewStep":1}'
→ 400 {"error":"Invalid position ID format"}

curl -X PUT http://localhost:3010/candidates/3 -d '{"applicationId":4,"currentInterviewStep":"not-a-number"}'
→ 400 {"error":"Invalid currentInterviewStep format"}
```

## Database State Verification
- Pre-test baseline: Carlos García (candidateId 3, applicationId 4) at `currentInterviewStep: 1` (Initial Screening)
- Mutated during test: PUT set it to `2` (Technical Interview)
- Restored: PUT set it back to `1`, confirmed via response body showing `currentInterviewStep: 1`
- Post-test state matches pre-test baseline

## Outcome
- Step 12 status: PASS (after fixing the discovered URL/response-shape mismatch)
- Blocking issues: none remaining — `positionService.js` now targets the real backend contract
