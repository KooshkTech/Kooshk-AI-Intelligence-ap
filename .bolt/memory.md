# Project memory

## Product intent & audience

- **Kooshik AI** — enterprise AI Knowledge & Intelligence Platform (RAG, knowledge management, SQL approvals); SMB + Enterprise; Cloud SaaS and Private/Self-hosted deployment models visually distinguished.
- Audience: enterprise users/operators. SQL approval is a critical human-in-the-loop workflow — approval is always an explicit action, never triggered by viewing.
- Existing FastAPI backend (LangGraph, PostgreSQL, Qdrant, Redis) + legacy Streamlit app are authoritative and external — never fabricate endpoints, metrics, or telemetry; never modify/deploy them.
- **Phases 0–4 accepted. Phase 5 not started (explicit user instruction). Phase 7 completed:** seven-theme design system + full i18n (7 languages, RTL Arabic).
- Target evolution: multi-tenant enterprise SaaS (orgs/workspaces, RBAC, quotas, audit logging).

## Brand personality & voice

- Polished enterprise SaaS: professional, trustworthy, precise.
- Honest about capability boundaries — copy distinguishes demo data, implemented backend features, and "Not connected yet / Backend capability pending" states; no fake charts, sent invitations, or fabricated audit events. Demo usage marked "demo"; illustrative content labeled. This honesty requirement extends to translated copy in all 7 languages.

## Visual design & UX direction

- **Nav: 35 registered pages.** Phase 1 = Workspace (Overview, AI Copilot, Documents, Knowledge Base/Collections); Phase 4 = Organization module (six pages in `src/pages/organization.tsx`); remaining pages show explicit not-connected states.
- App shell: organization/workspace selector (visual only), profile + sign-out, Cloud vs Private deployment distinction. `orgName` threaded into Overview.
- **Phase 7 themes (7):** Midnight, Graphite, Deep Ocean (dark); Pure Light, Warm Sand, Soft Lavender, Forest (light). Tokens (`--ink`, `--surface`, `--blue`, etc.) defined on `.app-shell` base + per-theme CSS blocks; `theme-*` classes applied to document root so tokens cascade; `data-theme`/`data-appearance` attributes as styling hooks. Base tokens originally on `.app-shell`/`.theme-dark` cascade cleanly.
- Light/Dark/System appearance radio; System follows `prefers-color-scheme` with live listener. Old sidebar light/dark toggle removed (and obsolete `.theme-switcher` CSS rules deleted).
- Full state coverage via preview state switcher (hidden when signed in): ready, loading, empty, failed, unauthorized, forbidden, unavailable; processing, pending/approved/rejected, partial results.
- Per-capability demo/live separation (`authReady`); Demo/Live pill reflects actual `/query` connectivity; live never silently falls back to demo. Copilot: history, cancel/stop, citations with "Source previews", Clear conversation.
- **i18n:** `src/i18n/` (`config.ts`, `translations/` — one dictionary per language, shared hooks). Seven languages: en (default fallback), fi, ar (RTL), de, fr, es, zh-Hans. **153 keys per language, script-verified parity.** Dot-notation keys (e.g. `navigation.dashboard`, `common.loading`). Language selector: native names (English, Suomi, العربية, Deutsch, Français, Español, 中文), no flags, menu semantics (`aria-haspopup`, `menuitemradio`), keyboard + mobile support, instant switching.
- **Arabic RTL:** `dir="rtl"` + `lang="ar"` on root; sidebar, content margin, popovers, toasts, quote borders, mobile slide-in mirrored; charts/SQL blocks stay LTR; logical CSS properties (`margin-inline-start`, `text-align: start`); mixed-direction text (emails, URLs, identifiers) protected.
- Formatting via `Intl` per active locale (dates, numbers; safe fallbacks).
- Long-locale resilience: German/Finnish labels wrap/ellipsize, never break layout.
- Accessibility (WCAG 2.2 AA target): focus-visible, `lang`/`dir` attributes, menu semantics, `prefers-reduced-motion` support, no color-only status, accessible tables/dialogs, semantic HTML.
- Responsive preserved: sidebar + mobile drawer, no horizontal overflow; new header controls collapse gracefully on small screens.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript, Tailwind 3, lucide-react, `@/` alias (per `.bolt/prompt`; avoid extra UI/icon packages). No routing library — registry/module switcher. No new deps added in Phase 7 (custom i18n, no library). Never install deps, deploy, or touch backend/Streamlit without reporting why.
- Persistence: only theme, appearance, language in localStorage — each validated on read with safe fallbacks; writes guarded when storage unavailable. Browser-language detection, default English. No tokens/secrets in storage; memory-only session contract untouched.
- Phase 7 files: `src/i18n/*` (new), App shell rewrite (providers, theme/language popovers), shared UI components translated (state panels, badges, sign-in), large Phase 7 CSS block appended to `src/index.css`.
- Untouched by design: `src/lib/api.ts`, `src/lib/session.ts`, `src/lib/rag.ts`, backend, DB, API contracts, auth flow, SQL-execution boundary, demo/live separation, all Phase 0–5 page modules.
- Architecture: `src/lib/api.ts` single typed client (Bearer injection, memory-only token, `credentials: 'omit'`, ~30 s timeout, only 401 expires session); `src/lib/rag.ts` typed `/query` (60 s). Registration disabled (`allowRegistration: false`). `/query/sql/execute` deliberately unwired (query_id ownership verification unresolved — hard security boundary).
- Multi-tenant security posture: selected org never treated as access grant; no permission toggles; roles "proposed/display-only"; sample data fenced with banners; backend sole enforcer.
- Verification discipline: never simulate live results, never guess backend URL, frontend visibility ≠ authorization, do not claim visual testing not performed.

## Open questions & assumptions

- **Blocked on:** staging backend URL (`VITE_API_BASE_URL`) and staging test account; CORS allowlist unconfirmable until then. Production excluded.
- **Phase 7 visual verification pending:** no browser available in this environment — Arabic RTL mirroring, theme swatch rendering, and OS-follow behavior verified at code/build level only; user should do a quick preview pass.
- Never live-verified: real `/auth/login` + `/query` response shapes (citation structure unexercised), 401 expiry, 403, timeout, refresh, CORS. Token lifetime/refresh unknown; admin/invite flow needs confirmation.
- Unverified backend contracts: documents/upload, chat persistence, retrieval telemetry, workflow events, SQL approvals, analytics, security/cache/usage, organization/member/role/invitation/audit endpoints (all Phase 4 surfaces are display-only sample data), collection/indexing management.
- No automated test suite installed yet; Phase 7 verification was TS/ESLint/build + ad-hoc parity/route-consistency scripts. If a test runner is added for the Phase 7 test list (themes/i18n/regression), it requires a dependency change — must be reported first.
- Re-run protocol once URL + account exist: login valid/invalid/expiry, one harmless RAG question with citation inspection, CORS observation (report exact allowlist entry if it fails; never bypass), error-path checks.
- After live verification: wire Knowledge Base to real document endpoints; confirm org/workspace data serving before making shell selector real; then wire org module. **Awaiting user go-ahead for Phase 5 and Phase 8 scope; never start phases automatically.**