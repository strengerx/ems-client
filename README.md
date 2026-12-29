# EMS dashboard

Independent React/TypeScript client. Use Node 24.24.0 (see [.nvmrc](.nvmrc)).
Run `npm ci`, `npm run lint` and `npm run build`. The
[checks workflow](.github/workflows/checks.yml) does not test live API behavior.

For local development, copy [.env.example](.env.example) to a new .env file if
none exists. VITE_API_URL includes /api; VITE_SOCKETIO_URI uses the server origin.
Both are public browser settings, never credentials. Start with
`npm run dev -- --host 127.0.0.1` and allow the browser origin on the API.
## Operations

The dashboard uses the normal EMS API. Allow the exact browser origin in
both CORS_ORIGINS and WSIO_CLIENT_ORIGINS. Admins can issue enrollment
tokens and assign or unassign devices. Managers have read-only device and
activity views. The API remains the authority for all permissions.

Fleet totals and lists refresh every 30 seconds while the tab is active.
Live indicates Socket.IO connectivity, not that every agent is online.
Queue counts and resource readings come from the latest heartbeat; missing
values are not zero. Historical activity filters use local calendar dates.
The directory and history use server pagination.

Run npm run test:dashboard from the adjacent agent checkout to exercise
the production build against a disposable local API, MongoDB and Edge.
The dashboard lockfile includes playwright-core; no browser is downloaded.

## Security operations

Sign in again following the session upgrade. Sign out ends the server session.
Admins can use Employees → Sign out all, Devices → Credentials and Security
history. Managers cannot perform these actions. An issued recovery ticket
does not invalidate an active credential until it is redeemed. For suspected
compromise revoke first; transfer the replacement ticket privately. Never
paste credentials into issue reports or browser environment variables.

## Original scaffold notes

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Phase 21 - reconnect behavior

Use one VITE_SOCKETIO_URI pointing at the API or its load balancer. Keep
Socket.IO session affinity enabled for HTTP long polling. Network retries
use randomized backoff (1 second base, 15 seconds maximum). Device and
overview reports refresh after the authenticated socket reconnects, not
just when its underlying transport opens. REST polling remains available.
Explicit server session revocation signs the user out instead of reconnecting.

## Phase 22 - activity reports

Admins and managers can open Reports, apply inclusive UTC dates and choose
daily, Monday-week or monthly grouping. The employee list reflects the applied
date range. Use Refresh to reload both the list and report. Admin CSV and
Excel downloads use the last applied selection, not unsaved form edits.
The summary adds recorded device time; it is not a timesheet. See
[report definitions](<../EMS-A V2/docs/phases/PHASE-22.md>).

## Phase 23 - attendance and typography

Employee accounts sign in to their own attendance view without a fleet socket.
Admins and managers can review team exceptions. Admins can set an organization
schedule or a full per-person replacement. Devices > Connection history shows
heartbeat connectivity, not attendance. See the [operating guide](<../EMS-A V2/docs/phases/PHASE-23.md>).

Reinstall locked dependencies before building. Bricolage Grotesque headings
and Onest interface text use locally bundled Fontsource variable fonts;
no external font service is required.

## Activity privacy (23.1)

Admins publish exact executable names, exclusions, days, hours, UTC expiry and optional live sharing under Activity privacy. Assigned employees review and join there and separately in the interactive agent terminal. Every policy replacement requires fresh consent. Devices shows collection, authorization and delivery independently. Live names use a restricted status request every five seconds, not the general Socket.IO feed. Attendance remains independent.
