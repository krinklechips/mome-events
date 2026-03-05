# mome MVP Monorepo Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a production-shaped MVP with two views (`Admin`, `User`) for no-login event galleries, QR/link event access, direct uploads, admin event management, expiry enforcement, and preset theme templates.

**Architecture:** Use a PNPM monorepo with isolated apps for web UI, API, and worker. Keep theme behavior config-driven (`theme_key` + optional `theme_overrides`) and apply only to header/colors for MVP. Use direct-to-object-storage uploads via pre-signed URLs, async image variant generation in worker, and paginated gallery polling for near real-time refresh.

**Tech Stack:** Next.js (App Router), NestJS, Prisma + PostgreSQL, Redis + BullMQ, S3-compatible storage (AWS S3/Cloudflare R2/MinIO), Zod, Vitest, Playwright.

---

## Locked Product Scope

- Views:
- `Admin` (email/password login)
- `User` (`/e/{slug}`, no login)
- Admin first screen: `Events Dashboard` with `Create Event`.
- Theme MVP:
- Required `theme_key` at event creation (`WEDDING|BIRTHDAY|CORPORATE|GRADUATION|BABY_SHOWER|GENERIC`)
- Optional `theme_overrides` JSON for accent override only
- Theme affects header + colors only (not gallery layout)
- MVP includes:
- Event CRUD (minimal), QR/link generation, expiry management
- User upload + gallery feed + polling refresh
- Admin photo delete + export all
- Basic device-based seen/new
- Explicitly out of MVP:
- Face recognition
- pHash near-duplicate detection
- WebSocket transport
- Photographer mode

## Repo Structure

```text
/apps
  /web
  /api
  /worker
/packages
  /db
  /shared
/infra
  docker-compose.yml
```

## API Surface (locked)

Public:
- `GET /e/:slug`
- `GET /e/:slug/photos?cursor=...`
- `POST /e/:slug/upload/init`
- `POST /e/:slug/upload/complete`
- `POST /e/:slug/device/seen`

Admin:
- `POST /admin/login`
- `POST /admin/events`
- `GET /admin/events`
- `GET /admin/events/:id`
- `PATCH /admin/events/:id`
- `DELETE /admin/photos/:id`
- `GET /admin/events/:id/export`
- `POST /admin/events/:id/qr`

---

### Task 1: Bootstrap monorepo and baseline tooling

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `turbo.json`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `README.md`

**Step 1: Create workspace manifests**

Define workspaces for `apps/*` and `packages/*`, plus root scripts (`dev`, `build`, `test`, `lint`, `typecheck`).

**Step 2: Add app/package skeletons**

Create directories:
- `apps/web`
- `apps/api`
- `apps/worker`
- `packages/db`
- `packages/shared`
- `infra`

**Step 3: Add shared TypeScript config**

Expose strict compiler options for all packages.

**Step 4: Verify workspace boots**

Run: `pnpm -w install`  
Expected: lockfile generated, all workspaces detected.

**Step 5: Commit**

```bash
git add .
git commit -m "chore: initialize mome monorepo workspace"
```

---

### Task 2: Define shared contracts and theme presets

**Files:**
- Create: `packages/shared/src/themes.ts`
- Create: `packages/shared/src/contracts/event.ts`
- Create: `packages/shared/src/contracts/upload.ts`
- Create: `packages/shared/src/index.ts`
- Test: `packages/shared/test/themes.spec.ts`

**Step 1: Write failing tests for theme lookup and merge**

Cover:
- valid theme keys resolve preset
- accent override replaces only accent token
- unknown key falls back to `GENERIC`

**Step 2: Run tests to confirm failure**

Run: `pnpm --filter @mome/shared test themes.spec.ts`  
Expected: FAIL (missing exports).

**Step 3: Implement theme model**

Include:
- `ThemeKey` enum
- `ThemePreset` type: `name`, `palette`, `fonts`, `headerStyle`, `pattern`
- `THEME_PRESETS` map
- `resolveTheme(themeKey, overrides)`

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/shared test`  
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/shared
git commit -m "feat(shared): add theme presets and event/upload contracts"
```

---

### Task 3: Model database schema and migrations (Prisma)

