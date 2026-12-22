# RepDesk Front-end agent instructions

## Repository and commands

- The application is in `minha-spa/`. Run application commands from that directory.
- Use npm and the existing `package-lock.json`; do not introduce another package manager.
- Available scripts:
  - `npm run dev` - start the Vite development server.
  - `npm run build` - run TypeScript project build checks and produce the Vite bundle.
  - `npm run lint` - run Oxlint.
  - `npm run preview` - serve the built application.
- There is currently no test script or test suite. After behavior changes, at minimum run `npm run lint` and `npm run build`; add focused tests only when the repository gains a test runner.

## Architecture

- Keep feature code under `src/features/<feature>/`.
- Shared application code belongs in `src/shared/`.
- Application composition belongs in `src/app/`, especially providers and routing.
- Existing feature structure:
  - `api/` for HTTP operations.
  - `hooks/` for React Query hooks.
  - `model/` for types and constants.
  - `pages/` for routed screens.
  - `ui/` for reusable or feature-specific components.
- Keep route registration in `src/app/router/AppRouter.tsx` and screens inside the corresponding feature.
- Preserve the existing React 19, TypeScript, Vite, React Router, React Query, Axios, Zod, MSW, and Tailwind-style CSS setup.

## React and TypeScript conventions

- Prefer named function components and exported hooks/components.
- Use `type` imports for types and keep runtime and type imports separate when appropriate.
- Preserve strict TypeScript settings in `tsconfig.app.json`: no unused locals or parameters.
- Do not use `any`; prefer existing types or introduce a precise local type.
- Use explicit state types for mutation and form state. Normalize form values before submitting them.
- Use React Query for server state: query keys as arrays, mutations for writes, and `invalidateQueries` after successful mutations.
- Keep `queryKey` prefixes stable. The service-orders feature uses `SERVICE_ORDERS_QUERY_KEY`.
- Avoid duplicating API calls inside components; add methods to the feature API module and hooks to the feature hooks module.

## Routing and application shell

- Use React Router DOM APIs already present in the project.
- Render page content through `AppShell` for authenticated application areas.
- Unimplemented routes may remain placeholders, but do not silently remove or change existing URLs.
- Preserve redirect behavior such as `/dashboard` redirecting to `/`.
- Do not introduce route changes for a local-only implementation unless the task explicitly requests them.

## API and tenant behavior

- Use the shared `http` Axios instance from `src/shared/api/http.ts` instead of creating new Axios clients.
- The API base URL is derived from `window.location` plus `VITE_API_PORT` and defaults to port `8080`.
- API paths are relative to `/api/v1`.
- Tenant subdomains on `*.localhost` and normal hostnames must continue to add `X-Tenant-ID` through the shared HTTP client.
- Treat tenant validation and tenant-specific API errors as existing product behavior.
- Preserve response fallbacks used by service-orders API methods, including array responses and HTTP 204/empty-page handling.
- URL-path values must be encoded with `encodeURIComponent` where appropriate.

## Service-order domain

- The main implementation is in `src/features/service-orders/`.
- `ServiceOrder` and request payload types are in `model/serviceOrder.types.ts`.
- Status labels and values are centralized in `model/serviceOrder.constants.ts`; keep UI labels and status values consistent.
- Status values must match the backend contract. Do not assume that an enum-like union is a free-form status API.
- Keep protocol search, status filtering, pagination, create/edit/delete flows, and cache invalidation synchronized.
- Use `protocol` as the deletion identifier and use `id ?? protocol`/protocol for card identity where the API permits.
- Preserve checklist booleans and optional fields when mapping edit payloads.
- Normalize monetary input by accepting comma or dot decimal separators and reject negative or non-numeric values.
- Trim user-entered text before API submission; omit empty optional observations and ETA values from create requests unless the task requires otherwise.

## Styling and UI

- Follow the existing dark RepDesk visual system and CSS custom properties in `src/index.css`.
- Reuse existing `rd-*` class names and component CSS files before inventing another styling system.
- Keep layouts responsive. Existing breakpoints and patterns are in the feature and shell CSS files.
- Use semantic HTML, visible loading/error/empty states, and accessible labels for form controls.
- Preserve Portuguese UI copy and Brazilian formatting conventions, including `pt-BR` currency and dates.
- Add component-specific styles beside the feature page or component rather than expanding global styles unless the rule is genuinely shared.

## Forms and async work

- Keep submit buttons disabled while mutations or requests are pending.
- Prevent closing dialogs while a write operation is in progress.
- Display concise, visible errors using existing `rd-os-error` patterns.
- On success, invalidate relevant React Query caches and update local searched/selected data only when necessary.
- Preserve `finally` cleanup for loading state and do not swallow request failures silently.
- Avoid state synchronization in effects when state can be initialized or updated directly.

## Editing and validation

- Inspect nearby files and reuse existing patterns before creating helpers or abstractions.
- Make surgical changes and do not overwrite unrelated worktree changes.
- Do not create or edit lockfiles manually.
- Run `npm run lint` and `npm run build` for the affected app after implementation.
- If a change introduces testable behavior and no test infrastructure exists, keep the change small and verify it through the build and a targeted browser/manual flow instead of adding a new framework without a request.
- Update directly related documentation or placeholders when URLs, scripts, or domain behavior change.
