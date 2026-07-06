# app-routing Specification

## Purpose
TBD - created by archiving change position-kanban-board. Update Purpose after archive.

## Requirements

### Requirement: Client-side routing between positions list and position detail
The application SHALL mount a router so `/positions` renders the positions list and `/positions/:id` renders the detail page for that position.

#### Scenario: Navigating from list to detail
- **WHEN** a user clicks "Ver proceso" on a position card with id `5` in the positions list
- **THEN** the app navigates to `/positions/5` and renders the position detail page for position `5`

#### Scenario: Navigating back to the list
- **WHEN** a user clicks the back arrow on the position detail page
- **THEN** the app navigates to `/positions` and renders the positions list
