# Dashboard operator guide

## Develop and verify

Use Node 24.24.0. Run `npm ci`, then configure [public browser settings](../.env.example). For a local API use http://localhost:3000/api for VITE_API_URL and http://localhost:3000 for VITE_SOCKETIO_URI. Allow the dashboard origin on both API transports. Never set secrets in VITE variables.

Run `npm run dev -- --host 127.0.0.1`. Before publishing run `node --test tests/dateTime.test.mjs`, `npm run lint` and `npm run build`. Test the production bundle against a disposable API with all three roles.

## Fonts

The repository includes [Oswald and its license](../public/fonts/oswald/OFL.txt). Obtain the official Sentient variable webfont directly from [Fontshare](https://www.fontshare.com/fonts/sentient) under its terms. Place the unmodified file at `public/fonts/sentient/Sentient-Variable.woff2` before building. The binary stays outside Git; provision it in the build environment too. Without it the interface falls back to Georgia or another serif. Check both fonts in the browser network panel.

## Role walkthrough

- **Administrator:** set organization preferences, assign employees and devices, publish policies, verify enrollment and monitor deployment rings. Confirm the destination version before rollback; Stop can change the previous target.
- **Manager:** check department filters, attendance exceptions, incidents and permitted reports. Verify access again after a transfer. A missing chart is not evidence of absence.
- **Employee:** review Activity privacy, join voluntarily, then choose the session-only or remembered option in the Windows tray. Review attendance separately from application history.

## Interpret live data

Socket connectivity, device freshness, authorization, observation and delivery answer different questions. If a card looks stale, check the latest heartbeat and REST refresh. If only the app is missing, check viewer permission, policy, participation and sample age. If history is missing, check interval closure and receipt status. Do not show an old app as live during an outage.

## Maintenance

Keep route, permission and configuration notes in this repository up to date with UI changes. Verify mobile layouts, keyboard navigation, both themes, organization-time boundaries and export scope. For full browser verification use the [agent integration lab](https://github.com/strengerx/ems-agent/blob/main/scripts/phase18/run.mjs).
