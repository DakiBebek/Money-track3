# PRODUCT.md — Duitku (Smart Personal Finance)

## Purpose
**Duitku** is a fast, privacy-first personal finance web application tailored for Indonesian users who manage multiple bank accounts, e-wallets, cash wallets, savings goals, and monthly installments in one place.

## Target Audience & Tone
- **Primary users:** Individuals tracking daily expenses, income, transfers, budgets, and installment schedules on mobile and desktop browsers.
- **Language:** Natural Indonesian (`Bahasa Indonesia`) for all UI copy, labels, receipts, and feedback messages.
- **Experience:** Calm, high-trust financial clarity ("Operate" mode) with tactile micro-interactions (physical credit card deck swipe, thermal POS daily receipts, and theme-matched success celebrations).

## Core Features
1. **Multi-Account Dashboard (`Beranda`)**
   - Net worth overview with interactive ISO/IEC 7810 ID-1 (`1.586:1`) frosted-glass credit card deck per account (`swipe` / `toss` physics + dot pagination + keyboard arrows).
   - 4-button quick action dock (`Catat`, `Transfer`, `Tabung`, `Struk OCR`).
   - Monthly cashflow summary (income, expense, net) computed in single-pass $O(N)$ (`aggregateMonthStats`).
   - 6-month cashflow bar chart with Indonesian short month labels and category breakdown with percentage pills.
2. **Transactions & Dual Receipt OCR (`Riwayat`)**
   - Full CRUD for income, expense, and account-to-account transfers.
   - Collapsible filters (date presets, type, account, category, search).
   - **Receipt OCR Scanner:** Upload a receipt photo to auto-extract amount, merchant, date, and category using local Tesseract.js OCR with optional Gemini Vision API enhancement.
   - **Daily Thermal POS Receipt (`Struk`):** Every date group header includes a `Struk` button that opens an authentic serrated-edge thermal paper receipt summarizing that day's transactions, with one-tap WhatsApp/text copy and print support (`@media print`).
3. **Accounts (`Rekening`)**
   - Manage bank accounts, e-wallets, and cash balances with live balance calculation from opening balance + transaction ledger.
4. **Savings Goals (`Tabungan`)**
   - Track dedicated savings targets with progress bars, deposit/withdrawal movements linked to accounts, and flexible (no-target) buckets.
5. **Budgets & Recurring Transactions (`Anggaran` & `Rutin`)**
   - Monthly category spending limits with visual warning states.
   - Recurring income/expense templates by day-of-month.
6. **Installments (`Cicilan`)**
   - Track installment plans (total months, paid months, monthly amount) and record monthly payments in one tap.
7. **Data Portability & Reporting (`Pengaturan`)**
   - Printable HTML/PDF financial report (`openReportInNewTab`).
   - Excel (`.xlsx`) export via SheetJS.
   - CSV import/export with downloadable sample template.
   - Full JSON backup & restore.
8. **Personalization, Auth & Offline Resilience**
   - 6 built-in themes (`Modern`, `Klasik`, `Gelap`, `Senja`, `Samudra`, `OLED`).
   - Multi-currency display selector (`IDR`, `USD`, `SGD`, `MYR`, `EUR`, `JPY`).
   - Supabase email/password authentication with password recovery flow.
   - Instant-boot local SWR cache so the app loads without a splash screen and stays responsive offline.
