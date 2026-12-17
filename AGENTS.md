# AGENTS.md — Duitku Engineering Guide

This file provides rules, architecture context, and operational guardrails for AI coding agents working on **Duitku** (`Money-track3`).

## Project Overview
- **Product:** Duitku — Smart Personal Finance Web App (Indonesian UI, multi-currency).
- **Stack:** TypeScript + Vite + Vanilla DOM rendering (`src/main.ts`, `src/styles/main.css`), Supabase Auth & PostgreSQL (`supabase-schema.sql`), SheetJS (`xlsx`), Tesseract.js + optional Gemini Vision API for receipt OCR.
- **Deployment:** Vercel (`npm run build` outputs to `dist/`). Push to `origin/main` triggers automatic production deploy to `https://money-track3.vercel.app`.
- **Related Docs:** See [PRODUCT.md](./PRODUCT.md) for product scope and features, and [DESIGN.md](./DESIGN.md) for visual tokens, motion, and responsive specs.

## Repository Map
- `index.html` — App shell, Google Fonts (`Plus Jakarta Sans`, `JetBrains Mono`), external script tags, root `<main>` mount.
- `src/main.ts` — Core application state (`S`), Supabase client, offline SWR cache, views (`home`, `trx`, `accs`, `sav`, `inst`, `settings`), interactive components (3D card-toss deck, daily thermal receipt modal, theme-synced portal celebration modal), OCR scanner, CSV/XLSX/JSON export-import, and `bindWindowGlobals()`.
- `src/styles/main.css` — Design tokens (`:root`), dark-mode fallback, all component styles, ISO `1.586:1` frosted glass card deck, floating nav dock, thermal receipt paper & `@media print`, portal celebration screen, and multi-device responsive breakpoints.
- `supabase-schema.sql` — PostgreSQL schema & Row Level Security (RLS) policies for `accounts`, `transactions`, `installments`, `savings`, `saving_movements`, `budgets`, `recurring_transactions`.
- `vite.config.ts`, `tsconfig.json`, `vercel.json`, `package.json` — Build and hosting configuration.

## Non-Negotiable Architecture Rules
1. **Window Global Binding (`bindWindowGlobals()`):**
   - Views render HTML strings with inline event handlers (`onclick`, `onchange`, `oninput`, `onsubmit`).
   - Every handler referenced in HTML MUST be registered inside `bindWindowGlobals()` in `src/main.ts` AND typed in `declare global { interface Window { ... } }`.
   - `bindWindowGlobals()` MUST execute synchronously before `initSupabase()` so early clicks never throw `ReferenceError`.
2. **Fixed Navbar Stability During Card Deck Swipe:**
   - NEVER change `overflow-x: clip` to `overflow-x: hidden` on `html`, `body`, or `.wrap`.
   - NEVER reintroduce CSS `perspective` or negative `translateZ(...)` on `.card-deck-stage` or `.fin-card`.
   - Keep `nav` isolated on its own GPU compositing layer (`position: fixed; z-index: 45; isolation: isolate; transform: translate3d(0, 0, 0)`). Breaking this causes the bottom navbar to disappear on mobile/desktop during card swipe animations.
3. **Zero Splash Screen on Boot:**
   - Do not add blocking loading overlays or splash screens on startup. Boot immediately renders cached state (SWR) and silently refreshes from Supabase.
4. **Password Recovery Flow:**
   - Preserve `showRecovery` state during `boot()` when the URL contains Supabase recovery tokens (`type=recovery`), and clean the URL hash after a successful password update.
5. **Theme Token Discipline:**
   - Duitku applies its 6 themes (`Modern`, `Klasik`, `Gelap`, `Senja`, `Samudra`, `OLED`) by setting CSS variables (`--bg`, `--card`, `--main`, `--main2`, `--main-light`, `--in`, `--out`, `--hero1`, `--hero2`, `--ink`, `--mute`, `--line`, `--shadow-float`) on `document.documentElement.style`.
   - Never hardcode brand/surface colors in new components; always reference CSS variables (and `color-mix(in srgb, ...)` for translucent accents) so every theme updates automatically.
6. **Performance:**
   - Reuse `aggregateMonthStats()` (single-pass $O(N)$) for monthly dashboard totals rather than filtering `S.tx` multiple times per render.
   - Always sanitize user-provided strings with `esc()` before interpolating into HTML templates.

## UI & Accessibility Floor
- Maintain WCAG AA contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text/UI icons). Keep `--mute` at `#475569` (light) / `#94a3b8` (dark) or stronger.
- Use `font-variant-numeric: tabular-nums` on all monetary figures and dates.
- Never use `border-left` accent stripes on rounded cards.
- Respect `@media (prefers-reduced-motion: reduce)` for all animations and transitions.
- Support Escape key closing for sheets and modals (`#duitkuReceiptModal`, `#duitkuSuccessModal`, `.sheet-bg`).
- Keep touch targets at least `40px–44px` on mobile and verify layouts across mobile (`<= 390px`), tablet (`>= 820px`), desktop (`>= 1120px`), and short landscape (`max-height: 540px`).

## Verification & Release Checklist
1. Check changed files with the UI/code quality detector before committing:
   ```powershell
   impeccable detect --json --changed
   ```
   Expected output: `[]` (zero findings).
2. Double-check TypeScript syntax, strict types, and `Window` interface declarations in `src/main.ts` (Vercel runs `npm run build` on deploy).
3. Commit with Conventional Commits (`feat(ui): ...`, `fix(...): ...`) and push to `origin/main`.
