# Admin console architecture

This describes `adminapp` as of commit `ee0b31a` (audited 2026-12-26). The system-wide document is `ARCHITECTURE.md` in the `serverbloop` repository.
Changing this document needs human approval: see [CONTRIBUTING.md](CONTRIBUTING.md).

## 1. Purpose

An internal web console for administrators to manage brokers, listings, subscriptions, notifications, the waitlist and app content. It is a client of the BrokerLoop API and has no database or server-side business logic of its own.

```mermaid
flowchart LR
  P["Pages<br/>src/app/(dashboard)"] --> AM["API modules<br/>src/lib/api/modules"]
  AM --> C["Axios client<br/>src/lib/api/client.ts"]
  C -->|JWT| S["BrokerLoop API<br/>/api/v1"]
  P -->|signed image upload| CL["Cloudinary"]
```

Stack: Next.js 16 (App Router), React 19, Tailwind 4, Axios, TypeScript. The dashboard renders in the browser.

## 2. Structure

| Path | Responsibility |
|---|---|
| `src/app/login` | Sign-in page |
| `src/app/(dashboard)` | Signed-in pages and their shared layout |
| `src/lib/api/client.ts` | Base URL, token header, handling of 401 and 403 |
| `src/lib/api/contracts.ts` | Unwraps the API's `{ data }` envelope |
| `src/lib/api/modules` | One file per API area; the only place that calls the API |
| `src/lib/config.ts` | API address and route paths |
| `src/components/providers` | Auth, metrics, theme and toast state |
| `src/components` | Feature and shared UI components |
| `src/types/domain.ts` | Shared types |

## 3. Pages and API areas

| Page | API area |
|---|---|
| `/dashboard`, `/analytics`, `/operations` | `/admin/dashboard`, `/admin/analytics`, `/admin/properties` |
| `/brokers`, `/brokers/[id]` | `/admin/brokers` |
| `/properties` | `/admin/properties`, `/upload/signature` |
| `/subscriptions` | `/admin/subscriptions` |
| `/notifications`, `/audit` | `/admin/notifications`, `/admin/audit-logs` |
| `/waitlist` | `/admin/integrations/waitlist` |
| `/system` | `/admin/system`, `/admin/address-areas`, `/admin/app-content` |

## 4. Authentication

1. The login page posts to `/auth/login` and stores the returned token in the browser.
2. The console loads `/auth/me` and rejects accounts whose role is not `ADMIN`.
3. A 401 or 403 from the API clears the token and returns to the login page.

The role check here only controls the interface. The API enforces access.

## 5. State

React context holds the signed-in user and dashboard metrics, which refresh every 60 seconds. Pages load their own data. There is no shared query cache.

## 6. Configuration and deployment

`NEXT_PUBLIC_API_BASE_URL` sets the API address, including `/api/v1`. It is built into the browser bundle, so it must never hold a secret. Without it, the console uses `http://localhost:4000/api/v1`.

The repository has no deployment configuration for the web console; the owner should record the hosting here. `app.json` and `eas.json` are Expo files that the Next.js app does not use.

## 7. Core files

[.github/core-files.txt](.github/core-files.txt) lists the files that define this architecture.

## 8. Architecture change log

Every change to a core file adds a row, even when the design stays the same.

| Date | Change | Effect on architecture |
|---|---|---|
| 2026-12-26 | First version of this document, and change control added | None; describes existing code |