**Files:**
- Create: `packages/db/prisma/schema.prisma`
- Create: `packages/db/src/client.ts`
- Create: `packages/db/src/index.ts`
- Create: `packages/db/prisma/seed.ts`
- Test: `packages/db/test/schema.spec.ts`

**Step 1: Write failing schema expectations**

Test for models:
- `Event`
- `Photo`
- `Device`
- `DeviceEventState`
- `Admin`

Required Event fields:
- `slug`, `title`, `eventDate`, `hashtag`, `accentColor`
- `themeKey`, `themeOverrides`, `expiresAt`

**Step 2: Run schema test**

Run: `pnpm --filter @mome/db test`  
Expected: FAIL.

**Step 3: Implement Prisma schema**

Key enums:
- `EventStatus`: `ACTIVE|EXPIRED|ARCHIVED`
- `PhotoStatus`: `PROCESSING|READY|BLOCKED|DELETED`

Relations:
- `Event 1..N Photo`
- `Device N..N Event` via `DeviceEventState`

Indexes:
- `Event.slug` unique
- `Photo.eventId + createdAt`
- `DeviceEventState.deviceId + eventId` unique

**Step 4: Run migration and generate client**

Run:
- `pnpm --filter @mome/db prisma migrate dev --name init`
- `pnpm --filter @mome/db prisma generate`

Expected: migration folder + generated client.

**Step 5: Commit**

```bash
git add packages/db
git commit -m "feat(db): add prisma schema for events photos devices and admins"
```

---

### Task 4: Add local infra for Postgres, Redis, and S3-compatible storage

**Files:**
- Create: `infra/docker-compose.yml`
- Create: `.env.example`

**Step 1: Define local services**

Services:
- `postgres`
- `redis`
- `minio`

**Step 2: Add env variables**

