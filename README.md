# EMS dashboard

[Operations guide](docs/OPERATIONS.md) ? [EMS agent](https://github.com/strengerx/ems-agent) ? [EMS server](https://github.com/strengerx/ems-server)

**Release status: lab only.** [Stack audit and rollout conditions](https://github.com/strengerx/ems-agent/blob/main/docs/FINAL-STACK-AUDIT.md)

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

Refresh intervals vary by view. Operations and monitoring can poll every five seconds.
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

## Phase 21 - reconnect behavior

Use one VITE_SOCKETIO_URI pointing at the API or its load balancer. Keep
Socket.IO session affinity enabled for HTTP long polling. Network retries
use randomized backoff (1 second base, 15 seconds maximum). Device and
overview reports refresh after the authenticated socket reconnects, not
just when its underlying transport opens. REST polling remains available.
Explicit server session revocation signs the user out instead of reconnecting.

## Phase 22 - activity reports

Admins and managers can open Reports, apply inclusive Asia/Kolkata dates and choose
daily, Monday-week or monthly grouping. The employee list reflects the applied
date range. Use Refresh to reload both the list and report. Admin CSV and
Excel downloads use the last applied selection, not unsaved form edits.
The summary adds recorded device time; it is not a timesheet. See
[report definitions](https://github.com/strengerx/ems-agent/blob/main/docs/phases/PHASE-22.md).

## Phase 23 - attendance and typography

Employee accounts sign in to their own attendance view without a fleet socket.
Admins and managers can review team exceptions. Admins can set an organization
schedule or a full per-person replacement. Devices > Connection history shows
heartbeat connectivity, not attendance. See the [operating guide](https://github.com/strengerx/ems-agent/blob/main/docs/phases/PHASE-23.md).

Use Oswald for headings and Sentient for body text. Follow the [font setup](docs/OPERATIONS.md#fonts) before building. See [date and time utilities](src/utils/dateTime.ts).

### Date and time contract

Use en-IN and a 24-hour clock. Show 04 Jan 2027, 09:05, 09:05:03, or 04 Jan, 09:05 in tables. Hover or tap a relative device timestamp for the exact instant and timezone. Use ISO 8601 UTC for audit and wire timestamps; calendar filters and exports use YYYY-MM-DD. Elapsed durations use milliseconds, never differences between wall clocks. Invalid values display an em dash.

Calendar days and report buckets start at midnight Asia/Kolkata. Shift records retain their configured IANA zone. Policy expiry is entered in organization time and converted to UTC at submission. Existing stored timestamps are not rewritten. Run `node --test tests/dateTime.test.mjs` with Node 24 to check timezone boundaries and formatting.

## Activity privacy (23.1)

Admins publish exact executable names, exclusions, days, hours, Asia/Kolkata expiry and optional live sharing under Activity privacy. Assigned employees review and join there and separately through the EMS Windows tray or interactive agent terminal. Every policy replacement requires fresh consent. Devices shows collection, authorization and delivery independently. Live names use a restricted status request every five seconds, not the general Socket.IO feed. Attendance remains independent.

## Phase 25 - Operations dashboard

See the [operations guide](https://github.com/strengerx/ems-agent/blob/main/docs/phases/PHASE-25.md) for department filtering, live status, 24-hour usage and receipt diagnostics. Deploy the API before updating agents.

## Phase 26 - Employee profiles and analytics

See the [profiles guide](https://github.com/strengerx/ems-agent/blob/main/docs/phases/PHASE-26.md) for Analytics, current department membership, shift-day comparisons, device health retention and admin-only exports. Deploy the API before the client. No data reset or agent update is required for this phase.
