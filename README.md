# ROOT-CALCULATOR-PRO
Engineering Calculator App

## Netlify deployment

Netlify uses Node.js 22 and publishes `www/`. The configured command is `npm run install:ci && npm run verify:release`.

The web build can run without Supabase. In that case, the app works locally without an account, but cloud sign-in and synchronization are unavailable. To enable them later, configure `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY`) in the hosting build environment and redeploy. Use only a public publishable or anon key, never a server-side key. See `EMAIL_OTP_SETUP.md` for production email OTP and SMTP setup.


## v40.0 — Additive enhancement pack

- Added a global command/search palette (Ctrl/⌘+K), section favorites, and recent-section navigation.
- Added result copy/print actions, sortable tables, CSV export, and JSON backup import/export.
- Added keyboard navigation, accessible focus states, numeric-input safeguards, reading preferences, compact/focus modes, scroll progress, and online/offline status.
- Added a responsive visual refinement layer that respects the existing light/dark theme and print layout.
- Updated the service-worker cache and web build asset list for the new enhancement files.

All existing calculators, stored data keys, and original modules remain in place. Backup import explicitly asks before replacing local data.

## v43.1 — account and native build repair

- Unified account access around six-digit email OTP (no password login UI).
- First-time email sign-in can create an account automatically.
- Added a native AdMob bridge with consent-first initialization and Google test ads in debug builds.
- Netlify builds the complete web bundle; the Supabase loader tries the local SDK before CDNs and REST fallback.
- See `EMAIL_OTP_SETUP_AR.md` before enabling cloud authentication.


## V48.0.0 — Field Operations Suite

Added local quantity takeoff, budget tracking, road-defect log, safety risk register, maintenance schedule, survey point capture with KML/GPX export, IndexedDB photo journal, offline engineering guide, project progress indicator and CSV export. See `V48.0.0_FIELD_OPERATIONS_SUITE_AR.md` for scope and limitations.

## V49.0.0 — Technical Office & Contracts PRO
Added six structured field-office modules: claims/variations, asphalt mix component register, temporary traffic management, GIS road assets, contractor register, and MIR/WIR/RFI submittal tracking. Records support create/edit/delete, input validation, CSV export per module, JSON export for all modules, offline-first local storage, and inclusion in the existing cloud JSON backup/restore payload. See `V49.0.0_TECHNICAL_OFFICE_SUITE_AR.md` for scope and limitations.

## V68.0.0 — Campaign Audit
See `V68.0.0_CAMPAIGN_AUDIT_AR.md` and apply `SUPABASE_V68_CAMPAIGN_AUDIT.sql` after migrations V64–V67 to enable admin-only campaign event history.

## V75.0.0 — Release readiness
- Bumped the application version and service-worker cache to V75.
- Updated regression checks to validate the new release cache/version.
- Added `V75.0.0_RELEASE_READINESS_AR.md` with the production deployment gate and security checklist.
- V75 preserves the V74 online-sync implementation; live cloud operation still requires the user's real Supabase project configuration and production build verification.


## V77.0.0 — Pre-release audit and CI hardening
- Fixed `.gitignore` rules that previously excluded Supabase Edge Function source files from Git commits.
- Updated GitHub Actions workflow labels and made regression tests mandatory before web/Android builds.
- Removed a duplicate production-output verification step in the network build workflow.
- Kept production builds blocked until real Supabase public configuration and the official SDK bundle are present.
- See `V77.0.0_PRE_RELEASE_AUDIT_AR.md` for verified checks and remaining external release gates.


## V77 — تبسيط الواجهة
راجع `V77.0.0_UX_SIMPLIFICATION_AR.md` لتفاصيل تحسين التنقل وخانات الإدخال على الهاتف.

## V79 — Cloudflare Pages and engineering AI

- Cloudflare Pages deployment settings, Supabase connection, and secure AI Edge Function deployment are documented in `CLOUDFLARE_PAGES_AND_AI_SETUP_AR.md`.
- Production release now builds the non-test AdMob bundle and emits Cloudflare `_redirects` / `_headers`.
- V79 navigation is a horizontal, swipe-scrollable section bar across screen sizes; non-engineering HR/Azkar shortcuts and duplicate links are removed from the visible rail without deleting their underlying code or stored data.