Include:
- `DATABASE_URL`
- `REDIS_URL`
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_REGION`
- `JWT_SECRET`

**Step 3: Start infra**

Run: `docker compose -f infra/docker-compose.yml up -d`  
Expected: 3 containers healthy.

**Step 4: Smoke check connectivity**

Run API/db health script (created in later task) once available.

**Step 5: Commit**

```bash
git add infra .env.example
git commit -m "chore(infra): add local postgres redis and minio stack"
```

---

### Task 5: Build API app skeleton with auth and module boundaries

**Files:**
- Create: `apps/api/src/main.ts`
- Create: `apps/api/src/app.module.ts`
- Create: `apps/api/src/modules/admin/*`
- Create: `apps/api/src/modules/events/*`
- Create: `apps/api/src/modules/photos/*`
- Create: `apps/api/src/modules/uploads/*`
- Create: `apps/api/src/modules/devices/*`
- Create: `apps/api/test/health.e2e-spec.ts`

**Step 1: Write failing health e2e test**

Test `GET /health` returns `200`.

**Step 2: Run test to confirm fail**

Run: `pnpm --filter @mome/api test:e2e`  
Expected: FAIL.

**Step 3: Implement Nest bootstrap and health route**

Enable:
- global validation pipe
- CORS for web origin
- prefix `/api`

**Step 4: Re-run e2e**

Run: `pnpm --filter @mome/api test:e2e`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/api
git commit -m "feat(api): scaffold nest app with health endpoint"
```

---

### Task 6: Implement admin auth and event dashboard APIs

**Files:**
- Modify: `apps/api/src/modules/admin/*`
- Modify: `apps/api/src/modules/events/*`
- Create: `apps/api/test/admin-events.e2e-spec.ts`
- Modify: `packages/shared/src/contracts/event.ts`

**Step 1: Write failing e2e tests**

Cover:
- `POST /admin/login` returns JWT
- `POST /admin/events` creates event with `themeKey`
- `GET /admin/events` lists events with counts/status
- `GET /admin/events/:id` returns details + link + theme
- `PATCH /admin/events/:id` updates expiry and accent override

**Step 2: Run tests**

Run: `pnpm --filter @mome/api test:e2e admin-events`  
Expected: FAIL.

**Step 3: Implement endpoints**

Rules:
- slug generated from random token, not title
- `themeKey` required; `themeOverrides` optional
- expiry defaults to 6 months if omitted
- status computed from `expiresAt`

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/api test:e2e admin-events`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/api packages/shared
git commit -m "feat(api): add admin login and event management endpoints"
```

---

### Task 7: Implement guest event, gallery, and seen/new device APIs

**Files:**
- Modify: `apps/api/src/modules/events/*`
- Modify: `apps/api/src/modules/photos/*`
- Modify: `apps/api/src/modules/devices/*`
- Create: `apps/api/test/guest-event.e2e-spec.ts`

**Step 1: Write failing guest tests**

Cover:
- `GET /e/:slug` returns event + `effectiveTheme` + uploadEnabled
- `GET /e/:slug/photos` paginates by cursor
- `POST /e/:slug/device/seen` upserts `DeviceEventState`

**Step 2: Run tests**

Run: `pnpm --filter @mome/api test:e2e guest-event`  
Expected: FAIL.

**Step 3: Implement logic**

Rules:
- resolve device id from header/cookie
- upload disabled if expired
- `newCount` based on `lastViewedAt`

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/api test:e2e guest-event`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/api
git commit -m "feat(api): add public event gallery and device seen state APIs"
```

---

### Task 8: Implement upload init/complete with pre-signed URLs

**Files:**
- Modify: `apps/api/src/modules/uploads/*`
- Create: `apps/api/src/integrations/storage/s3.service.ts`
- Create: `apps/api/test/upload.e2e-spec.ts`

**Step 1: Write failing upload tests**

Cover:
- `POST /e/:slug/upload/init` returns object key + signed URL
- `POST /e/:slug/upload/complete` creates `Photo` in `PROCESSING`
- expired event blocks upload init

**Step 2: Run tests**

Run: `pnpm --filter @mome/api test:e2e upload`  
Expected: FAIL.

**Step 3: Implement endpoints**

Rules:
- validate mime/size limits
- event-scoped object keys
- queue worker job on complete

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/api test:e2e upload`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/api
git commit -m "feat(api): add presigned upload init and complete endpoints"
```

---

### Task 9: Build worker for image variants and photo readiness

**Files:**
- Create: `apps/worker/src/main.ts`
- Create: `apps/worker/src/jobs/process-photo.job.ts`
- Create: `apps/worker/src/services/image.service.ts`
- Create: `apps/worker/test/process-photo.spec.ts`

**Step 1: Write failing worker test**

Cover:
- consumes job payload
- creates display + thumbnail
- updates DB photo status to `READY`

**Step 2: Run worker tests**

Run: `pnpm --filter @mome/worker test`  
Expected: FAIL.

**Step 3: Implement processor**

Use `sharp`:
- display max width 1600
- thumb max width 400
- persist variant URLs to photo record

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/worker test`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/worker
git commit -m "feat(worker): process uploads into display and thumbnail variants"
```

---

### Task 10: Build Next.js user event page with theme provider

**Files:**
- Create: `apps/web/app/e/[slug]/page.tsx`
- Create: `apps/web/components/theme/ThemeProvider.tsx`
- Create: `apps/web/components/event/EventHeader.tsx`
- Create: `apps/web/components/event/UploadModal.tsx`
- Create: `apps/web/components/event/GalleryGrid.tsx`
- Create: `apps/web/lib/api/public.ts`
- Test: `apps/web/test/event-page.spec.tsx`

**Step 1: Write failing UI tests**

Cover:
- theme CSS vars applied from API `effectiveTheme`
- header renders event title/date/hashtag
- gallery list renders thumbnails
- upload button disabled on expired events

**Step 2: Run tests**

Run: `pnpm --filter @mome/web test event-page`  
Expected: FAIL.

**Step 3: Implement user page**

Behavior:
- fetch `GET /e/:slug`
- fetch paginated photos
- polling refresh every 10s (MVP)
- localStorage `lastSeenAt` and new badge

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/web test event-page`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web
git commit -m "feat(web): add themed user event page with upload and gallery polling"
```

---

### Task 11: Build admin UI (login, dashboard, create event, event detail)

**Files:**
- Create: `apps/web/app/admin/login/page.tsx`
- Create: `apps/web/app/admin/events/page.tsx`
- Create: `apps/web/app/admin/events/new/page.tsx`
- Create: `apps/web/app/admin/events/[id]/page.tsx`
- Create: `apps/web/components/admin/EventsTable.tsx`
- Create: `apps/web/components/admin/CreateEventForm.tsx`
- Create: `apps/web/components/admin/QrModal.tsx`
- Create: `apps/web/components/admin/ExpiryModal.tsx`
- Create: `apps/web/lib/api/admin.ts`
- Test: `apps/web/test/admin-flow.spec.tsx`

**Step 1: Write failing admin tests**

Cover:
- dashboard renders events and `Create Event` CTA
- create form includes `theme` dropdown
- event detail supports QR, expiry update, delete photo, export

**Step 2: Run tests**

Run: `pnpm --filter @mome/web test admin-flow`  
Expected: FAIL.

**Step 3: Implement admin pages/components**

Rules:
- dashboard is default post-login route
- `Theme Template` required
- accent override optional
- table action buttons: View, QR, Download, Extend Expiry, Archive

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/web test admin-flow`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web
git commit -m "feat(web): add admin dashboard create event and event detail management"
```

---

### Task 12: Add QR generation and event export in API

**Files:**
- Modify: `apps/api/src/modules/events/*`
- Create: `apps/api/src/integrations/qr/qr.service.ts`
- Create: `apps/api/src/modules/events/export.service.ts`
- Create: `apps/api/test/qr-export.e2e-spec.ts`

**Step 1: Write failing tests**

Cover:
- `POST /admin/events/:id/qr` returns PNG buffer or signed asset URL
- `GET /admin/events/:id/export` streams zip

**Step 2: Run tests**

Run: `pnpm --filter @mome/api test:e2e qr-export`  
Expected: FAIL.

**Step 3: Implement QR + export**

Rules:
- QR encodes canonical public event URL
- export includes originals or display variants by query flag

**Step 4: Re-run tests**

Run: `pnpm --filter @mome/api test:e2e qr-export`  
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/api
git commit -m "feat(api): add qr generation and event photo export"
```

---

### Task 13: End-to-end acceptance and hardening

**Files:**
- Create: `apps/web/e2e/mvp.spec.ts`
- Modify: `README.md`

**Step 1: Write E2E spec for acceptance criteria**

Cover:
- admin login -> dashboard
- create event with theme
- copy link/QR open user page
- upload photo and verify gallery presence
- expire event and confirm upload blocked

**Step 2: Run E2E test**

Run: `pnpm --filter @mome/web test:e2e`  
Expected: FAIL then PASS after fixes.

**Step 3: Fix any cross-app defects**

Prioritize:
- auth/session issues
- CORS
- upload and worker race conditions

**Step 4: Final verification**

Run:
- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`
- `pnpm --filter @mome/web test:e2e`

Expected: all PASS.

**Step 5: Commit**

```bash
git add .
git commit -m "test: add e2e acceptance coverage for mome mvp"
```

---

## Route and Component Map (Implementation Reference)

Web routes:
- `/admin/login`
- `/admin/events`
- `/admin/events/new`
- `/admin/events/[id]`
- `/e/[slug]`

Core components:
- `ThemeProvider`
- `AdminLayout`
- `EventsTable`
- `CreateEventForm`
- `QrModal`
- `ExpiryModal`
- `UploadModal`
- `GalleryGrid`
- `NewBadge`

## Definition of Done

- Admin dashboard is first screen post-login.
- Event creation requires theme and returns QR + link.
- User opens event via slug without login.
- Upload is direct-to-storage and processed to thumbnail/display.
- Gallery is paginated and refreshes via polling.
- Device seen/new works for same device.
- Expired events block uploads.
- Admin can delete photos, extend expiry, export photos.
- Theme system works with preset + accent override only.

## Codex Execution Prompt (paste into implementation session)

```text
Implement this MVP exactly from docs/plans/2026-03-05-mome-mvp-monorepo-implementation.md.
Constraints:
1) Use monorepo structure /apps/web /apps/api /apps/worker /packages/db /packages/shared.
2) Do TDD for every endpoint/component in the plan.
3) Preserve locked scope: no face recognition, no websocket, no pHash in MVP.
4) Theme scope: header + colors only; theme_key required; theme_overrides accent only.
5) Admin first page must be Events Dashboard with Create Event.
6) Use presigned upload init/complete and worker-generated display+thumb variants.
7) Verify with lint, typecheck, unit/e2e tests before claiming done.
8) Commit after each task in the plan.
```
