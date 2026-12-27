# ResumeLens frontend fixes

This update keeps the existing ResumeLens design and project structure. It changes only workspace state handling, history behaviour, a small keyboard-focus treatment, and the backend API handoff contract.

## Changes in this update

- **Logout cleanup:** signing out now clears in-memory reports, history, active report selection, quick-scan state, cached settings, and the associated browser storage keys.
- **Account isolation:** cached reports, history, active report selection, and settings are associated with the signed-in email. A different account does not hydrate the previous account's cached workspace. Switching accounts clears the prior in-memory workspace.
- **Revision history:** each newly generated analysis is added as a separate history entry. Only a matching report ID is de-duplicated, so earlier report IDs remain available as older versions.
- **Latest-first history:** new and refreshed history is sorted by analysis date, newest first.
- **Final report deletion:** deleting the last report now leaves an empty report collection instead of repopulating it with demo reports. If the active report is deleted, selection moves to the next available report or clears.
- **Keyboard focus:** the resume file picker button has a visible keyboard focus indicator. The drop area remains paired with a normal keyboard-operable Browse Files button.
- **Backend handoff:** `API_CONTRACTS.md` now explicitly requires each analysis request to create a distinct report ID and preserve earlier analysis records. This is required for permanent revision history and must be implemented by the backend.

## Existing fixes retained from the previous update

- History refresh updates the shared workspace history from the API response.
- History shows loading feedback while refreshing and on its first empty load.
- Workspace hydration handles malformed stored items independently and merges settings with defaults.
- The upload target-role field syncs with the hydrated profile without overwriting a role the user has edited.
- Upload and quick-scan progress indicators expose progressbar semantics.
- Share-link and clipboard failures display user-visible errors.
- Direct analysis links fetch a report by ID when it is not already in local workspace state.
- History deletion displays a per-record loading indicator.

## Not changed

- Existing layout, colours, typography, page structure, animations, 3D scenes, and feature set.
- Demo content and placeholders used for frontend demonstration.
- Backend parsing, AI scoring, database persistence, authentication/session invalidation, and server-side authorization.

## Backend requirements for complete revision history

The frontend can display and preserve versions it receives, but permanent cross-device history depends on backend support. For each successful `POST /api/resume/analyze`, the backend must:

1. Create a new report/history record with a unique ID, even when the same resume is analyzed again.
2. Keep previous records rather than overwriting them.
3. Return all records from `GET /api/resume/history`, newest first (the frontend also sorts them locally).
4. Delete only the record whose ID is passed to `DELETE /api/resume/:id`.

## Verification

- TypeScript/TSX syntax transpilation passed for the modified TSX files.
- A full dependency install could not complete in this environment (`npm ci` timed out), so full TypeScript type-checking, ESLint, and production build remain unverified. Run `npm ci`, `npm run typecheck`, `npm run lint`, and `npm run build` in an environment with package registry access before submission.
