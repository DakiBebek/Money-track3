# DESIGN.md — Duitku Design System

## Design Philosophy
- **Product Mode:** **Operate** — high-clarity personal finance cockpit where numbers, balances, and daily actions are scannable at a glance.
- **Visual Signature:** Clean elevated surfaces (`--card` on `--bg`) paired with tactile **Frosted Glass Fintech** hero elements (ISO-proportioned account cards, floating glass navigation dock, and theme-synced celebration portal).
- **Motion Principle:** Physics-backed, purposeful motion (card-toss swipe physics, staggered portal celebration reveal) with full `@media (prefers-reduced-motion: reduce)` fallback.

## Typography
- **Primary UI Font:** `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` with OpenType alternates (`'cv02', 'cv03', 'cv04', 'cv11'`).
- **Monospace Font:** `'JetBrains Mono', monospace` — used for card numbers, thermal receipt line items, and tabular data.
- **Tabular Numerals:** All currency figures, percentages, and balances enforce `font-variant-numeric: tabular-nums` so numbers align cleanly during updates.

## Color & Theme System
Duitku supports **6 live themes** (`Modern`, `Klasik`, `Gelap`, `Senja`, `Samudra`, `OLED`) applied via CSS custom properties on `:root`:

| Token | Default Light (`Modern`) | System Dark Fallback | Role |
| :--- | :--- | :--- | :--- |
| `--bg` | `#f8fafc` | `#090d16` | Page canvas |
| `--card` | `#ffffff` | `#131b2e` | Primary card & sheet surface |
| `--card-subtle` | `#f1f5f9` | `#1a243d` | Secondary surface / pills |
| `--ink` | `#0f172a` | `#f8fafc` | Primary text |
| `--ink-secondary` | `#334155` | `#cbd5e1` | Secondary headings & labels |
| `--mute` | `#475569` | `#94a3b8` | Muted metadata (WCAG AA compliant) |
| `--line` | `#e2e8f0` | `#1e293b` | 1px hairline borders |
| `--main` / `--main2` | `#2563eb` / `#1d4ed8` | `#3b82f6` / `#60a5fa` | Brand primary & gradient end |
| `--in` / `--in-bg` | `#059669` / `#ecfdf5` | `#10b981` / `rgba(16,185,129,.14)` | Income / positive / deposit |
| `--out` / `--out-bg` | `#e11d48` / `#fff1f2` | `#f43f5e` / `rgba(244,63,94,.14)` | Expense / negative / withdraw |
| `--warn` / `--warn-bg` | `#d97706` / `#fef3c7` | `#fbbf24` / `rgba(251,191,36,.14)` | Budget warnings |

## Radius & Elevation
- `--radius-sm: 8px` (inputs, badges, chips)
- `--radius-md: 14px` (form controls, action tiles)
- `--radius-lg: 20px` (standard `.card` containers)
- `--radius-xl: 28px` (modals, desktop celebration stage, floating dock)
- Shadows scale smoothly from `--shadow-sm` (resting card) to `--shadow-float` (primary CTAs & active pills).

## Signature Components
1. **ISO/IEC 7810 ID-1 Frosted Glass Card Deck (`.card-deck-stage`, `.fin-card`)**
   - Exact physical credit card proportion: `aspect-ratio: 1.586 / 1` (85.6mm x 53.98mm).
   - Layered 3D stack (`data-pos="0|1|2"`) with pointer drag + velocity-aware toss-out animation (`tossDeckCard`), dot pagination (`jumpDeckTo`), and `ArrowLeft`/`ArrowRight` keyboard navigation.
   - Glass specular rim (`border: 1px solid rgba(255,255,255,0.22)`), metallic EMV chip, contactless wave icon, and masked account digits.
2. **Floating Glass Bottom Navigation (`nav`)**
   - Centered floating pill dock (`backdrop-filter: blur(16px)`, `background: var(--nav-bg)`), locked on an isolated GPU layer (`z-index: 45; isolation: isolate; transform: translate3d(0,0,0)`).
3. **Daily Thermal POS Receipt Modal (`#duitkuReceiptModal`)**
   - Authentic thermal paper surface (`#fdfcf8`) with serrated zig-zag top/bottom edges, `JetBrains Mono` alignment, merchant/date metadata, itemized ledger, summary totals, decorative CSS barcode, copy-as-text button, and clean `@media print` stylesheet.
4. **Theme-Synced Portal Celebration Screen (`#duitkuSuccessModal`)**
   - Triggered after key financial actions (transaction, transfer, savings movement, account, budget, installment, recurring).
   - Concentric perspective portal rings, rising light beam, floating frosted-glass Duitku medallion, burst sparkles, staggered typography, and tactile primary CTA (`Lanjutkan`).
   - Dynamically adapts to the active Duitku theme and action semantics via `.cel-tone-main`, `.cel-tone-in` (emerald), and `.cel-tone-out` (rose). Renders full-screen on mobile and as a centered frosted glass card on tablet/desktop (`>= 820px`).

## Multi-Device Responsive Breakpoints
- **Compact Phones (`<= 390px` & `<= 330px`):** Tighter horizontal padding (`12px`), scaled typography and card padding, compact quick-action dock.
- **Mobile Default (`391px – 819px`):** Single-column `620px` centered layout with bottom-sheet modals (`.sheet`) and floating bottom nav.
- **Tablet & Laptop (`>= 820px`):** `880px` container, 2-column bento grids (`.home-grid`, `.accs-grid`, `.cards-grid`), centered modal dialogs for `.sheet` and `#duitkuSuccessModal`, wider floating nav (`480px`).
- **Wide Desktop (`>= 1120px`):** `1080px` container, `420px` left sticky-ready card column + fluid analytics/ledger right column.
- **Short Landscape (`max-height: 540px`):** Scrollable modals with compressed vertical spacing so CTAs remain reachable without clipping.
