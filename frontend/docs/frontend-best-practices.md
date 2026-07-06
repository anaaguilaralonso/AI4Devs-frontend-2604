# Frontend Best Practices — LTI Talent Tracking System

> **Audit scope:** `frontend/src/` as of the current repository state.  
> **Stack detected:** Create React App 5 (`react-scripts`), React 18, partial TypeScript, React Router v6, React Bootstrap 2 / Bootstrap 5.  
> **Backend reference:** `backend/api-spec.yaml`, `backend/ManifestoBuenasPracticas.md` (backend only — not adopted on the frontend).

This document describes **how the frontend is actually coded today**, not how a greenfield React app should be built. Patterns are classified as intentional or accidental. When the codebase is inconsistent, that inconsistency is stated explicitly.

---

## Table of Contents

1. [Project Snapshot](#project-snapshot)
2. [Architecture & Organization](#architecture--organization)
3. [State Management](#state-management)
4. [Components](#components)
5. [Network Layer & Error Handling](#network-layer--error-handling)
6. [Typing (TypeScript)](#typing-typescript)
7. [Styling](#styling)
8. [Accessibility](#accessibility)
9. [Performance](#performance)
10. [Testing](#testing)
11. [Security](#security)
12. [CI/CD & Quality Gates](#cicd--quality-gates)
13. [Commits & PR Conventions](#commits--pr-conventions)
14. [Anti-patterns Detected](#anti-patterns-detected)
15. [How to Use This Document in Future Prompts](#how-to-use-this-document-in-future-prompts)

---

## Project Snapshot

| Area | Reality in this repo |
|---|---|
| Entry point | `index.tsx` → imports `./App` (resolves to **`App.js`**, not `App.tsx`) |
| Routes | `/`, `/add-candidate`, `/positions` |
| Pages | `RecruiterDashboard.js`, `AddCandidateForm.js`, `Positions.tsx` |
| Shared UI | `FileUploader.js` |
| Service module | `services/candidateService.js` — **exists but is never imported** |
| Global state | None |
| Data fetching library | None (raw `fetch` in components) |
| Tests | Zero test files; `npm test` is broken |
| CI | No `.github/` workflows |

**Critical inconsistency:** `App.tsx` is leftover Create React App boilerplate. The real application lives in `App.js`. Both files coexist; module resolution currently picks `App.js` first, but this is fragile and confusing for onboarding and AI copilots.

---

## Architecture & Organization

### INTENTIONAL (partial): Layer-by-type folder layout

The frontend uses a **flat, layer-based** structure — not feature folders:

```
frontend/src/
├── App.js              # routing shell
├── components/         # all UI pages and widgets
├── services/           # intended API layer (mostly unused)
├── assets/             # static images (e.g. lti-logo.png)
└── index.tsx           # CRA bootstrap
```

**Why it exists:** Small CRA scaffold extended incrementally. Each route maps 1:1 to a file in `components/`.

**Real example:**

```js
// App.js
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RecruiterDashboard from './components/RecruiterDashboard';
import AddCandidate from './components/AddCandidateForm';
import Positions from './components/Positions';

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<RecruiterDashboard />} />
      <Route path="/add-candidate" element={<AddCandidate />} />
      <Route path="/positions" element={<Positions />} />
    </Routes>
  </BrowserRouter>
);
```

**When to apply:** For the current project size (3 screens, 1 shared widget), this is acceptable.

**When NOT to apply:** When adding interview flows, position detail, or recruiter workflows — those will bloat `components/` and mix unrelated concerns. At that point, migrate to feature folders (`features/candidates/`, `features/positions/`).

---

### ACCIDENTAL / TECH DEBT: Dual entry files (`App.js` + `App.tsx`)

CRA's default `App.tsx` was never removed when `App.js` was added.

```tsx
// App.tsx — DEAD CODE today (not mounted)
function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>Edit <code>src/App.tsx</code> and save to reload.</p>
      </header>
    </div>
  );
}
```

**Cost of carrying this:** High confusion risk for developers and AI tools editing the wrong file; `App.css` and `logo.svg` remain tied to unused boilerplate.

**Fix:**

```tsx
// Single App.tsx (or App.js) — delete the other file
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// ...routes
```

---

### ACCIDENTAL / TECH DEBT: `services/` layer created but bypassed

`candidateService.js` wraps `axios` calls, but **no component imports it**. Components call `fetch` directly with duplicated URLs.

**Cost:** Two competing patterns for the same endpoints; `axios` is imported in the service file but **not listed in `package.json` dependencies** (would fail if the service were used).

**Fix:** Pick one HTTP approach, wire all components through `services/`, add `axios` to dependencies or remove it entirely.

---

## State Management

### INTENTIONAL: Local `useState` only — no global store

All state is component-local. There is no Redux, Zustand, Context, or server-state library.

**Real example (`AddCandidateForm.js`):**

```js
const [candidate, setCandidate] = useState({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  educations: [],
  workExperiences: [],
  cv: null
});
const [error, setError] = useState('');
const [successMessage, setSuccessMessage] = useState('');
```

**When to apply:** Simple forms with no cross-page sharing.

**When NOT to apply:** `Positions` filters, authenticated user session, or cached API lists — these currently have no state wiring at all (see Components section).

---

### ACCIDENTAL / TECH DEBT: No custom hooks extracted from forms

Repeated patterns (dynamic list add/remove, date normalization, API submit) live inline inside `AddCandidateForm.js` (~280 lines). There is no `hooks/` directory.

**Cost:** Copy-paste risk when adding similar forms (e.g. edit candidate, position editor).

**Fix:**

```ts
// hooks/useDynamicList.ts — example target shape
function useDynamicList<T>(initial: T[], emptyItem: () => T) {
  const [items, setItems] = useState(initial);
  const add = () => setItems((prev) => [...prev, emptyItem()]);
  const remove = (index: number) => setItems((prev) => prev.filter((_, i) => i !== index));
  const update = (index: number, patch: Partial<T>) =>
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  return { items, add, remove, update, setItems };
}
```

---

## Components

### INTENTIONAL: React Bootstrap composition for layout

Pages consistently use `Container`, `Row`, `Col`, `Card`, `Form`, `Button` from `react-bootstrap`.

**Real example (`RecruiterDashboard.js`):**

```js
<Container className="mt-5">
  <Row>
    <Col md={6}>
      <Card className="shadow p-4">
        <h5 className="mb-4">Añadir Candidato</h5>
        <Link to="/add-candidate">
          <Button variant="primary" className="btn-block">Añadir Nuevo Candidato</Button>
        </Link>
      </Card>
    </Col>
  </Row>
</Container>
```

**When to apply:** All new screens should continue using React Bootstrap primitives for visual consistency.

**When NOT to apply:** Do not introduce Tailwind, CSS Modules, or styled-components alongside Bootstrap without a deliberate migration — the UI is Bootstrap-native today.

---

### INTENTIONAL (in one file): Typed mock data in `Positions.tsx`

`Positions.tsx` is the only component with explicit domain types and a `React.FC` annotation.

```tsx
type Position = {
  title: string;
  manager: string;
  deadline: string;
  status: 'Abierto' | 'Contratado' | 'Cerrado' | 'Borrador';
};

const mockPositions: Position[] = [
  { title: 'Senior Backend Engineer', manager: 'John Doe', deadline: '2024-12-31', status: 'Abierto' },
  // ...
];
```

**When to apply:** Use this file as the template for TypeScript typing when connecting positions to the API.

**When NOT to apply:** Do not copy the mock-data pattern into production features — backend already exposes position endpoints (`/position/{id}/candidates`, etc.).

---

### ACCIDENTAL / TECH DEBT: Non-functional filter UI in `Positions.tsx`

Filter inputs are rendered but have **no `value`, `onChange`, or filtering logic**. Buttons ("Ver proceso", "Editar") have no handlers.

```tsx
<Form.Control type="text" placeholder="Buscar por título" />
<Form.Control as="select">
  <option value="">Estado</option>
  <option value="open">Abierto</option>
</Form.Control>
```

**Cost:** UI suggests capabilities that do not exist; misleads QA and stakeholders.

**Fix:** Either wire state + filter logic, or remove/disable controls until the API is integrated.

---

### ACCIDENTAL / TECH DEBT: `index` as React key for dynamic lists

```js
{candidate.educations.map((education, index) => (
  <div key={index} className="mb-3">
```

**Cost:** Reordering or deleting items can cause incorrect input focus/state reuse.

**Fix:** Use stable IDs (`crypto.randomUUID()` on add) or composite keys.

---

### ACCIDENTAL / TECH DEBT: Missing `description` field in work experience UI

The data model includes `description`, but the form never renders an input for it:

```js
const newSection = section === 'educations'
  ? { institution: '', title: '', startDate: '', endDate: '' }
  : { company: '', position: '', description: '', startDate: '', endDate: '' };
```

Work experience rows only expose company, position, and dates. `description` is always sent as `''`.

**Cost:** Data loss vs. backend schema (`api-spec.yaml` defines `description` for work experiences).

---

### ACCIDENTAL / TECH DEBT: Inconsistent `FileUploader` callback contract

```js
<FileUploader
  onChange={handleCVUpload}
  onUpload={handleCVUpload}
/>
```

Inside `FileUploader`, `onChange` receives a raw `File`; `onUpload` receives server JSON (`{ filePath, fileType }`). The parent passes the **same handler** to both, so the first call stores a `File` object, then the second overwrites with server metadata.

**Cost:** Works only because both fire sequentially and the submit handler re-reads `candidate.cv` after upload — fragile and non-obvious.

**Fix:**

```js
// Parent: separate handlers
const handleFileSelected = (file) => { /* optional preview */ };
const handleFileUploaded = (fileData) => setCandidate((c) => ({ ...c, cv: fileData }));

// FileUploader: only call onUpload after successful POST
```

---

## Network Layer & Error Handling

### INTENTIONAL (de facto): Inline `fetch` with manual status branching

`AddCandidateForm.js` handles HTTP directly inside `handleSubmit`:

```js
const res = await fetch('http://localhost:3010/candidates', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(candidateData)
});

if (res.status === 201) {
  setSuccessMessage('Candidato añadido con éxito');
} else if (res.status === 400) {
  const errorData = await res.json();
  throw new Error('Datos inválidos: ' + errorData.message);
} else if (res.status === 500) {
  throw new Error('Error interno del servidor');
}
```

**When to apply:** Only if you accept duplicated URL/error logic per component (current reality).

**When NOT to apply:** For any new endpoint — centralize in `services/` with shared error parsing.

---

### ACCIDENTAL / TECH DEBT: Hardcoded `http://localhost:3010` in multiple files

| File | Endpoint |
|---|---|
| `AddCandidateForm.js` | `POST /candidates` |
| `FileUploader.js` | `POST /upload` |
| `candidateService.js` (unused) | both |

`dotenv` is a dependency but **`REACT_APP_*` variables are never used**.

**Cost:** Production builds will call localhost; environment changes require editing source files.

**Fix:**

```js
// services/api.ts
const API_BASE = process.env.REACT_APP_API_URL ?? 'http://localhost:3010';

export async function postCandidate(data) {
  const res = await fetch(`${API_BASE}/candidates`, { method: 'POST', /* ... */ });
  // shared error handling
}
```

Add `.env` with `REACT_APP_API_URL=http://localhost:3010` for local dev.

---

### ACCIDENTAL / TECH DEBT: Asymmetric error UX

| Component | Error surfacing |
|---|---|
| `AddCandidateForm` | `Alert variant="danger"` with message |
| `FileUploader` | `console.error` only — user sees nothing on failure |

```js
} catch (error) {
  console.error('Error al subir archivo:', error);
}
```

**Cost:** Silent upload failures; user can submit candidate form with broken/missing CV metadata.

---

### MISSING: No loading state on form submit, no Error Boundaries, no retries

- `AddCandidateForm` has no `isSubmitting` flag or disabled submit button during POST.
- No `React.ErrorBoundary` anywhere.
- No retry logic for transient network errors.

---

## Typing (TypeScript)

### Reality: Hybrid JS/TS with `strict: true` but mostly untyped components

`tsconfig.json` enables `"strict": true` and `"allowJs": true`. In practice:

| File | Language | Typed? |
|---|---|---|
| `index.tsx`, `reportWebVitals.ts` | TS | Yes |
| `Positions.tsx` | TS | Yes — local `Position` type |
| `App.js`, `RecruiterDashboard.js`, `AddCandidateForm.js`, `FileUploader.js` | JS | No |
| `candidateService.js` | JS | No |

**When to apply TS:** New files — follow `Positions.tsx` (explicit types, `React.FC` optional).

**When NOT to apply:** Do not add `// @ts-nocheck` or migrate everything at once without a plan — mixed codebase is the current norm.

---

### ACCIDENTAL / TECH DEBT: No shared types with backend

Backend has `domain/models/Candidate.ts`, OpenAPI schemas in `api-spec.yaml`, and validators in `validator.ts`. The frontend duplicates shape knowledge implicitly in `useState` initial objects with no shared contract.

**Cost:** Frontend can send payloads the backend rejects (e.g. phone regex differs between `api-spec.yaml` and `validator.ts`; frontend only uses HTML5 `required`/`type="email"`).

**Fix:** Generate or manually maintain `frontend/src/types/candidate.ts` aligned with `api-spec.yaml`.

---

### ACCIDENTAL / TECH DEBT: Orphan `candidateService.js` uses `axios` without dependency

```js
import axios from 'axios';

export const uploadCV = async (file) => {
  const response = await axios.post('http://localhost:3010/upload', formData, { /* ... */ });
  return response.data;
};
```

`axios` is **not** in `frontend/package.json`. Importing this module would fail at build time.

---

## Styling

### INTENTIONAL: Bootstrap 5 utility classes + React Bootstrap components

Bootstrap CSS is imported once in `App.js`:

```js
import 'bootstrap/dist/css/bootstrap.min.css';
```

Components use utility classes: `mt-5`, `mb-4`, `shadow`, `shadow-sm`, `text-center`, `d-flex`, `justify-content-between`, and Bootstrap badge classes.

**When to apply:** Continue this pattern for spacing, layout, and cards.

**When NOT to apply:** Avoid adding large custom CSS files unless Bootstrap utilities are insufficient.

---

### INTENTIONAL: Third-party component CSS imported locally

`AddCandidateForm.js` imports DatePicker styles at component level:

```js
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
```

**When to apply:** Co-locate third-party CSS imports with the component that needs them.

---

### ACCIDENTAL / TECH DEBT: Mixed styling approaches on the same elements

```js
<Form.Control
  type="text"
  name="firstName"
  required
  onChange={...}
  className="form-control shadow-sm"  // redundant: Form.Control already renders .form-control
/>
```

Also mixes React Bootstrap `variant="primary"` with raw classes `className="btn btn-primary btn-block"`.

Inline styles appear in `RecruiterDashboard.js`:

```js
<img src={logo} alt="LTI Logo" style={{ width: '150px' }} />
```

**Cost:** Inconsistent button APIs; harder to theme globally.

---

### ACCIDENTAL / TECH DEBT: Unused CRA boilerplate styles

`App.css` and `index.css` are CRA defaults. `App.css` is only imported by unused `App.tsx`. `index.css` sets global font stack only.

---

## Accessibility

### INTENTIONAL (partial): Form labels via React Bootstrap `Form.Group`

`AddCandidateForm` associates labels with inputs using `controlId`:

```js
<Form.Group controlId="firstName">
  <Form.Label>Nombre</Form.Label>
  <Form.Control type="text" name="firstName" required onChange={...} />
</Form.Group>
```

**When to apply:** All new form fields should use `Form.Group` + `Form.Label`.

---

### ACCIDENTAL / TECH DEBT: Language and semantics mismatch

- UI copy is **Spanish** (`Dashboard del Reclutador`, `Agregar Candidato`).
- `public/index.html` declares `<html lang="en">` and `<title>React App</title>`.

Screen readers and SEO use the wrong language.

**Fix:** `<html lang="es">`, meaningful `<title>LTI - Talent Tracking</title>`.

---

### ACCIDENTAL / TECH DEBT: Filter controls without labels (`Positions.tsx`)

Search and select inputs rely only on `placeholder` — not exposed to assistive tech as labelled fields.

```tsx
<Form.Control type="text" placeholder="Buscar por título" />
```

**Fix:** Add visually hidden or visible `<Form.Label htmlFor="...">` for each control.

---

### ACCIDENTAL / TECH DEBT: Broken ARIA reference in `FileUploader`

```js
<FormControl
  type="file"
  aria-label="File"
  aria-describedby="basic-addon2"  // no element with id="basic-addon2" exists
/>
```

Spinner uses `role="status"` (good) but without `aria-live` region for upload completion message.

---

### ACCIDENTAL / TECH DEBT: `DatePicker` inputs lack associated labels

Education and work experience date fields use only `placeholderText`. No `Form.Label` or `aria-label`.

---

### ACCIDENTAL / TECH DEBT: Non-submit buttons inside `<Form>` without `type="button"`

```js
<Button onClick={() => handleAddSection('educations')}>Añadir Educación</Button>
```

Default `type` is `"submit"` in HTML forms — these buttons may trigger form submission unintentionally in some browsers.

**Fix:** `<Button type="button" onClick={...}>`.

---

## Performance

### INTENTIONAL (CRA default): Single-bundle delivery, no route-based code splitting

All routes are statically imported in `App.js`. Production build (verified): **~145 KB gzip** JS + **~35 KB gzip** CSS.

```js
import RecruiterDashboard from './components/RecruiterDashboard';
import AddCandidate from './components/AddCandidateForm';
import Positions from './components/Positions';
```

**When to apply:** Acceptable for 3 small pages at current scale.

**When NOT to apply:** If `react-datepicker`, icons, or heavy features grow — use `React.lazy` + `Suspense` per route.

---

### INTENTIONAL (CRA scaffold): `reportWebVitals` wired but inactive

```ts
// index.tsx
reportWebVitals(); // called without callback — metrics are not logged or sent
```

**When to apply:** Pass `console.log` or an analytics handler when performance monitoring is needed.

---

### MISSING: No `React.memo`, `useMemo`, or `useCallback` anywhere

Not a problem today (small trees, no expensive renders), but no established pattern exists for when to add them.

---

### MISSING: No image optimization strategy

`lti-logo.png` (~21 KB) is imported as a static asset. No `loading="lazy"`, no responsive `srcSet`. Acceptable for one header logo.

---

## Testing

### Reality: No frontend tests exist

- Zero `*.test.*` or `*.spec.*` files under `frontend/`.
- `@testing-library/react` and `@testing-library/jest-dom` are installed (CRA default) but unused.
- `package.json` script: `"test": "jest --config jest.config.js"` — **`jest.config.js` does not exist**; `npm test` fails immediately.

```
Error: Can't find a root directory while resolving a config file path.
Provided path to resolve: jest.config.js
```

**Contrast with backend:** Jest tests exist for `candidateService`, `positionService`, controllers (`*.test.ts`).

**Cost:** Regressions in form submission, upload flow, and routing are caught only manually.

**Fix (minimal):**

```json
// package.json — revert to CRA default until custom config is needed
"test": "react-scripts test"
```

Then add tests for `AddCandidateForm` submit behavior (mock `fetch`) and `FileUploader` error states.

---

## Security

### INTENTIONAL (React default): JSX auto-escaping for displayed strings

User input is rendered via React Bootstrap controls; no `dangerouslySetInnerHTML` in the codebase.

---

### ACCIDENTAL / TECH DEBT: Client-side validation is HTML5 only

```js
<Form.Control type="email" name="email" required />
<Form.Control type="text" name="firstName" required />
```

Backend enforces regex patterns (`api-spec.yaml`, `validator.ts`) that the frontend does not mirror. Users see generic server errors after submit instead of field-level validation.

**Cost:** Poor UX; unnecessary round-trips; error messages leak server validation wording.

---

### ACCIDENTAL / TECH DEBT: File upload without client-side checks

`FileUploader` accepts any file type/size. Validation is delegated entirely to the backend `multer` setup.

**Cost:** Large or malicious files uploaded before rejection; no user feedback on allowed types.

---

### LOW RISK: No secrets in frontend source

No API keys or tokens in `frontend/src/`. Hardcoded localhost URL is a deployment smell, not a credential leak.

---

## CI/CD & Quality Gates

### Reality: No automated frontend pipeline

- No `.github/workflows/`, GitLab CI, or similar in the repository.
- ESLint runs only as part of `react-scripts build` (not a standalone enforced script).
- Build emits warnings (e.g. unused `InputGroup` import in `AddCandidateForm.js`) but **still succeeds**.

**Backend contrast:** ESLint + Prettier config (`.eslintrc.js`, `.prettierrc`), Jest in CI-ready scripts.

**Cost:** Frontend quality depends entirely on local discipline; broken `npm test` goes unnoticed.

---

## Commits & PR Conventions

### Reality: No observable convention

Git history contains a single commit: `Initial commit`. No PR templates, no Conventional Commits, no branch naming docs.

**Do not invent conventions** — establish them when the team starts branching.

---

## Anti-patterns Detected

Ordered by impact/risk (highest first):

| # | Anti-pattern | Impact | Location |
|---|---|---|---|
| 1 | **Hardcoded API base URL** (`http://localhost:3010`) | Production deployment will fail or call wrong host | `AddCandidateForm.js`, `FileUploader.js`, `candidateService.js` |
| 2 | **`App.js` + `App.tsx` coexist** | Edits to wrong file silently have no effect; onboarding hazard | `src/App.js`, `src/App.tsx` |
| 3 | **`services/candidateService.js` orphaned; `axios` undeclared** | False sense of abstraction; import = build break | `services/candidateService.js`, `package.json` |
| 4 | **`npm test` broken** (missing `jest.config.js`) | Zero automated regression safety | `package.json` |
| 5 | **Silent upload errors** (`console.error` only) | Users submit candidates with invalid/missing CV | `FileUploader.js` |
| 6 | **`Positions.tsx` fake functionality** | Filters and action buttons do nothing; mock data only | `components/Positions.tsx` |
| 7 | **No shared types/validation with backend** | Invalid payloads, inconsistent error handling | All JS components vs `api-spec.yaml` |
| 8 | **Buttons inside form lack `type="button"`** | Accidental form submission | `AddCandidateForm.js` |
| 9 | **`<html lang="en">` with Spanish UI** | Accessibility and SEO mismatch | `public/index.html` |
| 10 | **No CI for frontend** | Lint warnings and test breakage accumulate | Repository root |

---

## How to Use This Document in Future Prompts

When asking an AI copilot to generate code for this project, cite these **concrete constraints** verbatim:

### Routing and app shell

> "The app entry is `App.js` (not `App.tsx`). Add routes with `react-router-dom` v6 `<Routes>` / `<Route>` inside `BrowserRouter`. Import Bootstrap CSS in the app shell: `import 'bootstrap/dist/css/bootstrap.min.css'`."

### UI components

> "Use `react-bootstrap` components (`Container`, `Row`, `Col`, `Card`, `Form`, `Button`, `Alert`) and Bootstrap 5 utility classes (`mt-5`, `shadow`, `mb-4`). Match the layout style in `RecruiterDashboard.js` and `AddCandidateForm.js`."

### State

> "Use local `useState` only — no Redux/Zustand/Context unless explicitly requested. For dynamic lists (educations, work experiences), follow the add/remove/update helpers in `AddCandidateForm.js`, but prefer stable keys over `index`."

### API calls

> "Backend runs at port 3010. Candidate creation: `POST /candidates` with JSON body (see `README.md` example). File upload: `POST /upload` with `FormData`. Format dates as `YYYY-MM-DD` via `.toISOString().slice(0, 10)` before submit. Handle status codes 201, 400, 500 explicitly like `AddCandidateForm.js` — but prefer centralizing in `services/` with `REACT_APP_API_URL`."

### TypeScript

> "New complex screens: follow `Positions.tsx` pattern with explicit types. Existing pages are `.js` — do not convert entire files to TS in drive-by refactors."

### Error and loading UX

> "Surface errors with `<Alert variant='danger'>` like `AddCandidateForm`. Do NOT follow `FileUploader`'s `console.error`-only pattern. Add `isSubmitting` + disabled button for async actions."

### What NOT to do (unless migrating deliberately)

> "Do not create a second `App` file. Do not add `axios` without adding it to `package.json` and using it consistently. Do not add mock data to production routes without a `// TODO: connect to API` comment. Do not add placeholder filter UI without state handlers."

### Example prompt snippet

```
Add a Position detail page at /positions/:id showing candidates for that position.

Constraints (from frontend/docs/frontend-best-practices.md):
- Route in App.js, page component in components/
- react-bootstrap layout matching Positions.tsx cards
- fetch GET /position/:id/candidates from process.env.REACT_APP_API_URL
- Alert for errors, loading spinner while fetching
- TypeScript types for Candidate list items
- Do not use mock data
```

---

*Generated from static analysis of `frontend/src/` and a verified production build. Re-run this audit after major refactors (service layer adoption, TypeScript migration, CI setup).*
