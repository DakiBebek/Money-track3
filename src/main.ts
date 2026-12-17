// ==============================================================================
// DUITKU - SMART PERSONAL FINANCE (TYPESCRIPT EDITION)
// Full TypeScript Migration with Vite, Supabase, and Offline Cache
// ==============================================================================

import './styles/main.css';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState, TxFilter, EditingState, UserSession } from './types/state';
import type { 
  AccountRow, 
  TransactionRow, 
  InstallmentRow, 
  SavingsRow, 
  SavingMoveRow, 
  BudgetRow, 
  RecurringRow 
} from './types/database';

declare const ExcelJS: any;
declare const Tesseract: any;

// ====== DATA SUPABASE ======
const SUPABASE_URL = 'https://pdwehqekftzjcbtgupdn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBkd2VocWVrZnR6amNidGd1cGRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAxNzA2MzQsImV4cCI6MjEwNTc0NjYzNH0.nQKP0xtpKa3WKMomfzLnJCNi-QnhWW1UeMamFFYfjQs';

// ====== IKON SVG REFINED ======
const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
  trx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>',
  inst: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>',
  sav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"></path></svg>',
  accs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="16" width="20" height="4" rx="1"></rect><path d="M12 4 4 10h16Z"></path><path d="M6 10v6"></path><path d="M10 10v6"></path><path d="M14 10v6"></path><path d="M18 10v6"></path></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path><line x1="2" x2="22" y1="2" y2="22"></line></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
  transfer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"></path><path d="M3 6h18"></path><path d="m7 22-4-4 4-4"></path><path d="M21 18H3"></path></svg>',
  arrowDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>',
  chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>',
  chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>',
  budget: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m16 8-8 8"></path><path d="M8 8v.01"></path><path d="M16 16v.01"></path></svg>',
  recurring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M16 2v4"></path><path d="M8 2v4"></path><path d="M3 10h18"></path><path d="m9 16 2 2 4-4"></path></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path><circle cx="12" cy="13" r="3"></circle></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"></path><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect width="12" height="8" x="6" y="14"></rect></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
  // Category SVGs
  catFood: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2"></path><path d="M15 2v14a2 2 0 0 1-2 2H9"></path><path d="M6 2v20"></path><path d="M3 2v5a3 3 0 0 0 6 0V2"></path></svg>',
  catDrink: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"></path><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path><line x1="6" y1="2" x2="6" y2="4"></line><line x1="10" y1="2" x2="10" y2="4"></line><line x1="14" y1="2" x2="14" y2="4"></line></svg>',
  catTransport: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"></path><circle cx="7" cy="17" r="2"></circle><path d="M9 17h6"></path><circle cx="17" cy="17" r="2"></circle></svg>',
  catFuel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h12"></path><path d="M4 9h10"></path><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"></path></svg>',
  catShopping: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
  catSalary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>',
  catBill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"></path><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path><path d="M12 6v12"></path></svg>',
  catZap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
  catPhone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>',
  catHealth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>',
  catInst: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>',
  catFun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="15" x="2" y="7" rx="2"></rect><polyline points="17 2 12 7 7 2"></polyline></svg>',
  catEdu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg>',
  catGift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"></polyline><rect width="20" height="5" x="2" y="7"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path></svg>',
  catTag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"></path><path d="M7 7h.01"></path></svg>'
};

// ====== STALE-WHILE-REVALIDATE OFFLINE CACHE ======
const CACHE_KEY = 'duitku_cache_v2';

function loadFromLocalCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return false;
    const cached = JSON.parse(raw);
    if (cached && Array.isArray(cached.acc) && cached.acc.length) {
      S.acc = cached.acc || [];
      S.tx = cached.tx || [];
      S.inst = cached.inst || [];
      S.sav = cached.sav || [];
      S.mv = cached.mv || [];
      S.bud = cached.bud || [];
      S.rec = cached.rec || [];
      computeBalances();
      return true;
    }
  } catch(e) {
    console.warn('Cache load error:', e);
  }
  return false;
}

function saveToLocalCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      acc: S.acc,
      tx: S.tx,
      inst: S.inst,
      sav: S.sav,
      mv: S.mv,
      bud: S.bud,
      rec: S.rec,
      savedAt: Date.now()
    }));
  } catch(e) {
    console.warn('Cache save error:', e);
  }
}

function clearLocalCache() {
  try { localStorage.removeItem(CACHE_KEY); } catch(e) {}
  S.acc = []; S.tx = []; S.inst = []; S.sav = []; S.mv = []; S.bud = []; S.rec = [];
  BAL_CACHE = {};
}

let sb: any;
function initSupabase() {
  try {
    if (typeof createClient === 'function') {
      sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } else if (typeof (window as any).supabase !== 'undefined') {
      sb = (window as any).supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    if (sb) {
      (window as any).sb = sb;
      sb.auth.onAuthStateChange((event: string, session: any) => {
        if (event === 'PASSWORD_RECOVERY') {
          CURRENT_USER = session?.user;
          (window as any).CURRENT_USER = CURRENT_USER;
          showRecovery = true;
          authView();
        } else if (event === 'SIGNED_OUT') {
          CURRENT_USER = null;
          (window as any).CURRENT_USER = null;
          authView();
        } else if (session?.user) {
          CURRENT_USER = session.user;
          (window as any).CURRENT_USER = CURRENT_USER;
        }
      });
      boot();
      return;
    }
  } catch(err) {
    console.error('Supabase init error:', err);
    authView();
    return;
  }
  setTimeout(initSupabase, 80);
}


// ====== INSTANT LAUNCH (NO SPLASH SCREEN) ======
function dismissSplash() {
  const sp = document.getElementById('splash-screen');
  if (sp) sp.remove();
}

function safeDismissSplash() {
  dismissSplash();
}

function replaySplashScreen() {
  location.reload();
}

// ====== TOAST ======
function toast(msg: string, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.setAttribute('aria-live', 'polite');
  t.style.backgroundColor = type === 'error' ? 'var(--out)' : type === 'success' ? 'var(--in)' : 'var(--ink)';
  t.innerText = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translate(-50%, -15px)';
    t.style.transition = 'all 0.2s';
    setTimeout(() => t.remove(), 200);
  }, 2800);
}
window.alert = function(msg: any) {
  toast(String(msg), String(msg).toLowerCase().includes('gagal') || String(msg).toLowerCase().includes('belum') || String(msg).toLowerCase().includes('isi') ? 'error' : 'info');
};

// ====== DYNAMIC SCRIPT ======
async function loadScript(url: string, globalVar: string) {
  if ((window as any)[globalVar]) return;
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = url; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

const $ = (id: string) => document.getElementById(id);
const v = (id: string) => $(id) ? ((document.getElementById(id) as HTMLInputElement).value || '') : '';
if (typeof window !== 'undefined') {
  (window as any).$ = $;
  (window as any).v = v;
}
const CURS = ['IDR', 'USD', 'EUR', 'SGD', 'MYR', 'JPY', 'AUD', 'GBP', 'SAR', 'TWD'];
let CUR = 'IDR', RATES: Record<string, number> = { IDR: 1 }, RATE_T: number | null = null;

// ====== GOOGLE GEMINI AI OCR INTEGRATION ======
let GEMINI_API_KEY = '';
try { GEMINI_API_KEY = localStorage.getItem('gemini_api_key') || ''; } catch(e) {}
function saveGeminiKey(key: string) {
  GEMINI_API_KEY = (key || '').trim();
  try { localStorage.setItem('gemini_api_key', GEMINI_API_KEY); } catch(e) {}
  toast(GEMINI_API_KEY ? 'API Key AI Gemini berhasil disimpan!' : 'API Key Gemini dihapus.', 'success');
  render();
}
function promptGeminiKey() {
  const current = GEMINI_API_KEY || '';
  const key = prompt('Masukkan Google Gemini API Key Anda (Dapatkan GRATIS di https://aistudio.google.com):', current);
  if (key !== null) {
    saveGeminiKey(key);
  }
}
try { CUR = localStorage.getItem('cur') || 'IDR'; const c = JSON.parse(localStorage.getItem('rates') || 'null'); if (c) { RATES = c.rates; RATE_T = c.t; } } catch (e) {}

// ====== PRIVACY MODE (HIDE SENSITIVE BALANCES) ======
let HIDE_NUMS = false;
try { HIDE_NUMS = localStorage.getItem('hide_nums') === '1'; } catch(e) {}
function togglePrivacy() {
  HIDE_NUMS = !HIDE_NUMS;
  try { localStorage.setItem('hide_nums', HIDE_NUMS ? '1' : '0'); } catch(e) {}
  render();
}

const rp = (n: number | string | null | undefined) => {
  if (HIDE_NUMS) return '••••••';
  const val = Number(n) || 0;
  const cur = RATES[CUR] ? CUR : 'IDR', d = ['IDR', 'JPY'].includes(cur) ? 0 : 2;
  const rate = RATES[cur] || 1;
  return new Intl.NumberFormat(cur === 'IDR' ? 'id-ID' : 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(val * rate);
};

async function fetchRates() {
  if (RATE_T && Date.now() - RATE_T < 12 * 3600 * 1000) return; // cache 12 jam
  try {
    const j = await (await fetch('https://open.er-api.com/v6/latest/IDR')).json();
    if (j.result !== 'success') throw 0;
    RATES = j.rates; RATE_T = Date.now();
    try { localStorage.setItem('rates', JSON.stringify({ rates: RATES, t: RATE_T })); } catch (e) {}
  } catch (e) {}
  if (document.querySelector('nav')) render();
}

function parseAmt(raw: unknown): number {
  let s = String(raw || '').trim();
  if (CUR === 'IDR' || CUR === 'JPY') s = s.replace(/\./g, ''); else s = s.replace(/,/g, '');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function inIDR(id: string): number | null {
  const x = parseAmt(v(id));
  if (!x) return 0;
  if (CUR === 'IDR') return x;
  const r = RATES[CUR];
  if (!r) { alert('Kurs ' + CUR + ' belum tersedia. Pilih IDR dulu.'); return null; }
  return Math.round(x / r);
}

function setCur(c: string) { CUR = c; try { localStorage.setItem('cur', c); } catch (e) {} render(); }
function toCurVal(idr: number | string | null | undefined): number {
  const val = Number(idr) || 0;
  if (CUR === 'IDR' || !RATES[CUR]) return Math.round(val);
  const x = val * RATES[CUR];
  return ['IDR', 'JPY'].includes(CUR) ? Math.round(x) : +x.toFixed(2);
}

function curBar() {
  const r = RATES[CUR], t = RATE_T ? new Date(RATE_T).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '';
  const info = CUR === 'IDR' ? 'Mata uang: Rupiah (IDR)' : r ? `1 ${CUR} = Rp${(1 / r).toLocaleString('id-ID', { maximumFractionDigits: 2 })} · kurs ${t}` : 'Kurs belum tersedia';
  return `<div class="cur-bar">
    <div style="display:flex;align-items:center;gap:8px">
      <span class="mute">${info}</span>
    </div>
    <div style="display:flex;align-items:center;gap:6px">
      <button class="ghost" style="padding:4px 8px;font-size:12px;display:inline-flex;align-items:center;gap:4px" onclick="togglePrivacy()" title="Sembunyikan/Tampilkan Saldo">${HIDE_NUMS ? ICONS.eye : ICONS.eyeOff} <span>${HIDE_NUMS ? 'Tampilkan' : 'Privasi'}</span></button>
      <select id="cur" onchange="setCur(this.value)">${CURS.map(c => `<option ${c === CUR ? 'selected' : ''}>${c}</option>`).join('')}</select>
    </div>
  </div>`;
}

const today = () => new Date().toLocaleDateString('en-CA');
const ym = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
const sum = (a: any[], t: string) => a.filter(x => x.type === t).reduce((s: number, x: any) => s + +x.amount, 0);
function shiftMonth(m: string, n: number) { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1); return ym(d); }

let S: AppState = { acc: [], tx: [], inst: [], sav: [], mv: [], bud: [], rec: [], tab: 'home', month: ym(new Date()) };

// ====== O(1) BALANCES CACHE ======
let BAL_CACHE: Record<string, number> = {};
function computeBalances() {
  BAL_CACHE = {};
  S.acc.forEach(a => { BAL_CACHE[a.id] = +a.balance; });
  S.tx.forEach(t => {
    if (BAL_CACHE[t.account_id] !== undefined) {
      if (t.type === 'income') BAL_CACHE[t.account_id] += +t.amount;
      else if (t.type === 'expense') BAL_CACHE[t.account_id] -= +t.amount;
    }
  });
  S.mv.forEach(m => {
    if (m.account_id && BAL_CACHE[m.account_id] !== undefined) {
      if (m.type === 'deposit') BAL_CACHE[m.account_id] -= +m.amount;
      else if (m.type === 'withdraw') BAL_CACHE[m.account_id] += +m.amount;
    }
  });
}

const THEMES: Record<string, { label: string; swatch: string; isDark?: boolean; vars: Record<string, string> }> = {
  modern: { label: 'Modern (Indigo)', swatch: '#2563eb', vars: { '--bg': '#f8fafc', '--card': '#ffffff', '--card-subtle': '#f1f5f9', '--card-hover': '#e2e8f0', '--ink': '#0f172a', '--ink-secondary': '#334155', '--mute': '#475569', '--line': '#e2e8f0', '--line-strong': '#cbd5e1', '--main': '#2563eb', '--main2': '#1d4ed8', '--main-light': '#eff6ff', '--in': '#059669', '--in-bg': '#ecfdf5', '--out': '#e11d48', '--out-bg': '#fff1f2', '--hero1': '#1e3a8a', '--hero2': '#0f172a', '--hero-ink': '#fff', '--hero-mute': '#cbd5e1', '--hero-chip': 'rgba(255,255,255,.12)', '--nav-bg': 'rgba(255,255,255,0.92)' } },
  klasik: { label: 'Klasik (Emerald)', swatch: '#059669', vars: { '--bg': '#f4f6f4', '--card': '#ffffff', '--card-subtle': '#e9eee9', '--card-hover': '#dce5dd', '--ink': '#14241a', '--ink-secondary': '#2d4737', '--mute': '#3f5949', '--line': '#d8e2da', '--line-strong': '#b8cabd', '--main': '#059669', '--main2': '#047857', '--main-light': '#ecfdf5', '--in': '#059669', '--in-bg': '#ecfdf5', '--out': '#dc2626', '--out-bg': '#fef2f2', '--hero1': '#065f46', '--hero2': '#022c22', '--hero-ink': '#fff', '--hero-mute': '#a7f3d0', '--hero-chip': 'rgba(255,255,255,.12)', '--nav-bg': 'rgba(255,255,255,0.92)' } },
  gelap: { label: 'Gelap (Obsidian)', swatch: '#6366f1', isDark: true, vars: { '--bg': '#090d16', '--card': '#131b2e', '--card-subtle': '#1a243d', '--card-hover': '#22304e', '--ink': '#f8fafc', '--ink-secondary': '#cbd5e1', '--mute': '#94a3b8', '--line': '#1e293b', '--line-strong': '#334155', '--main': '#6366f1', '--main2': '#4f46e5', '--main-light': 'rgba(99,102,241,.2)', '--in': '#10b981', '--in-bg': 'rgba(16,185,129,0.16)', '--out': '#f43f5e', '--out-bg': 'rgba(244,63,94,0.16)', '--hero1': '#312e81', '--hero2': '#090d16', '--hero-ink': '#fff', '--hero-mute': '#cbd5e1', '--hero-chip': 'rgba(255,255,255,.08)', '--nav-bg': 'rgba(19,27,46,0.92)' } },
  sunset: { label: 'Senja (Rose Sunset)', swatch: '#e11d48', vars: { '--bg': '#fff5f5', '--card': '#ffffff', '--card-subtle': '#ffe4e6', '--card-hover': '#fecdd3', '--ink': '#1c1917', '--ink-secondary': '#44403c', '--mute': '#57534e', '--line': '#fecdd3', '--line-strong': '#fda4af', '--main': '#e11d48', '--main2': '#be123c', '--main-light': '#ffe4e6', '--in': '#059669', '--in-bg': '#ecfdf5', '--out': '#e11d48', '--out-bg': '#fff1f2', '--hero1': '#881337', '--hero2': '#4c0519', '--hero-ink': '#fff', '--hero-mute': '#fecdd3', '--hero-chip': 'rgba(255,255,255,.15)', '--nav-bg': 'rgba(255,255,255,0.92)' } },
  ocean: { label: 'Samudra (Deep Ocean)', swatch: '#0284c7', vars: { '--bg': '#f0f9ff', '--card': '#ffffff', '--card-subtle': '#e0f2fe', '--card-hover': '#bae6fd', '--ink': '#082f49', '--ink-secondary': '#0c4a6e', '--mute': '#475569', '--line': '#bae6fd', '--line-strong': '#7dd3fc', '--main': '#0284c7', '--main2': '#0369a1', '--main-light': '#e0f2fe', '--in': '#059669', '--in-bg': '#ecfdf5', '--out': '#e11d48', '--out-bg': '#fff1f2', '--hero1': '#075985', '--hero2': '#0c4a6e', '--hero-ink': '#fff', '--hero-mute': '#bae6fd', '--hero-chip': 'rgba(255,255,255,.15)', '--nav-bg': 'rgba(255,255,255,0.92)' } },
  oled: { label: 'OLED (True Black)', swatch: '#000000', isDark: true, vars: { '--bg': '#000000', '--card': '#09090b', '--card-subtle': '#18181b', '--card-hover': '#27272a', '--ink': '#fafafa', '--ink-secondary': '#d4d4d8', '--mute': '#a1a1aa', '--line': '#27272a', '--line-strong': '#3f3f46', '--main': '#3b82f6', '--main2': '#60a5fa', '--main-light': 'rgba(59,130,246,.2)', '--in': '#10b981', '--in-bg': 'rgba(16,185,129,0.16)', '--out': '#f43f5e', '--out-bg': 'rgba(244,63,94,0.16)', '--hero1': '#18181b', '--hero2': '#000000', '--hero-ink': '#fff', '--hero-mute': '#a1a1aa', '--hero-chip': 'rgba(255,255,255,.10)', '--nav-bg': 'rgba(9,9,11,0.92)' } },
};

let CURRENT_THEME = 'modern';
function applyTheme(name: string) {
  const t = THEMES[name]; if (!t) return;
  CURRENT_THEME = name;
  document.documentElement.setAttribute('data-theme', t.isDark ? 'dark' : 'light');
  Object.entries(t.vars).forEach(([k, val]) => document.documentElement.style.setProperty(k, String(val)));
  try { localStorage.setItem('theme', name); } catch (e) {}
}
try { applyTheme(localStorage.getItem('theme') || 'modern'); } catch (e) { applyTheme('modern'); }

let showThemeSheet = false, CURRENT_USER: any = null;
let showAddSheet = false, addMode: string | null = null, editing: { table: string; id: string } | null = null;

// ====== INLINE MATH CALCULATOR ======
function evalMathExpr(expr: unknown): number | null {
  if (!expr) return null;
  const s = String(expr).trim();
  if (!/[\+\-\*\/]/.test(s)) return null;
  const sanitized = s.replace(/\./g, '').replace(/,/g, '.');
  if (!/^[\d\s\.\+\-\*\/]+$/.test(sanitized)) return null;
  try {
    const val = Function(`'use strict'; return (${sanitized})`)();
    if (typeof val === 'number' && !isNaN(val) && isFinite(val) && val >= 0) {
      return Math.round(val);
    }
  } catch(e) {}
  return null;
}

function formatInputCurrency(inputEl: HTMLInputElement | null): void {
  if (!inputEl) return;
  
  let badge = inputEl.nextElementSibling as HTMLElement | null;
  if (!badge || !badge.classList.contains('math-calc-badge')) {
    badge = document.createElement('div');
    badge.className = 'math-calc-badge';
    badge.style.cssText = 'font-size:11.5px;color:var(--main);font-weight:600;margin-top:-6px;margin-bottom:8px;display:none;background:var(--card-subtle);padding:4px 8px;border-radius:6px';
    inputEl.parentNode?.insertBefore(badge, inputEl.nextSibling);
  }

  inputEl.addEventListener('input', function() {
    const raw = this.value;
    const calcResult = evalMathExpr(raw);
    if (calcResult !== null && badge) {
      badge.style.display = 'block';
      badge.innerHTML = `Hasil hitung: <b>${rp(calcResult)}</b> (Tekan Enter untuk menerapkan)`;
      return;
    } else if (badge) {
      badge.style.display = 'none';
    }

    let cursorPosition = this.selectionStart || 0;
    let val = this.value.replace(/[^0-9]/g, '');
    if (val === '') { this.value = ''; return; }
    let formatted = parseInt(val, 10).toLocaleString('id-ID');
    let diff = formatted.length - this.value.length;
    this.value = formatted;
    this.setSelectionRange(cursorPosition + diff, cursorPosition + diff);
  });

  inputEl.addEventListener('blur', function() {
    const calcResult = evalMathExpr(this.value);
    if (calcResult !== null) {
      this.value = calcResult.toLocaleString('id-ID');
      if (badge) badge.style.display = 'none';
      this.dispatchEvent(new Event('input'));
    }
  });

  inputEl.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      const calcResult = evalMathExpr(this.value);
      if (calcResult !== null) {
        e.preventDefault();
        this.value = calcResult.toLocaleString('id-ID');
        if (badge) badge.style.display = 'none';
        this.dispatchEvent(new Event('input'));
      }
    }
  });
}

function toggleAddSheet(v: boolean) { 
  showAddSheet = v; 
  if (!v) { addMode = null; editing = null; } 
  render(); 
  if (v) {
    setTimeout(() => {
      ['qa_bal', 'qt_amt', 'qf_amt', 'qi_amt', 'qi_tot', 'qs_tgt', 'qb_limit', 'qr_amt', 'm_amt_'].forEach(id => {
        const el = document.querySelector(`input[id^="${id}"]`) as HTMLInputElement | null;
        if (el) formatInputCurrency(el);
      });
    }, 50);
  }
}

function goAdd(mode: string | null) { 
  editing = null; 
  addMode = mode; 
  if (mode !== null) {
    showAddSheet = true;
  }
  render(); 
  setTimeout(() => {
    ['qa_bal', 'qt_amt', 'qf_amt', 'qi_amt', 'qi_tot', 'qs_tgt', 'qb_limit', 'qr_amt', 'm_amt_'].forEach(id => {
      const el = document.querySelector(`input[id^="${id}"]`) as HTMLInputElement | null;
      if (el) formatInputCurrency(el);
    });
  }, 50); 
}

function openTransfer() {
  editing = null;
  if (!S.acc || S.acc.length === 0) {
    toast('Anda belum memiliki rekening. Tambah rekening dulu ya.', 'warn');
    goAdd('accs');
    return;
  }
  if (S.acc.length < 2) {
    toast('Transfer butuh minimal 2 rekening. Yuk tambah 1 rekening lagi!', 'warn');
    goAdd('accs');
    return;
  }
  goAdd('transfer');
}

// ====== DUPLIKASI TRANSAKSI ======
function duplicateTx(id: string) {
  const t = S.tx.find(x => x.id === id);
  if (!t) return;
  editing = null;
  addMode = 'trx';
  showAddSheet = true;
  render();
  setTimeout(() => {
    const amtEl = $('qt_amt') as HTMLInputElement | null;
    if (amtEl) {
      amtEl.value = String(toCurVal(t.amount));
      formatInputCurrency(amtEl);
    }
    const typeEl = $('qt_type') as HTMLInputElement | null;
    if (typeEl) typeEl.value = t.type || 'expense';
    const accEl = $('qt_acc') as HTMLSelectElement | null;
    if (accEl) accEl.value = t.account_id;
    const catEl = $('qt_cat') as HTMLInputElement | null;
    if (catEl) catEl.value = t.category || '';
    const noteEl = $('qt_note') as HTMLInputElement | null;
    if (noteEl) noteEl.value = t.note || '';
    const dateEl = $('qt_date') as HTMLInputElement | null;
    if (dateEl) dateEl.value = today();
    toast('Data transaksi disalin. Silakan periksa & simpan.', 'info');
  }, 60);
}

function editRow(table: string, id: string) {
  editing = { table, id };
  addMode = ({ transactions: 'trx', installments: 'inst', savings: 'sav', accounts: 'accs', budgets: 'budget', recurring: 'recurring' } as Record<string, string>)[table] || null;
  showAddSheet = true; render();
  setTimeout(() => {
    ['qa_bal', 'qt_amt', 'qf_amt', 'qi_amt', 'qi_tot', 'qs_tgt', 'qb_limit', 'qr_amt', 'm_amt_'].forEach(id => {
      const el = document.querySelector(`input[id^="${id}"]`) as HTMLInputElement | null;
      if (el) formatInputCurrency(el);
    });
  }, 50);
}

// ====== QUICK CATEGORY SELECTOR ======
const QUICK_CATS = ['Makan', 'Transport', 'Belanja', 'Gaji', 'Tagihan', 'Hiburan', 'Kesehatan', 'Pendidikan'];
function selectTxType(type: string, btn?: HTMLElement) {
  const hidden = document.getElementById('qt_type') as HTMLInputElement | null;
  if (hidden) hidden.value = type;
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
}

function pickCat(c: string, targetId: string, chipEl?: HTMLElement) {
  const el = $(targetId) as HTMLInputElement | null;
  if (el) { el.value = c; el.focus(); }
  if (chipEl && chipEl.parentElement) {
    chipEl.parentElement.querySelectorAll('.cat-chip').forEach(ch => ch.classList.remove('active'));
    chipEl.classList.add('active');
  }
}

function addSheetHtml() {
  if (!showAddSheet) return '';
  if (!addMode) {
    const opts = [
      ['trx', ICONS.trx, 'Transaksi', 'Catat pemasukan atau pengeluaran'],
      ['transfer', ICONS.transfer, 'Transfer Saldo', 'Pindah dana antar rekening'],
      ['inst', ICONS.inst, 'Cicilan Pinjaman', 'Catat kredit / cicilan bulanan'],
      ['sav', ICONS.sav, 'Tabungan Impian', 'Buat pos target atau alokasi tabungan'],
      ['accs', ICONS.accs, 'Rekening & Dompet', 'Tambah dompet tunai atau rekening bank'],
      ['budget', ICONS.budget, 'Anggaran (Budget)', 'Batas belanja per kategori bulanan'],
      ['recurring', ICONS.recurring, 'Transaksi Rutin', 'Otomatis tiap tanggal tertentu']
    ];
    return `<div class="sheet-bg" onclick="if(event.target===this)toggleAddSheet(false)">
      <div class="sheet">
        <div class="sheet-handle"></div>
        <h3>Catat Keuangan Baru</h3>
        ${opts.map(([k, ic, l, d]) => `<button type="button" class="theme-opt" onclick="${k === 'transfer' ? 'openTransfer()' : `goAdd('${k}')`}">
          <div class="icon">${ic}</div>
          <div style="flex:1"><b>${l}</b><div class="mute">${d}</div></div>
        </button>`).join('')}
        <button style="width:100%;margin-top:14px;background:var(--card-subtle);color:var(--ink)" onclick="toggleAddSheet(false)">Batal</button>
      </div>
    </div>`;
  }

  const titles = { trx: editing ? 'Edit Transaksi' : 'Catat Transaksi', transfer: 'Transfer Antar Rekening', inst: editing ? 'Edit Cicilan' : 'Tambah Cicilan', sav: editing ? 'Edit Tabungan' : 'Target Tabungan Baru', accs: editing ? 'Edit Rekening' : 'Tambah Rekening', budget: editing ? 'Edit Budget' : 'Atur Batas Budget', recurring: editing ? 'Edit Transaksi Rutin' : 'Transaksi Rutin Baru' };
  const needsAcc = (addMode === 'trx' || addMode === 'inst' || addMode === 'recurring') && !S.acc.length;
  const needs2Acc = addMode === 'transfer' && S.acc.length < 2;
  let body;
  const accSel = (id: string, selId?: string | null) => `<select id="${id}">${S.acc.map(a => `<option value="${a.id}" ${selId === a.id ? 'selected' : ''}>${esc(a.name)} (Saldo: ${rp(accBal(a))})</option>`).join('')}</select>`;
  
  if (needsAcc) {
    body = `<div class="mute" style="margin-bottom:12px">Anda belum memiliki rekening. Buat rekening pertama terlebih dahulu:</div>
      <input id="qa_name" placeholder="Nama rekening (BCA, Tunai, GoPay...)">
      <input id="qa_bal" type="text" inputmode="numeric" placeholder="Saldo awal (${CUR})">
      <button style="width:100%;margin-top:8px" onclick="addAcc('qa_')">Simpan Rekening</button>`;
  } else if (addMode === 'trx') {
    const ed = editing && editing.table === 'transactions' ? S.tx.find(x => x.id === editing.id) : null;
    body = `${ed ? '' : `
      <label for="scanFile" class="scan-banner" style="display:flex;cursor:pointer;position:relative">
        <div style="display:flex;align-items:center;gap:10px;pointer-events:none">
          <div style="width:36px;height:36px;border-radius:10px;background:var(--card);display:flex;align-items:center;justify-content:center;color:var(--main);box-shadow:var(--shadow-sm);border:1px solid var(--line)">
            <span style="width:18px;height:18px;display:flex">${ICONS.camera}</span>
          </div>
          <div>
            <b style="font-size:13px;color:var(--ink);display:block">Pindai Struk Belanja</b>
            <span class="mute" style="font-size:11px">Foto nota belanja untuk isi data otomatis</span>
          </div>
        </div>
        <button type="button" class="outline" style="font-size:11px;padding:6px 10px;white-space:nowrap;background:var(--card);position:relative;z-index:2" onclick="event.preventDefault();event.stopPropagation();promptGeminiKey()" title="Atur Google Gemini API Key">
          ${GEMINI_API_KEY ? 'Mode Cerdas Aktif' : 'Atur AI'}
        </button>
      </label>
      <input id="scanFile" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;opacity:0" onchange="if(this.files && this.files[0]) { scanReceipt(this.files[0], 'qt_'); this.value = ''; }">
      <div id="scanStatus"></div>`}
      <div class="type-toggle-group">
        <input type="hidden" id="qt_type" value="${ed ? ed.type : 'expense'}">
        <button type="button" class="type-btn exp-btn ${!ed || ed.type === 'expense' ? 'active' : ''}" onclick="selectTxType('expense', this)">
          <span class="type-dot"></span> Pengeluaran
        </button>
        <button type="button" class="type-btn inc-btn ${ed && ed.type === 'income' ? 'active' : ''}" onclick="selectTxType('income', this)">
          <span class="type-dot"></span> Pemasukan
        </button>
      </div>
      ${accSel('qt_acc', ed ? ed.account_id : null)}
      <label class="field-label" for="qt_amt">Jumlah (${CUR})</label>
      <input id="qt_amt" type="text" inputmode="numeric" placeholder="Cth: 50.000 atau 25000+15000" value="${ed ? toCurVal(ed.amount) : ''}">
      <label class="field-label" for="qt_cat">Kategori</label>
      <input id="qt_cat" placeholder="Makan, gaji, transport, tagihan..." value="${ed ? esc(ed.category || '') : ''}">
      <div class="chips-scroll">
        ${QUICK_CATS.map(c => `<span class="cat-chip ${ed && ed.category === c ? 'active' : ''}" onclick="pickCat('${c}','qt_cat',this)">${catIcon(c)} ${c}</span>`).join('')}
      </div>
      <label class="field-label" for="qt_note">Catatan (opsional)</label>
      <input id="qt_note" placeholder="Toko, keterangan, dll." value="${ed ? esc(ed.note || '') : ''}">
      <label class="field-label" for="qt_date">Tanggal Transaksi</label>
      <input id="qt_date" type="date" value="${ed ? ed.date : today()}">
      <button style="width:100%;margin-top:10px" onclick="addTx('qt_')">${ed ? 'Simpan Perubahan' : 'Simpan Transaksi'}</button>
      ${ed ? `
        <button type="button" class="outline" style="width:100%;margin-top:6px;display:flex;align-items:center;justify-content:center;gap:6px" onclick="duplicateTx('${ed.id}')"><span style="width:14px;height:14px;display:flex">${ICONS.copy}</span> Duplikat Jadi Transaksi Baru</button>
        <button class="ghost danger" style="width:100%;margin-top:6px" onclick="del('transactions','${ed.id}');toggleAddSheet(false)">Hapus Transaksi Ini</button>
      ` : ''}`;
  } else if (addMode === 'transfer') {
    if (needs2Acc) {
      body = `<div class="mute" style="margin-bottom:10px">Minimal diperlukan 2 rekening untuk melakukan transfer.</div><button style="width:100%" onclick="goAdd('accs')">Tambah Rekening Baru</button>`;
    } else {
      body = `<div class="mute" style="margin-bottom:4px">Dari rekening asal</div>${accSel('qf_from')}
      <div class="mute" style="margin:8px 0 4px">Ke rekening tujuan</div>${accSel('qf_to', S.acc[1] ? S.acc[1].id : null)}
      <input id="qf_amt" type="text" inputmode="numeric" placeholder="Nominal transfer (${CUR})">
      <input id="qf_note" placeholder="Catatan transfer (opsional)">
      <input id="qf_date" type="date" value="${today()}">
      <button style="width:100%;margin-top:8px" onclick="addTransfer()">Konfirmasi Transfer</button>`;
    }
  } else if (addMode === 'inst') {
    const ed = editing && editing.table === 'installments' ? S.inst.find(x => x.id === editing.id) : null;
    body = `<input id="qi_name" placeholder="Nama cicilan (KPR, Motor, Laptop...)" value="${ed ? esc(ed.name) : ''}">
      <input id="qi_amt" type="text" inputmode="numeric" placeholder="Cicilan per bulan (${CUR})" value="${ed ? toCurVal(ed.monthly_amount) : ''}">
      <input id="qi_tot" type="text" inputmode="numeric" placeholder="Total durasi (bulan)" value="${ed ? ed.total_months : ''}">
      <input id="qi_paid" type="text" inputmode="numeric" placeholder="Sudah terbayar berapa bulan" value="${ed ? ed.paid_months : ''}">
      ${accSel('qi_acc', ed ? ed.account_id : null)}
      <button style="width:100%;margin-top:8px" onclick="addInst('qi_')">${ed ? 'Simpan Perubahan' : 'Simpan Cicilan'}</button>
      ${ed ? `<button class="ghost danger" style="width:100%;margin-top:6px" onclick="del('installments','${ed.id}');toggleAddSheet(false)">Hapus Cicilan</button>` : ''}`;
  } else if (addMode === 'sav') {
    const ed = editing && editing.table === 'savings' ? S.sav.find(x => x.id === editing.id) : null;
    body = `<input id="qs_name" placeholder="Nama target (Dana Darurat, Liburan...)" value="${ed ? esc(ed.name) : ''}">
      <input id="qs_tgt" type="text" inputmode="numeric" placeholder="Target nominal (${CUR}, opsional)" value="${ed && ed.target ? toCurVal(ed.target) : ''}">
      <button style="width:100%;margin-top:8px" onclick="addSav('qs_')">${ed ? 'Simpan Perubahan' : 'Buat Tabungan'}</button>
      ${ed ? `<button class="ghost danger" style="width:100%;margin-top:6px" onclick="del('savings','${ed.id}');toggleAddSheet(false)">Hapus Tabungan</button>` : '<div class="mute" style="margin-top:8px;text-align:center">Setor atau tarik dana bisa dilakukan langsung di tab Tabungan.</div>'}`;
  } else if (addMode === 'budget') {
    const ed = editing && editing.table === 'budgets' ? S.bud.find(x => x.id === editing.id) : null;
    body = `<input id="qb_cat" placeholder="Nama kategori pengeluaran (Makan, Transport...)" value="${ed ? esc(ed.category) : ''}">
      <div class="chips-scroll">
        ${QUICK_CATS.map(c => `<span class="cat-chip" onclick="pickCat('${c}','qb_cat')">${catIcon(c)} ${c}</span>`).join('')}
      </div>
      <input id="qb_limit" type="text" inputmode="numeric" placeholder="Batas limit per bulan (${CUR})" value="${ed ? toCurVal(ed.monthly_limit) : ''}">
      <button style="width:100%;margin-top:8px" onclick="addBudget('qb_')">${ed ? 'Simpan Perubahan' : 'Simpan Budget'}</button>
      ${ed ? `<button class="ghost danger" style="width:100%;margin-top:6px" onclick="del('budgets','${ed.id}');toggleAddSheet(false)">Hapus Budget</button>` : ''}`;
  } else if (addMode === 'recurring') {
    if (needsAcc) {
      body = `<div class="mute">Tambah rekening dulu ya.</div><button style="width:100%" onclick="goAdd('accs')">Tambah Rekening</button>`;
    } else {
      const ed = editing && editing.table === 'recurring' ? S.rec.find(x => x.id === editing.id) : null;
      body = `<input id="qr_name" placeholder="Nama (Gaji Bulanan, Tagihan Wifi...)" value="${ed ? esc(ed.name) : ''}">
        <select id="qr_type"><option value="expense" ${!ed || ed.type === 'expense' ? 'selected' : ''}>Pengeluaran</option><option value="income" ${ed && ed.type === 'income' ? 'selected' : ''}>Pemasukan</option></select>
        ${accSel('qr_acc', ed ? ed.account_id : null)}
        <input id="qr_amt" type="text" inputmode="numeric" placeholder="Jumlah (${CUR})" value="${ed ? toCurVal(ed.amount) : ''}">
        <input id="qr_cat" placeholder="Kategori (opsional)" value="${ed ? esc(ed.category || '') : ''}">
        <input id="qr_day" type="text" inputmode="numeric" placeholder="Jatuh tempo setiap tanggal (1-28)" value="${ed ? ed.day_of_month : ''}">
        <button style="width:100%;margin-top:8px" onclick="addRecurring('qr_')">${ed ? 'Simpan Perubahan' : 'Simpan Transaksi Rutin'}</button>
        ${ed ? `<button class="ghost danger" style="width:100%;margin-top:6px" onclick="del('recurring','${ed.id}');toggleAddSheet(false)">Hapus</button>` : ''}`;
    }
  } else {
    const ed = editing && editing.table === 'accounts' ? S.acc.find(x => x.id === editing.id) : null;
    body = `<input id="qa_name" placeholder="Nama rekening / dompet (BCA, Mandiri, Dompet...)" value="${ed ? esc(ed.name) : ''}">
      <input id="qa_bal" type="text" inputmode="numeric" placeholder="Saldo awal (${CUR})" value="${ed ? toCurVal(ed.balance) : ''}">
      <button style="width:100%;margin-top:8px" onclick="addAcc('qa_')">${ed ? 'Simpan Perubahan' : 'Tambah Rekening'}</button>
      ${ed ? `<button class="ghost danger" style="width:100%;margin-top:6px" onclick="del('accounts','${ed.id}');toggleAddSheet(false)">Hapus Rekening</button>` : ''}`;
  }

  return `<div class="sheet-bg" onclick="if(event.target===this)toggleAddSheet(false)">
    <div class="sheet">
      <div class="sheet-handle"></div>
      <div class="row" style="margin-bottom:14px">
        <button class="ghost" style="color:var(--ink);padding-left:0" onclick="goAdd(null)">‹ Pilihan</button>
        <h3 style="margin:0">${titles[addMode]}</h3>
        <span style="width:40px"></span>
      </div>
      ${body}
    </div>
  </div>`;
}

function toggleThemeSheet(v: boolean) {
  if (v && CURRENT_USER) {
    openSettingsView('root');
    return;
  }
  showThemeSheet = v;
  if (!CURRENT_USER) authView(); else render();
}
function changeMonth(n: number) { S.month = shiftMonth(S.month, n); render(); }
function pickMonth(el: HTMLInputElement) { S.month = el.value; render(); }
function pickTheme(name: string) {
  applyTheme(name);
  if (!CURRENT_USER) authView(); else render();
  renderSettingsModalContent();
  toast('Tema berhasil diubah', 'success');
}

let settingsTab = 'tema';
function setSettingsTab(t: string) { settingsTab = t; render(); }

function themeListHtml() {
  return Object.entries(THEMES).map(([k, t]) => `
    <div class="theme-opt ${k === CURRENT_THEME ? 'on' : ''}" onclick="pickTheme('${k}')">
      <div class="swatch" style="background:${t.swatch}"></div>
      <b>${t.label}</b>
      ${k === CURRENT_THEME ? `<span class="check" style="display:flex;align-items:center;width:16px;height:16px;color:var(--main)">${ICONS.check}</span>` : ''}
    </div>`).join('');
}


// ====== FOTO PROFIL & AVATAR PENGGUNA ======
const PRESET_AVATARS = ['IDR', 'USD', 'BCA', 'SAV', 'WAL', 'INV', 'NET', 'PAY'];

function avatarImgHtml(u: any, size = 32) {
  const av = u && u.user_metadata && u.user_metadata.avatar_url;
  const uname = (u && u.user_metadata && u.user_metadata.username) || '';
  const email = (u && u.email) || 'User';
  const name = uname || email;
  const initial = (name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 1) || 'U').toUpperCase();
  
  if (av) {
    if (av.length <= 4 && !av.startsWith('http') && !av.startsWith('data:')) {
      return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:var(--card-subtle);display:flex;align-items:center;justify-content:center;font-size:${Math.round(size*0.52)}px;border:1px solid var(--line);box-shadow:var(--shadow-sm);flex-shrink:0">${av}</div>`;
    }
    return `<img src="${esc(av)}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:2px solid var(--main);box-shadow:var(--shadow-sm);flex-shrink:0" alt="Avatar">`;
  }
  
  return `<div class="avatar-mascot-ring" style="width:${size}px;height:${size}px" title="Maskot Duitku">
    ${renderMascotSvg(getMascotConfig(), Math.round(size * 0.94), 'av' + size)}
  </div>`;
}

function userAvatarBtn(size = 32) {
  return `<div class="user-avatar-btn" onclick="openProfileView()" title="Buka Profil & Maskot Duitku">
    ${avatarImgHtml(CURRENT_USER, size)}
  </div>`;
}

function compressImageToAvatar(file: File, targetSize = 200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d')!;
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, targetSize, targetSize);
        try {
          resolve(canvas.toDataURL('image/webp', 0.85));
        } catch(err) {
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        }
      };
      img.onerror = reject;
      img.src = (e.target as FileReader).result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadProfilePhoto(file: File) {
  if (!file) return;
  if (!CURRENT_USER) return toast('Harap login terlebih dahulu', 'warn');
  
  const statusEl = document.getElementById('pf_avatar_status');
  if (statusEl) statusEl.innerHTML = '<span class="mute">⏳ Mengompres & mengunggah foto...</span>';
  
  try {
    const compressedDataUrl = await compressImageToAvatar(file, 200);
    let finalAvatarUrl = compressedDataUrl;

    try {
      const blob = await (await fetch(compressedDataUrl)).blob();
      const ext = 'webp';
      const filePath = `${CURRENT_USER.id}/avatar-${Date.now()}.${ext}`;
      const { data: stData, error: stErr } = await sb.storage.from('avatars').upload(filePath, blob, {
        upsert: true,
        contentType: 'image/webp'
      });
      if (!stErr) {
        const { data: pubData } = sb.storage.from('avatars').getPublicUrl(filePath);
        if (pubData && pubData.publicUrl) finalAvatarUrl = pubData.publicUrl;
      }
    } catch(stCatch) {
      console.warn('Storage bucket fallback:', stCatch);
    }

    const { data: authData, error: authErr } = await sb.auth.updateUser({
      data: { avatar_url: finalAvatarUrl }
    });
    if (authErr) throw authErr;

    try {
      await sb.from('profiles').upsert({
        id: CURRENT_USER.id,
        avatar_url: finalAvatarUrl,
        username: (CURRENT_USER.user_metadata && CURRENT_USER.user_metadata.username) || '',
        updated_at: new Date().toISOString()
      });
    } catch(e) {}

    CURRENT_USER = authData.user;
    (window as any).CURRENT_USER = CURRENT_USER;
    saveToLocalCache();
    toast('Foto profil berhasil diperbarui!', 'success');
    render();
  } catch(err: any) {
    console.error('Upload avatar error:', err);
    toast('Gagal mengunggah foto: ' + (err?.message || 'Terjadi kesalahan'), 'error');
  } finally {
    if (statusEl) statusEl.innerHTML = '';
  }
}

async function setPresetAvatar(av: string) {
  if (!CURRENT_USER) return;
  try {
    const { data: authData, error: authErr } = await sb.auth.updateUser({
      data: { avatar_url: av }
    });
    if (authErr) throw authErr;

    try {
      await sb.from('profiles').upsert({
        id: CURRENT_USER.id,
        avatar_url: av,
        username: (CURRENT_USER.user_metadata && CURRENT_USER.user_metadata.username) || '',
        updated_at: new Date().toISOString()
      });
    } catch(e) {}

    CURRENT_USER = authData.user;
    (window as any).CURRENT_USER = CURRENT_USER;
    saveToLocalCache();
    toast('Avatar profil berhasil diubah!', 'success');
    render();
  } catch(err: any) {
    toast('Gagal mengubah avatar: ' + (err?.message || 'Terjadi kesalahan'), 'error');
  }
}

async function removeAvatar() {
  if (!CURRENT_USER) return;
  try {
    const { data: authData, error: authErr } = await sb.auth.updateUser({
      data: { avatar_url: null }
    });
    if (authErr) throw authErr;

    try {
      await sb.from('profiles').upsert({
        id: CURRENT_USER.id,
        avatar_url: null,
        updated_at: new Date().toISOString()
      });
    } catch(e) {}

    CURRENT_USER = authData.user;
    saveToLocalCache();
    toast('Foto profil dihapus', 'info');
    render();
  } catch(err) {
    toast('Gagal menghapus foto: ' + err.message, 'error');
  }
}

function accountHtml() {
  const u = CURRENT_USER, uname = (u && u.user_metadata && u.user_metadata.username) || '';
  return `
    <!-- Foto Profil Pengguna -->
    <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--line)">
      <label for="avatarFileInput" style="position:relative;width:86px;height:86px;cursor:pointer;display:block" title="Ketuk untuk ganti foto profil">
        ${avatarImgHtml(u, 86)}
        <div style="position:absolute;bottom:0;right:0;width:28px;height:28px;border-radius:50%;background:var(--main);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-sm);border:2px solid var(--card);padding:5px">
          <span style="width:14px;height:14px;display:flex">${ICONS.camera}</span>
        </div>
      </label>
      <input id="avatarFileInput" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;opacity:0" onchange="if(this.files && this.files[0]) { uploadProfilePhoto(this.files[0]); this.value = ''; }">
      <div id="pf_avatar_status" style="font-size:12px;margin-top:4px"></div>
      
      <div style="display:flex;gap:8px;margin-top:8px">
        <label for="avatarFileInput" class="outline button-like" style="font-size:12px;padding:6px 14px;cursor:pointer;display:inline-block">Unggah Foto</label>
        ${u && u.user_metadata && u.user_metadata.avatar_url ? `<button class="ghost danger" style="font-size:12px;padding:6px 10px" onclick="removeAvatar()">Hapus</button>` : ''}
      </div>
      <button type="button" class="outline" style="width:100%;margin-top:12px;font-size:12.5px;padding:9px 14px" onclick="toggleThemeSheet(false);openProfileView()">Buka Profil & Studio Maskot →</button>

      <div class="mute" style="font-size:11px;margin:12px 0 6px;text-align:center">Atau pilih avatar monogram:</div>
      <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
        ${PRESET_AVATARS.map(av => `<button type="button" class="avatar-preset-btn" style="width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:var(--card-subtle);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--ink)" onclick="setPresetAvatar('${av}')" title="Gunakan avatar ${av}">${av}</button>`).join('')}
      </div>
    </div>

    <div class="mute" style="margin-bottom:8px">Login sebagai: <b>${esc(u ? u.email : '')}</b></div>
    <input id="pf_uname" placeholder="Nama pengguna / Username" value="${esc(uname)}">
    <button style="width:100%;margin-top:6px" onclick="saveUsername()">Perbarui Username</button>
    <div class="mute" style="margin:18px 0 6px">Integrasi AI Scanner Struk (Google Gemini)</div>
    <div class="mute" style="font-size:11.5px;margin-bottom:6px">Dapatkan API Key <b>Gratis</b> di <a href="https://aistudio.google.com" target="_blank" style="color:var(--main)">aistudio.google.com</a> untuk hasil scan struk 100% akurat:</div>
    <input id="pf_gemini" placeholder="Masukkan Gemini API Key (AIzaSy...)" value="${esc(GEMINI_API_KEY)}">
    <button style="width:100%;margin-top:4px;background:var(--card-subtle);color:var(--ink)" onclick="saveGeminiKey(v('pf_gemini'))">Simpan API Key Gemini</button>
    <div class="mute" style="margin:18px 0 6px">Keamanan Password</div>
    <input id="pf_pw1" type="password" placeholder="Password baru (min. 6 karakter)" autocomplete="new-password">
    <input id="pf_pw2" type="password" placeholder="Ulangi password baru" autocomplete="new-password">
    <button style="width:100%;margin-top:6px" onclick="changePassword()">Ganti Password</button>
    <button class="ghost danger" style="width:100%;margin-top:16px" onclick="logout()">Keluar dari Akun</button>`;
}

function themeSheetHtml() {
  if (!showThemeSheet) return '';
  const isAuth = !!CURRENT_USER;
  const activeTab = isAuth ? settingsTab : 'tema';
  return `<div class="sheet-bg" onclick="if(event.target===this)toggleThemeSheet(false)">
    <div class="sheet">
      <div class="sheet-handle"></div>
      <h3>${isAuth ? 'Pengaturan Duitku' : 'Tampilan & Tema'}</h3>
      ${isAuth ? `<div class="segTabs">
        <button class="${activeTab === 'tema' ? 'on' : ''}" onclick="setSettingsTab('tema')">Tampilan & Tema</button>
        <button class="${activeTab === 'akun' ? 'on' : ''}" onclick="setSettingsTab('akun')">Akun & Keamanan</button>
      </div>` : ''}
      ${activeTab === 'tema' ? themeListHtml() : accountHtml()}
      <button style="width:100%;margin-top:14px;background:var(--card-subtle);color:var(--ink)" onclick="toggleThemeSheet(false)">Tutup</button>
    </div>
  </div>`;
}

function gearBtn() { return `<button class="gear" onclick="toggleThemeSheet(true)" title="Pengaturan">${ICONS.settings}</button>`; }

async function run(p) {
  const { error } = await p;
  if (error) { toast(error.message, 'error'); return false; }
  return true;
}

async function boot() {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash || '';
    const search = window.location.search || '';
    if (hash.includes('type=recovery') || search.includes('type=recovery')) {
      showRecovery = true;
    }
  }
  if (showRecovery) {
    authView();
    return;
  }
  const hasCache = loadFromLocalCache();
  if (hasCache) {
    render();
    safeDismissSplash();
  }
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (showRecovery) {
      authView();
      return;
    }
    if (session) {
      CURRENT_USER = session.user;
      (window as any).CURRENT_USER = CURRENT_USER;
      load();
    } else {
      CURRENT_USER = null;
      (window as any).CURRENT_USER = null;
      clearLocalCache();
      authView();
    }
  } catch(e) {
    if (!hasCache) authView();
  }
}

async function load(skipRecurring?: boolean) {
  try {
    const [a, t, i, sv, mv, bu, rc] = await Promise.all([
      sb.from('accounts').select('*').order('created_at'),
      sb.from('transactions').select('*').order('date', { ascending: false }).order('created_at', { ascending: false }),
      sb.from('installments').select('*').order('created_at'),
      sb.from('savings').select('*').order('created_at'),
      sb.from('saving_moves').select('*').order('created_at'),
      sb.from('budgets').select('*').order('created_at'),
      sb.from('recurring').select('*').order('created_at')
    ]);
    S.acc = a.data || []; S.tx = t.data || []; S.inst = i.data || []; S.sav = sv.data || []; S.mv = mv.data || [];
    S.bud = bu.data || []; S.rec = rc.data || [];
    computeBalances();
    saveToLocalCache();
    if (!skipRecurring && await runRecurring()) return load(true);
    render();
    safeDismissSplash();
  } catch(err) {
    console.error(err);
    render();
    safeDismissSplash();
  }
}

async function runRecurring() {
  if (!S.rec.length) return false;
  const nowYm = ym(new Date()), todayDate = new Date().getDate();
  const toInsert = [];
  const toUpdate = [];

  for (const r of S.rec) {
    if (r.last_run === nowYm || todayDate < r.day_of_month) continue;
    const date = nowYm + '-' + String(r.day_of_month).padStart(2, '0');
    toInsert.push({ account_id: r.account_id, type: r.type, amount: r.amount, category: r.category, note: (r.note ? r.note + ' · ' : '') + 'Otomatis: ' + r.name, date });
    toUpdate.push(r.id);
  }

  if (toInsert.length) {
    await sb.from('transactions').insert(toInsert);
    for (const rid of toUpdate) {
      await sb.from('recurring').update({ last_run: nowYm }).eq('id', rid);
    }
    return true;
  }
  return false;
}

let showForgot = false, showRecovery = false;
let authSheetOpen = false;
let authSheetStep: 'choice' | 'login' | 'register' | 'forgot' = 'choice';

function duitkuLogoSvg(size = 64, uid = 'm'): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="dkBg_${uid}" x1="12%" y1="6%" x2="88%" y2="96%">
        <stop offset="0%" style="stop-color: color-mix(in srgb, var(--main, #4f46e5) 68%, #c7d2fe)"/>
        <stop offset="52%" style="stop-color: var(--main, #4f46e5)"/>
        <stop offset="100%" style="stop-color: var(--main2, #1d4ed8)"/>
      </linearGradient>
      <radialGradient id="dkGlow_${uid}" cx="30%" cy="14%" r="65%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="dkBlob_${uid}" x1="25%" y1="15%" x2="75%" y2="95%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#e0e7ff"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="28" fill="url(#dkBg_${uid})"/>
    <rect width="120" height="120" rx="28" fill="url(#dkGlow_${uid})"/>
    <rect x="1.5" y="1.5" width="117" height="117" rx="26.5" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
    <path d="M47 32 C46 21 55 18 60 27 C66 19 76 23 73 34 C90 38 97 53 97 71 C97 92 84 102 60 102 C36 102 23 92 23 71 C23 51 32 36 47 32 Z" fill="url(#dkBlob_${uid})"/>
    <g style="fill: var(--hero1, #312e81)">
      <ellipse cx="47" cy="68" rx="8.5" ry="12.5" transform="rotate(-6 47 68)"/>
      <ellipse cx="73" cy="68" rx="8.5" ry="12.5" transform="rotate(6 73 68)"/>
    </g>
    <g fill="#ffffff">
      <circle cx="44" cy="63" r="3.4"/>
      <circle cx="70" cy="63" r="3.4"/>
    </g>
  </svg>`;
}

function openAuthSheet(step: 'choice' | 'login' | 'register' | 'forgot' = 'choice') {
  authSheetOpen = true;
  authSheetStep = step;
  showForgot = step === 'forgot';
  if (!CURRENT_USER) authView();
}

function closeAuthSheet() {
  const bd = document.querySelector('.wl-sheet-backdrop');
  if (bd && !bd.classList.contains('wl-exit')) {
    bd.classList.add('wl-exit');
    setTimeout(() => {
      authSheetOpen = false;
      authSheetStep = 'choice';
      showForgot = false;
      if (!CURRENT_USER) authView();
    }, 180);
    return;
  }
  authSheetOpen = false;
  authSheetStep = 'choice';
  showForgot = false;
  if (!CURRENT_USER) authView();
}

function setAuthStep(step: 'choice' | 'login' | 'register' | 'forgot') {
  authSheetOpen = true;
  authSheetStep = step;
  showForgot = step === 'forgot';
  if (!CURRENT_USER) authView();
  setTimeout(() => {
    const firstInput = document.querySelector<HTMLInputElement>('.wl-sheet input');
    if (firstInput) firstInput.focus();
  }, 60);
}

function toggleForgot(v: boolean) {
  showForgot = v;
  authSheetOpen = true;
  authSheetStep = v ? 'forgot' : 'login';
  if (!CURRENT_USER) authView(); else render();
}

function authSheetInnerHtml(): string {
  const isChoice = authSheetStep === 'choice';
  const headerLeft = isChoice
    ? `<div class="wl-sheet-badge">${duitkuLogoSvg(32, 'sh')}</div>`
    : `<button type="button" class="wl-sheet-icon-btn" onclick="setAuthStep('choice')" aria-label="Kembali">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
      </button>`;

  let body = '';
  if (authSheetStep === 'choice') {
    body = `
      <h2 class="wl-sheet-title">Mulai Sekarang</h2>
      <p class="wl-sheet-sub">Catat transaksi harian, kelola kartu rekening, struk otomatis, dan target tabungan dalam satu tempat.</p>
      <div class="wl-sheet-actions">
        <button type="button" class="wl-btn-primary" onclick="setAuthStep('register')">Buat Akun Baru</button>
        <button type="button" class="wl-btn-secondary" onclick="setAuthStep('login')">Masuk ke Akun</button>
      </div>
    `;
  } else if (authSheetStep === 'login') {
    body = `
      <h2 class="wl-sheet-title">Masuk ke Duitku</h2>
      <p class="wl-sheet-sub">Lanjutkan pencatatan keuangan dan pantau saldo rekening Anda.</p>
      <div class="wl-form">
        <label class="field-label" for="em">Email</label>
        <input id="em" type="email" placeholder="nama@email.com" autocomplete="email" onkeydown="if(event.key==='Enter')document.getElementById('pw')?.focus()">
        <label class="field-label" for="pw">Kata Sandi</label>
        <input id="pw" type="password" placeholder="Minimal 6 karakter" autocomplete="current-password" onkeydown="if(event.key==='Enter')login()">
        <button type="button" class="wl-btn-primary" style="margin-top:12px" onclick="login()">Masuk</button>
        <div class="wl-form-links">
          <button type="button" class="wl-link-btn" onclick="setAuthStep('forgot')">Lupa kata sandi?</button>
          <button type="button" class="wl-link-btn" onclick="setAuthStep('register')">Belum punya akun? <b>Daftar</b></button>
        </div>
      </div>
    `;
  } else if (authSheetStep === 'register') {
    body = `
      <h2 class="wl-sheet-title">Buat Akun Baru</h2>
      <p class="wl-sheet-sub">Atur arus kas, cicilan, dan tabungan Anda dengan rapi di semua perangkat.</p>
      <div class="wl-form">
        <label class="field-label" for="em">Email</label>
        <input id="em" type="email" placeholder="nama@email.com" autocomplete="email" onkeydown="if(event.key==='Enter')document.getElementById('pw')?.focus()">
        <label class="field-label" for="pw">Kata Sandi</label>
        <input id="pw" type="password" placeholder="Minimal 6 karakter" autocomplete="new-password" onkeydown="if(event.key==='Enter')signup()">
        <button type="button" class="wl-btn-primary" style="margin-top:12px" onclick="signup()">Daftar Sekarang</button>
        <div class="wl-form-links" style="justify-content:center">
          <button type="button" class="wl-link-btn" onclick="setAuthStep('login')">Sudah punya akun? <b>Masuk</b></button>
        </div>
      </div>
    `;
  } else {
    body = `
      <h2 class="wl-sheet-title">Reset Kata Sandi</h2>
      <p class="wl-sheet-sub">Masukkan alamat email terdaftar untuk menerima tautan reset kata sandi.</p>
      <div class="wl-form">
        <label class="field-label" for="fp_email">Email Terdaftar</label>
        <input id="fp_email" type="email" placeholder="nama@email.com" autocomplete="email" onkeydown="if(event.key==='Enter')sendReset()">
        <button type="button" class="wl-btn-primary" style="margin-top:12px" onclick="sendReset()">Kirim Link Reset</button>
        <div class="wl-form-links" style="justify-content:center">
          <button type="button" class="wl-link-btn" onclick="setAuthStep('login')">Kembali ke halaman masuk</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="wl-sheet-backdrop" onclick="if(event.target===this)closeAuthSheet()" role="dialog" aria-modal="true" aria-label="Autentikasi Duitku">
      <div class="wl-sheet">
        <div class="wl-sheet-head">
          ${headerLeft}
          <button type="button" class="wl-sheet-icon-btn" onclick="closeAuthSheet()" aria-label="Tutup">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
        ${body}
      </div>
    </div>
  `;
}

function authView() {
  safeDismissSplash();
  if (showRecovery) { $('app').innerHTML = recoveryHtml(); return; }
  $('app').innerHTML = `
  <div class="wl-page ${authSheetOpen ? 'is-sheet-open' : ''}">
    <div class="wl-topbar">
      <div></div>
      ${gearBtn()}
    </div>

    <div class="wl-stage">
      <div class="wl-orbit-wrap" aria-hidden="true">
        <div class="wl-ring wl-ring-1"></div>
        <div class="wl-ring wl-ring-2"></div>
        <div class="wl-ring wl-ring-3"></div>

        <div class="wl-core-glow"></div>
        <div class="wl-core-logo">${duitkuLogoSvg(74, 'hero')}</div>

        <div class="wl-node n1" title="Kartu Rekening">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>
        </div>
        <div class="wl-node n2 wl-node-pill" title="Arus Kas">
          <span>+Rp</span>
        </div>
        <div class="wl-node n3" title="Analitik">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>
        </div>
        <div class="wl-node n4" title="Struk Harian">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18l3-2 2 2 2-2 2 2 2-2 3 2V3z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>
        </div>
        <div class="wl-node n5" title="Tabungan">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/><circle cx="12" cy="12" r="4"/></svg>
        </div>
        <div class="wl-node n6" title="Keamanan Cloud">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>
        </div>
      </div>

      <div class="wl-bottom">
        <div class="wl-brand-lockup">
          ${duitkuLogoSvg(22, 'wm')}
          <span class="wl-brand-name">duitku</span>
        </div>
        <h1 class="wl-headline">
          <span>Keuangan Cerdas</span>
          <span class="wl-headline-accent">Mulai di Sini</span>
        </h1>
        <button type="button" class="wl-start-btn" onclick="openAuthSheet('choice')">Mulai Sekarang</button>
      </div>
    </div>

    ${authSheetOpen ? authSheetInnerHtml() : ''}
  </div>
  ${themeSheetHtml()}`;
}

function recoveryHtml() {
  return `<div class="wrap" style="padding-top:48px;max-width:440px;margin:0 auto">
    <div style="text-align:center;margin-bottom:24px">
      <div style="display:inline-flex;margin-bottom:12px;filter:drop-shadow(0 10px 22px rgba(37,99,235,0.28))">${duitkuLogoSvg(60, 'rec')}</div>
      <h1 style="padding:0;margin:0 0 6px">Atur Kata Sandi Baru</h1>
      <div class="mute">Link reset terverifikasi. Masukkan kata sandi baru Anda.</div>
    </div>
    <div class="card">
      <label class="field-label" for="rc_pw1">Password Baru</label>
      <input id="rc_pw1" type="password" placeholder="Minimal 6 karakter" autocomplete="new-password" onkeydown="if(event.key==='Enter')document.getElementById('rc_pw2')?.focus()">
      <label class="field-label" for="rc_pw2">Ulangi Password Baru</label>
      <input id="rc_pw2" type="password" placeholder="Ketik ulang password baru" autocomplete="new-password" onkeydown="if(event.key==='Enter')finishRecovery()">
      <button style="width:100%;margin-top:12px" onclick="finishRecovery()">Simpan Password Baru</button>
    </div>
  </div>`;
}

async function sendReset() {
  const email = v('fp_email').trim();
  if (!email) return alert('Isi email kamu.');
  const redirectUrl = window.location.origin + '/';
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl });
  if (error) return alert(error.message);
  toast('Link reset sudah dikirim. Cek inbox (atau folder spam).', 'success');
  showForgot = false; 
  if (!CURRENT_USER) authView(); else render();
}

async function finishRecovery() {
  const p1 = v('rc_pw1'), p2 = v('rc_pw2');
  if (p1.length < 6) return alert('Password minimal 6 karakter.');
  if (p1 !== p2) return alert('Konfirmasi password tidak cocok.');
  const { error } = await sb.auth.updateUser({ password: p1 });
  if (error) return alert(error.message);
  showRecovery = false;
  if (typeof history !== 'undefined') history.replaceState(null, '', window.location.pathname);
  toast('Password berhasil diganti. Anda sudah masuk.', 'success');
  load();
}

function needCred(): boolean {
  if (!v('em').trim() || v('pw').length < 6) {
    alert('Isi email dan kata sandi (min. 6 karakter).');
    return true;
  }
  return false;
}

async function login() {
  if (needCred()) return;
  const email = v('em').trim();
  const { data, error } = await sb.auth.signInWithPassword({ email, password: v('pw') });
  if (error) return alert('Login gagal: ' + error.message);
  CURRENT_USER = data.user;
  (window as any).CURRENT_USER = CURRENT_USER;
  toast('Berhasil masuk', 'success');
  load();
}

async function signup() {
  if (needCred()) return;
  const { data, error } = await sb.auth.signUp({ email: v('em').trim(), password: v('pw') });
  if (error) return alert(error.message);
  if (data.session) {
    CURRENT_USER = data.user;
    (window as any).CURRENT_USER = CURRENT_USER;
    toast('Akun berhasil dibuat', 'success');
    load();
  } else {
    alert('Cek email kamu untuk konfirmasi pendaftaran, lalu login.');
  }
}

async function logout() {
  await sb.auth.signOut();
  CURRENT_USER = null;
  (window as any).CURRENT_USER = null;
  clearLocalCache();
  showThemeSheet = false;
  authSheetOpen = false;
  authSheetStep = 'choice';
  showForgot = false;
  authView();
}

const accOpts = () => S.acc.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
const accBal = (a: any) => (BAL_CACHE[a.id] !== undefined ? BAL_CACHE[a.id] : +a.balance);
const savBal = (x: any) => sum(S.mv.filter(m => m.saving_id === x.id), 'deposit') - sum(S.mv.filter(m => m.saving_id === x.id), 'withdraw');
const savTotal = () => S.sav.reduce((t: number, x: any) => t + savBal(x), 0);
const accName = (id: string) => (S.acc.find(a => a.id === id) || {}).name || '-';

const CAT_ICON: Record<string, string> = {
  makan: ICONS.catFood, makanan: ICONS.catFood, kuliner: ICONS.catFood,
  minuman: ICONS.catDrink, kopi: ICONS.catDrink,
  transport: ICONS.catTransport, bensin: ICONS.catFuel, kendaraan: ICONS.catTransport,
  belanja: ICONS.catShopping, shopping: ICONS.catShopping,
  gaji: ICONS.catSalary, pendapatan: ICONS.catSalary, bonus: ICONS.catSalary,
  tagihan: ICONS.catBill, listrik: ICONS.catZap, air: ICONS.catBill, internet: ICONS.catZap, wifi: ICONS.catZap, pulsa: ICONS.catPhone,
  kesehatan: ICONS.catHealth, medis: ICONS.catHealth, obat: ICONS.catHealth,
  cicilan: ICONS.catInst, pinjaman: ICONS.catInst, hutang: ICONS.catInst,
  hiburan: ICONS.catFun, nonton: ICONS.catFun, rekreasi: ICONS.catFun,
  pendidikan: ICONS.catEdu, kursus: ICONS.catEdu, buku: ICONS.catEdu,
  hadiah: ICONS.catGift, donasi: ICONS.catGift, sedekah: ICONS.catGift,
  transfer: ICONS.transfer, lainnya: ICONS.catTag
};
const catIcon = (k?: string) => CAT_ICON[(k || '').toLowerCase()] || ICONS.catTag;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c] || c));

// ====== GLASS CREDIT CARD ENGINE & SINGLE-PASS AGGREGATOR ======
const CC_THEMES = [
  { cls: 'cc-cobalt', dot: '#3b82f6' },
  { cls: 'cc-emerald', dot: '#10b981' },
  { cls: 'cc-violet', dot: '#8b5cf6' },
  { cls: 'cc-obsidian', dot: '#475569' },
  { cls: 'cc-crimson', dot: '#f43f5e' },
  { cls: 'cc-ocean', dot: '#06b6d4' }
] as const;

const NFC_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12.55a11 11 0 0 1 0-1.1"/><path d="M8.5 15a7.5 7.5 0 0 1 0-6"/><path d="M12 17.5a4 4 0 0 1 0-11"/><path d="M15.5 19.5a1 1 0 0 1 0-15" opacity="0.65"/></svg>';

function getAccountCardStyle(acc: AccountRow, idx: number) {
  const n = (acc.name || '').toLowerCase();
  if (/bca|bri|mandiri|bni|bank/.test(n)) return CC_THEMES[idx % 2 === 0 ? 0 : 3];
  if (/tunai|cash|dompet|bsi|syariah/.test(n)) return CC_THEMES[1];
  if (/ovo|dana|gopay|linkaja|wallet/.test(n)) return CC_THEMES[2];
  if (/shopee|cimb|octo|jenius/.test(n)) return CC_THEMES[4];
  if (/sea|blu|jago|neobank/.test(n)) return CC_THEMES[5];
  return CC_THEMES[idx % CC_THEMES.length];
}

function getAccountTypeLabel(name: string): string {
  const n = (name || '').toLowerCase();
  if (/tunai|cash|dompet/.test(n)) return 'TUNAI';
  if (/gopay|ovo|dana|shopee|linkaja|qris|wallet/.test(n)) return 'E-WALLET';
  return 'DEBIT CARD';
}

function getCardDigits(id: string, idx: number): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0;
  const num = Math.abs(hash + (idx + 1) * 137) % 9000 + 1000;
  return `•••• ${num}`;
}

function aggregateMonthStats(m: string) {
  const months = [...Array(6)].map((_, i) => shiftMonth(m, i - 5));
  const monthIdx = new Map<string, number>();
  months.forEach((k, i) => monthIdx.set(k, i));
  const data: [string, number, number][] = months.map(k => [k, 0, 0]);
  const prevMonth = shiftMonth(m, -1);

  let inc = 0, exp = 0, prevExp = 0;
  const cat: Record<string, number> = {};
  const accFlow: Record<string, { inc: number; exp: number }> = {};

  for (let i = 0; i < S.tx.length; i++) {
    const t = S.tx[i];
    const amt = +t.amount || 0;
    const ymKey = t.date.slice(0, 7);

    const mi = monthIdx.get(ymKey);
    if (mi !== undefined) {
      if (t.type === 'income') data[mi][1] += amt;
      else if (t.type === 'expense') data[mi][2] += amt;
    }

    if (ymKey === m) {
      let af = accFlow[t.account_id];
      if (!af) { af = { inc: 0, exp: 0 }; accFlow[t.account_id] = af; }
      if (t.type === 'income') {
        inc += amt;
        af.inc += amt;
      } else if (t.type === 'expense') {
        exp += amt;
        af.exp += amt;
        const k = t.category || 'Lainnya';
        cat[k] = (cat[k] || 0) + amt;
      }
    } else if (ymKey === prevMonth && t.type === 'expense') {
      prevExp += amt;
    }
  }

  return { inc, exp, prevExp, cat, data, accFlow };
}

function accountCreditCardHtml(a: AccountRow, idx: number, flow?: { inc: number; exp: number }, deckPos = '0') {
  const st = getAccountCardStyle(a, idx);
  const typeLbl = getAccountTypeLabel(a.name);
  const digits = getCardDigits(a.id, idx);
  const fInc = flow ? flow.inc : 0;
  const fExp = flow ? flow.exp : 0;

  return `<div class="deck-card" data-pos="${deckPos}">
    <div class="cc-shell ${st.cls}">
      <div class="cc-card">
        <div class="cc-top">
          <div class="fin-card-brand">
            <div class="fin-emv-chip" aria-hidden="true"></div>
            <span class="fin-contactless" aria-hidden="true">${NFC_SVG}</span>
          </div>
          <span class="cc-type-pill">${typeLbl}</span>
        </div>

        <div class="cc-mid">
          <div class="cc-name">
            <span>${esc(a.name)}</span>
            <span class="cc-digits">${digits}</span>
          </div>
          <div class="cc-balance">${rp(accBal(a))}</div>
        </div>

        <div class="cc-foot">
          <div class="cc-mini-flow">
            <span class="in-v">+${rp(fInc)}</span>
            <span class="out-v">-${rp(fExp)}</span>
          </div>
          <div class="cc-foot-actions">
            <button type="button" class="cc-action-pill" onclick="filterByAcc('${a.id}')">Mutasi ›</button>
            <button type="button" class="cc-action-pill" onclick="editRow('accounts','${a.id}')" title="Edit Rekening">Edit</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

const DECK_STATE: Record<string, number> = { homeCardDeck: 0, accsCardDeck: 0 };

function getDeckPosAttr(cardIdx: number, activeIdx: number, total: number): string {
  const rel = (cardIdx - activeIdx + total) % total;
  if (rel === 0) return '0';
  if (rel === 1) return '1';
  if (rel === 2) return '2';
  return 'back';
}

function syncDeckDOM(deckId: string, skipCard?: HTMLElement | null) {
  const stage = document.getElementById(deckId);
  if (!stage) return;
  const cards = Array.from(stage.querySelectorAll<HTMLElement>('.deck-card'));
  const total = cards.length;
  if (!total) return;
  const activeIdx = ((DECK_STATE[deckId] || 0) % total + total) % total;
  DECK_STATE[deckId] = activeIdx;

  cards.forEach((card, i) => {
    if (card === skipCard) return;
    card.style.transform = '';
    card.style.opacity = '';
    card.style.transition = '';
    card.classList.remove('is-dragging', 'toss-left', 'toss-right');
    card.setAttribute('data-pos', getDeckPosAttr(i, activeIdx, total));
  });

  const dotsId = stage.dataset.dots;
  const dotsWrap = dotsId ? document.getElementById(dotsId) : null;
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.carousel-dot').forEach((d, idx) => d.classList.toggle('active', idx === activeIdx));
  }
}

function tossDeckCard(deckId: string, dir: 1 | -1) {
  const stage = document.getElementById(deckId);
  if (!stage) return;
  const cards = Array.from(stage.querySelectorAll<HTMLElement>('.deck-card'));
  const total = cards.length;
  if (total <= 1) return;

  const activeIdx = ((DECK_STATE[deckId] || 0) % total + total) % total;
  const frontCard = cards[activeIdx];
  const nextIdx = (activeIdx + (dir === 1 ? 1 : -1) + total) % total;
  DECK_STATE[deckId] = nextIdx;

  if (frontCard) {
    frontCard.classList.remove('is-dragging');
    frontCard.style.transform = '';
    frontCard.style.opacity = '';
    frontCard.style.transition = '';
    frontCard.classList.add(dir === 1 ? 'toss-left' : 'toss-right');
  }

  // Segera naikkan kartu berikutnya ke depan saat kartu atas dilempar
  syncDeckDOM(deckId, frontCard);

  if (frontCard) {
    setTimeout(() => {
      frontCard.classList.remove('toss-left', 'toss-right');
      frontCard.style.transition = 'none';
      frontCard.setAttribute('data-pos', getDeckPosAttr(activeIdx, DECK_STATE[deckId], total));
      void frontCard.offsetWidth;
      frontCard.style.transition = '';
    }, 310);
  }
}

function jumpDeckTo(deckId: string, targetIdx: number) {
  const stage = document.getElementById(deckId);
  if (!stage) return;
  const cards = Array.from(stage.querySelectorAll<HTMLElement>('.deck-card'));
  const total = cards.length;
  if (total <= 1) return;
  const curIdx = ((DECK_STATE[deckId] || 0) % total + total) % total;
  if (curIdx === targetIdx) return;

  const frontCard = cards[curIdx];
  const dir: 1 | -1 = targetIdx > curIdx ? 1 : -1;
  DECK_STATE[deckId] = targetIdx;

  if (frontCard) {
    frontCard.classList.add(dir === 1 ? 'toss-left' : 'toss-right');
  }
  syncDeckDOM(deckId, frontCard);

  if (frontCard) {
    setTimeout(() => {
      frontCard.classList.remove('toss-left', 'toss-right');
      frontCard.style.transition = 'none';
      frontCard.setAttribute('data-pos', getDeckPosAttr(curIdx, DECK_STATE[deckId], total));
      void frontCard.offsetWidth;
      frontCard.style.transition = '';
    }, 310);
  }
}

function initCarousels() {
  document.querySelectorAll<HTMLElement>('.card-deck-stage').forEach(stage => {
    const deckId = stage.id;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>('.deck-card'));
    if (cards.length <= 1) return;

    let dragging = false;
    let lockedAxis: 'x' | 'y' | null = null;
    let startX = 0, startY = 0, lastDx = 0, startTime = 0;
    let activeCard: HTMLElement | null = null;
    let nextCard: HTMLElement | null = null;

    const resetDragVisuals = () => {
      if (activeCard) {
        activeCard.classList.remove('is-dragging');
        activeCard.style.transform = '';
        activeCard.style.opacity = '';
      }
      if (nextCard) {
        nextCard.style.transition = '';
        nextCard.style.transform = '';
        nextCard.style.opacity = '';
      }
    };

    stage.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button, input, label, a')) return;
      const front = stage.querySelector<HTMLElement>('.deck-card[data-pos="0"]');
      if (!front) return;
      dragging = true;
      lockedAxis = null;
      startX = e.clientX;
      startY = e.clientY;
      lastDx = 0;
      startTime = Date.now();
      activeCard = front;
      nextCard = stage.querySelector<HTMLElement>('.deck-card[data-pos="1"]');
      try { stage.setPointerCapture(e.pointerId); } catch {}
    });

    stage.addEventListener('pointermove', (e) => {
      if (!dragging || !activeCard) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedAxis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        if (lockedAxis === 'y') {
          dragging = false;
          return;
        }
        activeCard.classList.add('is-dragging');
      }

      lastDx = dx;
      const tilt = dx * 0.062;
      const liftY = dy * 0.14 - Math.min(24, Math.abs(dx) * 0.08);
      activeCard.style.transform = `translate3d(${dx}px, ${liftY}px, 0) rotate(${tilt}deg)`;

      // Dinamika kartu di belakang ikut naik saat kartu depan ditarik
      if (nextCard) {
        const p = Math.min(1, Math.abs(dx) / 145);
        nextCard.style.transition = 'none';
        nextCard.style.transform = `translate3d(0, ${(14 * (1 - p)).toFixed(1)}px, 0) scale(${(0.945 + 0.055 * p).toFixed(4)})`;
        nextCard.style.opacity = String((0.88 + 0.12 * p).toFixed(3));
      }
    });

    const finishDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (lockedAxis !== 'x') {
        resetDragVisuals();
        activeCard = null;
        nextCard = null;
        return;
      }

      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = Math.abs(lastDx) / elapsed;
      if (Math.abs(lastDx) > 66 || (Math.abs(lastDx) > 28 && velocity > 0.38)) {
        const dir: 1 | -1 = lastDx < 0 ? 1 : -1;
        if (nextCard) {
          nextCard.style.transition = '';
          nextCard.style.transform = '';
          nextCard.style.opacity = '';
        }
        tossDeckCard(deckId, dir);
      } else {
        resetDragVisuals();
      }
      activeCard = null;
      nextCard = null;
    };

    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', finishDrag);

    // Keyboard navigation (ArrowLeft / ArrowRight) for accessibility
    stage.setAttribute('tabindex', '0');
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', 'Tumpukan kartu rekening, gunakan panah kiri atau kanan untuk berganti kartu');
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); tossDeckCard(deckId, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); tossDeckCard(deckId, -1); }
    });
  });
}

// ====== RENDER UI UTAMA ======
function render() {
  if (showRecovery || (!CURRENT_USER && !S.acc.length && !loadFromLocalCache())) {
    authView();
    return;
  }
  const views = { home, trx, accs, inst, sav };
  const tabs = [
    ['home', 'Beranda', ICONS.home], 
    ['inst', 'Cicilan', ICONS.inst], 
    ['fab', 'Tambah', ICONS.plus], 
    ['sav', 'Tabungan', ICONS.sav], 
    ['accs', 'Rekening', ICONS.accs]
  ];
  
  const navHtml = `<nav>${tabs.map(([k, l, ic]) => k === 'fab'
    ? `<button class="fab" onclick="toggleAddSheet(true)" title="${l}">${ic}</button>`
    : `<button class="${S.tab === k ? 'on' : ''}" onclick="S.tab='${k}';render()" title="${l}">
        ${ic}<span>${l}</span>
       </button>`).join('')}</nav>`;
  
  $('app').innerHTML = (S.tab === 'home' ? views.home() : `<div class="wrap">${curBar()}${views[S.tab]()}</div>`) + navHtml + themeSheetHtml() + addSheetHtml();
  initCarousels();
}

function onboardCard() {
  let dismissed = false;
  try { dismissed = localStorage.getItem('onboarded') === '1'; } catch (e) {}
  if (dismissed || S.acc.length) return '';
  return `<div class="card" style="background:var(--main-light);border-color:var(--main)">
    <b style="color:var(--main)">Selamat datang di Duitku</b>
    <div class="mute" style="margin:6px 0 10px;color:var(--ink-secondary)">Mulai kelola keuangan dengan menekan tombol <b>+</b> di bawah untuk menambahkan rekening atau dompet pertama Anda.</div>
    <button class="ghost" style="padding-left:0;color:var(--main)" onclick="dismissOnboard()">Saya mengerti, sembunyikan</button>
  </div>`;
}
function dismissOnboard() { try { localStorage.setItem('onboarded', '1'); } catch (e) {} render(); }

// ====== VIEW: BERANDA ======
function home() {
  const m = S.month, thisMonth = ym(new Date());
  const { inc, exp, prevExp, cat, data, accFlow } = aggregateMonthStats(m);
  const total = S.acc.reduce((s, a) => s + accBal(a), 0);
  const cats = Object.entries(cat).sort((a, b) => b[1] - a[1]);

    const dayNum = m === thisMonth ? new Date().getDate() : new Date(+m.split('-')[0], +m.split('-')[1], 0).getDate();
    const dailyAvg = Math.round(exp / Math.max(1, dayNum));
    let diffBadge = '';
    if (prevExp > 0) {
      const diffExp = exp - prevExp;
      const diffPct = Math.round(Math.abs(diffExp) / prevExp * 100);
      if (diffExp < 0) {
        diffBadge = `<span class="badge-pill in">↓ ${diffPct}% lebih hemat dibanding bulan lalu (-${rp(Math.abs(diffExp))})</span>`;
      } else if (diffExp > 0) {
        diffBadge = `<span class="badge-pill out">↑ Naik ${diffPct}% dibanding bulan lalu (+${rp(diffExp)})</span>`;
      } else {
        diffBadge = `<span class="badge-pill mute">Pengeluaran seimbang dengan bulan lalu</span>`;
      }
    }

  const max = Math.max(1, ...data.flatMap(d => [d[1], d[2]]));
  const label = new Date(m + '-02').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  // Sisa Hari & Rekomendasi Anggaran Harian
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate());

  const savTotalVal = savTotal();
  const cashflow = inc - exp;
  const username = (CURRENT_USER && CURRENT_USER.user_metadata && CURRENT_USER.user_metadata.username) || 'Kawan';
  const totalSlides = 1 + S.acc.length;
  const homeActive = ((DECK_STATE.homeCardDeck || 0) % totalSlides + totalSlides) % totalSlides;
  DECK_STATE.homeCardDeck = homeActive;

  return `<div class="wrap" style="padding-top: 16px">
    <!-- Top Bar -->
    <div class="top-nav">
      <div class="top-user" onclick="openProfileView()" style="cursor:pointer" title="Buka Halaman Profil & Maskot">
        ${userAvatarBtn(38)}
        <div>
          <span class="top-greeting">Selamat Datang</span>
          <b class="top-username">${esc(username)} <span style="opacity:0.55;font-weight:600">›</span></b>
        </div>
      </div>
      <div class="top-actions">
        <button class="top-btn" onclick="togglePrivacy()" title="Sembunyikan/Tampilkan Saldo" aria-label="Sembunyikan atau tampilkan saldo">
          ${HIDE_NUMS ? ICONS.eyeOff : ICONS.eye}
        </button>
      </div>
    </div>

    <!-- Responsive Bento Grid (1-col Mobile, 2-col Tablet/Desktop) -->
    <div class="home-grid">
      <div class="home-col-main">
        <!-- Stacked 3D ISO Credit Card Deck (Total + Per Account) -->
        <div class="card-deck-wrap">
      <div class="card-deck-stage ${totalSlides === 1 ? 'single-card' : ''}" id="homeCardDeck" data-dots="homeCardDots">
        <div class="deck-card" data-pos="${getDeckPosAttr(0, homeActive, totalSlides)}">
          <div class="fin-card-shell">
            <div class="fin-card">
              <div class="fin-card-top">
                <div class="fin-card-brand">
                  <div class="fin-emv-chip" aria-hidden="true"></div>
                  <span class="fin-contactless" aria-hidden="true">${NFC_SVG}</span>
                  <span class="fin-card-label">Total Saldo</span>
                </div>
                <div class="fin-month-bar">
                  <button class="fin-month-nav" onclick="changeMonth(-1)" title="Bulan Sebelumnya">${ICONS.chevronLeft}</button>
                  <label class="fin-month-pill">${label}
                    <input type="month" value="${m}" onchange="pickMonth(this)">
                  </label>
                  <button class="fin-month-nav" onclick="changeMonth(1)" ${m >= thisMonth ? 'disabled' : ''} title="Bulan Berikutnya">${ICONS.chevronRight}</button>
                </div>
              </div>

              <div class="cc-mid">
                ${m !== thisMonth ? `<div style="font-size:10.5px;color:rgba(255,255,255,0.75);margin-bottom:2px">Periode lampau · <a href="#" onclick="S.month='${thisMonth}';render();return false" style="color:#fff;text-decoration:underline">Bulan ini</a></div>` : ''}
                <div class="fin-balance-num">${rp(total)}</div>
                ${savTotalVal > 0 ? `
                  <div class="fin-sav-tag" onclick="S.tab='sav';render()" title="Buka Tabungan">
                    <span class="fin-sav-ic">${ICONS.sav}</span>
                    <span>Tabungan: <b>${rp(savTotalVal)}</b></span>
                    <span class="fin-sav-arrow">${ICONS.chevronRight}</span>
                  </div>
                ` : ''}
              </div>

              <div class="fin-flows-row">
                <div class="fin-flow-col in-col">
                  <span class="fin-flow-lbl">Pemasukan</span>
                  <b class="fin-flow-val">+${rp(inc)}</b>
                </div>
                <div class="fin-flow-divider"></div>
                <div class="fin-flow-col out-col">
                  <span class="fin-flow-lbl">Pengeluaran</span>
                  <b class="fin-flow-val">-${rp(exp)}</b>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${S.acc.map((a, idx) => accountCreditCardHtml(a, idx, accFlow[a.id], getDeckPosAttr(idx + 1, homeActive, totalSlides))).join('')}
      </div>

      ${totalSlides > 1 ? `
        <div class="deck-controls">
          <button type="button" class="deck-nav-btn" onclick="tossDeckCard('homeCardDeck', -1)" aria-label="Kartu sebelumnya">${ICONS.chevronLeft}</button>
          <div class="deck-dots" id="homeCardDots">
            ${Array.from({ length: totalSlides }, (_, idx) => `<button type="button" class="carousel-dot ${idx === homeActive ? 'active' : ''}" onclick="jumpDeckTo('homeCardDeck', ${idx})" aria-label="Kartu ${idx + 1}"></button>`).join('')}
          </div>
          <button type="button" class="deck-nav-btn" onclick="tossDeckCard('homeCardDeck', 1)" aria-label="Kartu berikutnya">${ICONS.chevronRight}</button>
        </div>
        <div class="deck-hint">Geser kartu untuk ganti rekening</div>
      ` : ''}
    </div>

    <!-- Quick Action Dock -->
    <div class="qa-dock">
      <button type="button" class="qa-btn qa-primary" onclick="goAdd('trx')">
        <span class="qa-badge">${ICONS.plus}</span>
        <span>Catat</span>
      </button>
      <button type="button" class="qa-btn" onclick="openTransfer()">
        <span class="qa-badge">${ICONS.transfer}</span>
        <span>Transfer</span>
      </button>
      <button type="button" class="qa-btn" onclick="S.tab='trx';render()">
        <span class="qa-badge">${ICONS.trx}</span>
        <span>Riwayat</span>
      </button>
      <button type="button" class="qa-btn" onclick="S.tab='sav';render()">
        <span class="qa-badge">${ICONS.sav}</span>
        <span>Tabungan</span>
      </button>
    </div>

    ${onboardCard()}

    <!-- Financial Summary Card -->
    <div class="card summary-card">
      <div class="summary-header">
        <b class="summary-title">Ringkasan Bulan Ini</b>
        <span class="summary-badge ${cashflow >= 0 ? 'badge-in' : 'badge-out'}">
          ${cashflow >= 0 ? '+ ' + rp(cashflow) : '- ' + rp(Math.abs(cashflow))}
        </span>
      </div>
      
      <div class="summary-metrics">
        <div class="metric-item">
          <span class="metric-label">Rata-rata Harian</span>
          <span class="metric-val num">${rp(dailyAvg)}</span>
          <span class="metric-sub">${dayNum} hari berjalan</span>
        </div>
        <div class="metric-item metric-divider">
          <span class="metric-label">Batas Aman Likuid</span>
          <span class="metric-val num">${rp(Math.round(total / Math.max(1, daysLeft)))}<small>/hari</small></span>
          <span class="metric-sub">${daysLeft} hari tersisa</span>
        </div>
      </div>

      ${diffBadge ? `<div class="summary-compare">${diffBadge}</div>` : ''}
    </div>

    ${upcomingRemindersHtml(thisMonth)}
      </div><!-- /.home-col-main -->

      <div class="home-col-side">
    <div class="section-head" style="margin-top:0">
      <h2>Arus Kas 6 Bulan</h2>
      <button class="ghost-link" onclick="S.tab='trx';render()">Detail ›</button>
    </div>
    <div class="card chart-card" style="cursor:pointer" onclick="S.tab='trx';render()">
      <div class="cols cols-grid">
        ${data.map(d => {
          const shortMo = new Date(d[0] + '-02').toLocaleDateString('id-ID', { month: 'short' });
          const isCurMo = d[0] === m;
          return `<div class="${isCurMo ? 'col-active' : ''}">
            <div class="bar-group">
              <span class="bar-in" style="height:${Math.max(5, d[1] / max * 78)}px" title="Masuk: ${rp(d[1])}"></span>
              <span class="bar-out" style="height:${Math.max(5, d[2] / max * 78)}px" title="Keluar: ${rp(d[2])}"></span>
            </div>
            <div class="col-lbl">${shortMo}</div>
          </div>`;
        }).join('')}
      </div>
      <div class="chart-legend">
        <span><i class="legend-dot in"></i>Pemasukan</span>
        <span><i class="legend-dot out"></i>Pengeluaran</span>
      </div>
    </div>

    <div class="section-head">
      <h2>Alokasi Belanja</h2>
      <span class="mute" style="font-size:12px">${label}</span>
    </div>
    <div class="card">
      ${cats.length ? (() => {
        const colors = ['#2563eb', '#8b5cf6', '#059669', '#f43f5e', '#f59e0b', '#06b6d4', '#d946ef', '#64748b'];
        let acc0 = 0; const stops = cats.map(([, n], i) => { const p0 = acc0, p1 = acc0 + n / exp * 100; acc0 = p1; return `${colors[i % colors.length]} ${p0}% ${p1}%`; }).join(', ');
        return `
        <div class="cat-donut-wrap">
          <div class="cat-donut-ring" style="background:conic-gradient(${stops})">
            <div class="cat-donut-hole">
              <span class="mute" style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em">Total</span>
              <b class="num" style="font-size:13px">${rp(exp)}</b>
            </div>
          </div>
        </div>
        <div class="cat-breakdown-list">
        ${cats.map(([k, n], i) => {
          const pctVal = Math.round(n / exp * 100);
          return `<div class="cat-break-item">
            <div class="row" style="font-size:13px;gap:8px">
              <span style="display:inline-flex;align-items:center;gap:8px;min-width:0">
                <span class="cat-row-ic" style="color:${colors[i % colors.length]}">${catIcon(k)}</span>
                <b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(k)}</b>
              </span>
              <span class="num" style="white-space:nowrap;font-weight:700">${rp(n)} <span class="cat-pct-pill">${pctVal}%</span></span>
            </div>
            <div class="bar bar-slim"><i style="width:${n / exp * 100}%;background:${colors[i % colors.length]}"></i></div>
          </div>`;
        }).join('')}
        </div>`;
      })() : '<div class="mute" style="text-align:center;padding:20px 0">Belum ada pengeluaran pada bulan ini.</div>'}
    </div>

    ${S.bud.length ? `
    <h2>
      <span>Anggaran & Budget (${label})</span>
      <span class="mute" style="font-size:11.5px">Sisa ${daysLeft} hari</span>
    </h2>
    <div class="card">
      ${S.bud.map(b => {
        const spent = cat[b.category] || 0, pct = Math.min(100, spent / b.monthly_limit * 100), over = spent > b.monthly_limit;
        const remaining = Math.max(0, b.monthly_limit - spent);
        const dailySafe = Math.round(remaining / daysLeft);
        return `<div style="margin-bottom:14px;cursor:pointer" onclick="editRow('budgets','${b.id}')">
          <div class="row">
            <b>${esc(b.category)}</b>
            <span class="${over ? 'out' : ''}" style="font-weight:600;font-size:13px">
              ${rp(spent)} / <span class="mute">${rp(b.monthly_limit)}</span>
            </span>
          </div>
          <div class="bar"><i style="width:${pct}%;background:${over ? 'var(--out)' : pct > 80 ? 'var(--warn)' : 'var(--main)'}"></i></div>
          <div class="row mute" style="font-size:11.5px">
            <span>${over ? '<b class="out">Overbudget ' + rp(spent - b.monthly_limit) + '</b>' : 'Sisa budget ' + rp(remaining)}</span>
            <span>${!over && m === thisMonth ? 'Batas aman: <b>' + rp(dailySafe) + '/hari</b>' : ''}</span>
          </div>
        </div>`;
      }).join('')}
    </div>` : ''}

    <div class="section-head">
      <h2>Laporan & Ekspor</h2>
      <label class="inline-month-pill" title="Pilih periode laporan">
        <span>${label}</span>
        <input id="x_m" type="month" value="${m}" onchange="S.month=this.value;render()">
      </label>
    </div>
    <div class="card export-card">
      <div class="export-grid">
        <button type="button" class="export-tile export-tile-primary" onclick="exportXlsx()">
          <span class="export-ic">${ICONS.catBill}</span>
          <span>Unduh Excel</span>
        </button>
        <button type="button" class="export-tile" onclick="printMonthlyReport(v('x_m'))">
          <span class="export-ic">${ICONS.print}</span>
          <span>Cetak PDF</span>
        </button>
        <label for="impFile" class="export-tile">
          <span class="export-ic">${ICONS.copy}</span>
          <span>Impor CSV</span>
        </label>
        <button type="button" class="export-tile" onclick="downloadSampleCsv()">
          <span class="export-ic">${ICONS.arrowDown}</span>
          <span>Template CSV</span>
        </button>
      </div>
      <input id="impFile" type="file" accept=".csv,text/csv" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;opacity:0" onchange="if(this.files && this.files[0]) { importCsv(this.files[0]); this.value = ''; }">
      <div id="impStatus"></div>
    </div>
      </div><!-- /.home-col-side -->
    </div><!-- /.home-grid -->
  </div>`;
}

// ====== VIEW: TRANSAKSI DENGAN GROUPING TANGGAL & SUB-TOTAL ======
let txFilter: { q: string; cat: string; from: string; to: string } = { q: '', cat: '', from: '', to: '' };
let txTypeFilter: 'all' | 'income' | 'expense' = 'all';
let searchTimeout: any;
function setTxFilter(k: 'q' | 'cat' | 'from' | 'to', val: string) { txFilter[k] = val; render(); }
function handleSearch(val: string) { clearTimeout(searchTimeout); searchTimeout = setTimeout(() => { setTxFilter('q', val); }, 200); }
function clearSearchInput() {
  txFilter.q = '';
  const el = document.getElementById('txq') as HTMLInputElement | null;
  if (el) el.value = '';
  render();
}
function clearTxFilter() { txFilter = { q: '', cat: '', from: '', to: '' }; txTypeFilter = 'all'; render(); }
function setTxPreset(preset: 'all' | 'today' | '7d' | 'month') {
  const t = today();
  if (preset === 'today') {
    txFilter.from = t;
    txFilter.to = t;
  } else if (preset === '7d') {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    txFilter.from = ym(d) + '-' + String(d.getDate()).padStart(2, '0');
    txFilter.to = t;
  } else if (preset === 'month') {
    txFilter.from = S.month + '-01';
    txFilter.to = S.month + '-31';
  } else {
    txFilter.from = '';
    txFilter.to = '';
  }
  render();
}
function setTxTypeFilter(type: 'all' | 'income' | 'expense') {
  txTypeFilter = type;
  render();
}

function trx() {
  if (!S.acc.length) return `<h1>Transaksi</h1><div class="card" style="text-align:center;padding:30px">Belum ada rekening terdaftar. Tambahkan rekening terlebih dahulu lewat tombol <b>+</b> di bawah.</div>`;
  const cats = [...new Set(S.tx.map(t => t.category || 'Lainnya'))].sort();
  let list = S.tx;
  const f = txFilter;
  if (f.q) { const q = f.q.toLowerCase(); list = list.filter(t => (t.category || '').toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q) || accName(t.account_id).toLowerCase().includes(q)); }
  if (f.cat) list = list.filter(t => (t.category || 'Lainnya') === f.cat);
  if (f.from) list = list.filter(t => t.date >= f.from);
  if (f.to) list = list.filter(t => t.date <= f.to);
  if (txTypeFilter !== 'all') list = list.filter(t => t.type === txTypeFilter);
  const active = f.q || f.cat || f.from || f.to || txTypeFilter !== 'all';
  
  const filInc = sum(list, 'income'), filExp = sum(list, 'expense');

  // Group by date
  const groups: Record<string, typeof S.tx> = {};
  list.slice(0, active ? 300 : 80).forEach(t => {
    if (!groups[t.date]) groups[t.date] = [];
    groups[t.date].push(t);
  });

  const hasAdvFilter = Boolean(f.cat || f.from || f.to);

  return `<h1>Riwayat Transaksi</h1>
  <div class="card">
    <div class="search-wrap">
      <span class="search-ic">${ICONS.search}</span>
      <input id="txq" placeholder="Cari transaksi, merchant, catatan..." value="${esc(f.q)}" oninput="handleSearch(this.value)" style="padding-right:34px;margin:0">
      ${f.q ? `<button type="button" class="ghost" style="position:absolute;right:4px;top:50%;transform:translateY(-50%);padding:4px 8px;display:flex;align-items:center;color:var(--mute)" onclick="clearSearchInput()" title="Hapus pencarian"><span style="width:14px;height:14px;display:flex">${ICONS.close}</span></button>` : ''}
    </div>
    
    <div class="chips-scroll" style="margin-top:10px;gap:6px">
      <span class="cat-chip ${!f.from && !f.to ? 'active' : ''}" onclick="setTxPreset('all')">Semua Waktu</span>
      <span class="cat-chip ${f.from === today() && f.to === today() ? 'active' : ''}" onclick="setTxPreset('today')">Hari Ini</span>
      <span class="cat-chip ${f.from && f.from.startsWith(S.month) ? 'active' : ''}" onclick="setTxPreset('month')">Bulan Ini</span>
      <span class="cat-chip ${txTypeFilter === 'income' ? 'active' : ''}" onclick="setTxTypeFilter(txTypeFilter==='income'?'all':'income')">Pemasukan</span>
      <span class="cat-chip ${txTypeFilter === 'expense' ? 'active' : ''}" onclick="setTxTypeFilter(txTypeFilter==='expense'?'all':'expense')">Pengeluaran</span>
    </div>

    <details class="filter-advanced" ${hasAdvFilter ? 'open' : ''}>
      <summary>
        <span>Filter Kategori & Tanggal ${hasAdvFilter ? '<span class="filter-dot" title="Filter aktif"></span>' : ''}</span>
        <span class="mute" style="font-size:11px">${hasAdvFilter ? 'Aktif' : 'Buka ▾'}</span>
      </summary>
      <div style="margin-top:8px">
        <select onchange="setTxFilter('cat', this.value)" style="margin:0">
          <option value="">Semua Kategori</option>
          ${cats.map(c => `<option value="${esc(c)}" ${f.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <div class="row" style="margin-top:6px">
          <input type="date" value="${f.from}" onchange="setTxFilter('from', this.value)" style="margin:0" title="Dari tanggal">
          <input type="date" value="${f.to}" onchange="setTxFilter('to', this.value)" style="margin:0" title="Sampai tanggal">
        </div>
      </div>
    </details>
    ${active ? `
      <div class="row mute" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12px">
        <span>Masuk: <b class="in">${rp(filInc)}</b></span>
        <span>Keluar: <b class="out">${rp(filExp)}</b></span>
        <button class="ghost" style="padding:2px 6px;font-size:11px" onclick="clearTxFilter()">Reset</button>
      </div>
    ` : ''}
  </div>

  ${Object.keys(groups).length ? Object.entries(groups).map(([date, items]) => {
    const dayInc = sum(items, 'income'), dayExp = sum(items, 'expense');
    const dObj = new Date(date + 'T00:00:00');
    const dayLabel = date === today() ? 'Hari Ini' : dObj.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
    return `
      <div class="tx-group-card">
        <div class="tx-group-header">
          <div style="display:flex;align-items:center;gap:8px;min-width:0">
            <span>${dayLabel} <span class="mute" style="font-size:10.5px;font-weight:500">· ${date}</span></span>
            <button type="button" class="tx-receipt-btn" onclick="openDailyReceipt('${date}')" title="Lihat struk harian">${ICONS.catBill} <span>Struk</span></button>
          </div>
          <span style="display:flex;gap:8px;flex-shrink:0">
            ${dayInc ? `<span class="in" style="font-weight:700">+${rp(dayInc)}</span>` : ''}
            ${dayExp ? `<span class="out" style="font-weight:700">-${rp(dayExp)}</span>` : ''}
          </span>
        </div>
        ${items.map(t => `
          <div class="tx-row">
            <div class="txitem" style="cursor:pointer;flex:1" onclick="openTxDetail('${t.id}')">
              <div class="icon ${t.type === 'income' ? 'tx-in' : 'tx-out'}">${catIcon(t.category)}</div>
              <div>
                <div class="tx-title-line">
                  <b style="font-size:14px;color:var(--ink)">${esc(t.category || 'Lainnya')}</b>
                  ${t.note ? `<span class="mute" style="font-weight:500"> · ${esc(t.note)}</span>` : ''}
                </div>
                <div class="mute" style="font-size:11.5px;margin-top:2px">
                  <span style="font-weight:600;color:var(--ink-secondary)">${esc(accName(t.account_id))}</span>
                </div>
              </div>
            </div>
            <div class="tx-right-col">
              <b class="${t.type === 'income' ? 'in' : 'out'} num" style="font-size:14.5px;letter-spacing:-0.01em;cursor:pointer" onclick="openTxDetail('${t.id}')">${t.type === 'income' ? '+' : '-'}${rp(t.amount)}</b>
              <button type="button" class="tx-del-btn" onclick="event.stopPropagation();del('transactions','${t.id}')" title="Hapus transaksi" aria-label="Hapus transaksi">${ICONS.trash}</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }).join('') : '<div class="card mute" style="text-align:center;padding:32px">Tidak ada transaksi ditemukan.</div>'}

  ${S.rec.length ? `
    <h2>
      <span>Transaksi Rutin Terjadwal</span>
      <span class="mute" style="font-weight:500;cursor:pointer" onclick="goAdd('recurring')">+ Tambah</span>
    </h2>
    ${S.rec.map(r => `
      <div class="card row" style="cursor:pointer" onclick="editRow('recurring','${r.id}')">
        <div>
          <b>${esc(r.name)}</b> <span class="mute">· Jatuh tempo tgl ${r.day_of_month}</span>
          <div class="mute">${esc(accName(r.account_id))}${r.category ? ' · ' + esc(r.category) : ''}</div>
        </div>
        <div style="text-align:right">
          <b class="${r.type === 'income' ? 'in' : 'out'}">${r.type === 'income' ? '+' : '-'}${rp(r.amount)}</b>
        </div>
      </div>
    `).join('')}
  ` : ''}`;
}

function closeReceiptModal() {
  const m = document.getElementById('duitkuReceiptModal');
  if (m) m.remove();
}

function buildReceiptBarcode(seed: string): { barsHtml: string; serial: string } {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const widths = [1.5, 2.5, 1, 3, 2, 1, 2.5, 1.5];
  let bars = '';
  for (let i = 0; i < 42; i++) {
    const bit = Math.abs((h >> (i % 24)) + i * 7) % widths.length;
    bars += `<i style="width:${widths[bit]}px"></i>`;
  }
  const cleanDate = seed.replace(/[^0-9]/g, '').slice(0, 8).padEnd(8, '0');
  const tail = String(Math.abs(h) % 9000 + 1000);
  return {
    barsHtml: bars,
    serial: `${cleanDate.slice(0, 4)} ${cleanDate.slice(4, 8)} ${tail}`
  };
}

function buildDailyReceiptPlainText(dateStr: string): string {
  const items = S.tx.filter(t => t.date === dateStr);
  const inc = sum(items, 'income'), exp = sum(items, 'expense'), net = inc - exp;
  const dObj = new Date(dateStr + 'T00:00:00');
  const tgl = dObj.toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const uname = ((CURRENT_USER && CURRENT_USER.user_metadata && CURRENT_USER.user_metadata.username) || 'PENGGUNA').toUpperCase();
  const noStruk = `STRK-${dateStr.replace(/-/g, '')}-${String(items.length).padStart(2, '0')}`;

  const lines: string[] = [
    '        ** DUITKU **',
    '   CATATAN KEUANGAN PRIBADI',
    '================================',
    `TGL   : ${tgl}`,
    `NO.   : ${noStruk}`,
    `USER  : ${uname}`,
    '--------------------------------'
  ];

  items.forEach((t, idx) => {
    const title = (t.category || 'LAINNYA').toUpperCase();
    const sign = t.type === 'income' ? '+' : '-';
    lines.push(`${idx + 1}. ${title}`);
    lines.push(`   [${accName(t.account_id)}]${t.note ? ' ' + t.note : ''}`);
    lines.push(`   ${sign}${rp(t.amount)}`);
  });

  lines.push('--------------------------------');
  lines.push(`JML ITEM     : ${items.length} TRANSAKSI`);
  if (inc > 0) lines.push(`TOTAL MASUK  : +${rp(inc)}`);
  if (exp > 0) lines.push(`TOTAL KELUAR : -${rp(exp)}`);
  lines.push('================================');
  lines.push(`ARUS KAS NET : ${net >= 0 ? '+' : '-'}${rp(Math.abs(net))}`);
  lines.push('================================');
  lines.push('  TERIMA KASIH TELAH MENCATAT');
  lines.push('  KEUANGAN ANDA BERSAMA DUITKU');
  return lines.join('\n');
}

async function copyDailyReceiptText(dateStr: string) {
  const text = buildDailyReceiptPlainText(dateStr);
  try {
    await navigator.clipboard.writeText(text);
    toast('Teks struk berhasil disalin!', 'success');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('Teks struk berhasil disalin!', 'success');
  }
}

function openDailyReceipt(dateStr: string) {
  const items = S.tx.filter(t => t.date === dateStr);
  if (!items.length) return toast('Tidak ada transaksi pada tanggal ini.', 'info');

  closeReceiptModal();
  const inc = sum(items, 'income'), exp = sum(items, 'expense'), net = inc - exp;
  const dObj = new Date(dateStr + 'T00:00:00');
  const tglFull = dObj.toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const uname = ((CURRENT_USER && CURRENT_USER.user_metadata && CURRENT_USER.user_metadata.username) || 'PENGGUNA').toUpperCase();
  const noStruk = `STRK-${dateStr.replace(/-/g, '')}-${String(items.length).padStart(2, '0')}`;
  const usedAccs = [...new Set(items.map(t => accName(t.account_id)))].join(', ');
  const { barsHtml, serial } = buildReceiptBarcode(noStruk + '-' + exp + '-' + inc);

  const modal = document.createElement('div');
  modal.id = 'duitkuReceiptModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', `Struk Transaksi ${tglFull}`);
  modal.innerHTML = `
    <div class="receipt-backdrop" onclick="closeReceiptModal()"></div>
    <div class="receipt-stage">
      <div class="thermal-paper-scroll">
        <div class="thermal-paper">
          <div class="rcpt-center">
            <div class="rcpt-brand">DUITKU</div>
            <div class="rcpt-sub">CATATAN KEUANGAN PRIBADI</div>
          </div>

          <div class="rcpt-sep-double"></div>

          <div class="rcpt-meta">
            <div class="rcpt-meta-row"><span>TANGGAL</span><span>${esc(tglFull)}</span></div>
            <div class="rcpt-meta-row"><span>NO. STRUK</span><span>${esc(noStruk)}</span></div>
            <div class="rcpt-meta-row"><span>KASIR/USER</span><span>${esc(uname)}</span></div>
            <div class="rcpt-meta-row"><span>STATUS</span><span>TERCATAT / LUNAS</span></div>
          </div>

          <div class="rcpt-sep-dash"></div>

          <div class="rcpt-items">
            ${items.map((t, idx) => `
              <div>
                <div class="rcpt-item-top">
                  <span class="rcpt-item-name">${idx + 1}. ${esc((t.category || 'LAINNYA').toUpperCase())}</span>
                  <span class="rcpt-item-amt ${t.type === 'income' ? 'in' : 'out'}">${t.type === 'income' ? '+' : '-'}${rp(t.amount)}</span>
                </div>
                <div class="rcpt-item-sub">
                  <span>[${esc(accName(t.account_id))}]${t.note ? ' ' + esc(t.note) : ''}</span>
                  <span>${t.type === 'income' ? 'CR' : 'DB'}</span>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="rcpt-sep-dash"></div>

          <div class="rcpt-total-row"><span>JML ITEM</span><span>${items.length} TRANSAKSI</span></div>
          ${inc > 0 ? `<div class="rcpt-total-row"><span>TOTAL MASUK</span><span style="color:#047857;font-weight:700">+${rp(inc)}</span></div>` : ''}
          ${exp > 0 ? `<div class="rcpt-total-row"><span>TOTAL KELUAR</span><span style="font-weight:700">-${rp(exp)}</span></div>` : ''}

          <div class="rcpt-sep-double"></div>

          <div class="rcpt-grand">
            <span>ARUS KAS NET</span>
            <span style="color:${net >= 0 ? '#047857' : '#be123c'}">${net >= 0 ? '+' : '-'}${rp(Math.abs(net))}</span>
          </div>

          <div class="rcpt-meta" style="margin-top:6px">
            <div class="rcpt-meta-row"><span>METODE/AKUN</span><span style="text-align:right">${esc(usedAccs)}</span></div>
          </div>

          <div class="rcpt-barcode-wrap">
            <div class="rcpt-barcode" aria-hidden="true">${barsHtml}</div>
            <div class="rcpt-barcode-num">${serial}</div>
          </div>

          <div class="rcpt-foot">
            TERIMA KASIH TELAH MENCATAT<br>
            KEUANGAN ANDA BERSAMA DUITKU<br>
            --- SIMPAN SEBAGAI BUKTI ---
          </div>
        </div>
      </div>

      <div class="receipt-actions no-print">
        <button type="button" class="rcpt-btn-sec" onclick="copyDailyReceiptText('${dateStr}')">
          <span style="width:14px;height:14px;display:flex">${ICONS.copy}</span>
          <span>Salin Teks</span>
        </button>
        <button type="button" onclick="window.print()">
          <span style="width:14px;height:14px;display:flex">${ICONS.print}</span>
          <span>Cetak / PDF</span>
        </button>
        <button type="button" class="rcpt-btn-close" onclick="closeReceiptModal()" aria-label="Tutup struk">
          <span style="width:16px;height:16px;display:flex">${ICONS.close}</span>
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// ====== VIEW: REKENING & DOMPET DIGITAL ======
function accs() {
  const { accFlow } = aggregateMonthStats(S.month);
  const totalAll = S.acc.reduce((s, a) => s + accBal(a), 0);
  const accCount = S.acc.length;
  const accActive = accCount ? ((DECK_STATE.accsCardDeck || 0) % accCount + accCount) % accCount : 0;
  DECK_STATE.accsCardDeck = accActive;

  return `<div class="row" style="margin:14px 0 12px">
    <div>
      <h1 style="margin:0;padding:0">Rekening & Dompet</h1>
      <div class="mute" style="font-size:12px">Total likuiditas: <b style="color:var(--ink)">${rp(totalAll)}</b> · ${accCount} kartu</div>
    </div>
  </div>
  <div style="display:flex;gap:8px;margin-bottom:14px">
    <button style="flex:1" onclick="goAdd('accs')">+ Tambah Rekening</button>
    <button class="outline" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px" onclick="openTransfer()"><span style="width:15px;height:15px;display:flex">${ICONS.transfer}</span> Transfer Saldo</button>
  </div>

  ${accCount ? `
    <div class="accs-grid">
      <div>
        <div class="card-deck-wrap">
          <div class="card-deck-stage ${accCount === 1 ? 'single-card' : ''}" id="accsCardDeck" data-dots="accsCardDots">
            ${S.acc.map((a, idx) => accountCreditCardHtml(a, idx, accFlow[a.id], getDeckPosAttr(idx, accActive, accCount))).join('')}
          </div>
          ${accCount > 1 ? `
            <div class="deck-controls">
              <button type="button" class="deck-nav-btn" onclick="tossDeckCard('accsCardDeck', -1)" aria-label="Kartu sebelumnya">${ICONS.chevronLeft}</button>
              <div class="deck-dots" id="accsCardDots">
                ${S.acc.map((_, idx) => `<button type="button" class="carousel-dot ${idx === accActive ? 'active' : ''}" onclick="jumpDeckTo('accsCardDeck', ${idx})" aria-label="Kartu ${idx + 1}"></button>`).join('')}
              </div>
              <button type="button" class="deck-nav-btn" onclick="tossDeckCard('accsCardDeck', 1)" aria-label="Kartu berikutnya">${ICONS.chevronRight}</button>
            </div>
            <div class="deck-hint">Geser atau lempar kartu ke kiri/kanan</div>
          ` : ''}
        </div>
      </div>

      <div>
        <h2 style="margin-top:0">Daftar Rekening</h2>
        <div class="acc-list-card">
          ${S.acc.map((a, idx) => {
            const st = getAccountCardStyle(a, idx);
            return `<div class="acc-list-row">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;cursor:pointer" onclick="jumpDeckTo('accsCardDeck', ${idx})">
                <span class="acc-swatch-dot" style="background:${st.dot}"></span>
                <div style="min-width:0">
                  <b style="font-size:14px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.name)}</b>
                  <span class="mute" style="font-size:11.5px">${getAccountTypeLabel(a.name)} · ${getCardDigits(a.id, idx)}</span>
                </div>
              </div>
              <div style="text-align:right;flex-shrink:0">
                <b class="num" style="font-size:14.5px;display:block">${rp(accBal(a))}</b>
                <div style="display:flex;gap:4px;justify-content:flex-end;margin-top:2px">
                  <button class="ghost" style="padding:2px 6px;font-size:11px" onclick="filterByAcc('${a.id}')">Mutasi</button>
                  <button class="ghost" style="padding:2px 6px;font-size:11px" onclick="editRow('accounts','${a.id}')">Edit</button>
                  <button class="ghost danger" style="padding:2px 6px;font-size:11px" onclick="del('accounts','${a.id}')">Hapus</button>
                </div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  ` : '<div class="card mute" style="text-align:center;padding:32px">Belum ada rekening. Tekan tombol di atas untuk membuat kartu rekening pertama Anda.</div>'}`;
}

function filterByAcc(accId: string) {
  const acc = S.acc.find(a => a.id === accId);
  if (acc) {
    txFilter = { q: acc.name, cat: '', from: '', to: '' };
    S.tab = 'trx';
    render();
  }
}

// ====== VIEW: CICILAN (INSTALLMENTS) ======
let instFilter: 'active' | 'done' = 'active'; // 'active' | 'done'
function setInstFilter(f: 'active' | 'done') { instFilter = f; render(); }

function inst() {
  const activeList = S.inst.filter(i => i.paid_months < i.total_months);
  const doneList = S.inst.filter(i => i.paid_months >= i.total_months);
  const currentList = instFilter === 'active' ? activeList : doneList;

  const totRemaining = activeList.reduce((s, i) => s + (i.total_months - i.paid_months) * i.monthly_amount, 0);
  const totMonthly = activeList.reduce((s, i) => s + +i.monthly_amount, 0);

  const listHtml = currentList.map(i => {
    const left = i.total_months - i.paid_months, pct = Math.min(100, i.paid_months / i.total_months * 100);
    // Estimasi tgl lunas
    const estDate = new Date();
    estDate.setMonth(estDate.getMonth() + left);
    const estLabel = estDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    return `<div class="card">
      <div class="row" style="cursor:pointer" onclick="editRow('installments','${i.id}')">
        <div>
          <b style="font-size:15.5px">${esc(i.name)}</b>
          <div class="mute">${esc(accName(i.account_id))}</div>
        </div>
        <div style="text-align:right">
          <b class="out" style="font-size:15.5px">${rp(i.monthly_amount)}</b>
          <div class="mute" style="font-size:11px">/bulan</div>
        </div>
      </div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="row mute" style="font-size:12px">
        <span>${i.paid_months} / ${i.total_months} bulan (${Math.round(pct)}%)</span>
        <b style="color:var(--ink)">${left > 0 ? left + ' bulan lagi' : '<span class="badge in">Lunas</span>'}</b>
      </div>
      <div class="row mute" style="margin-top:6px;font-size:11.5px">
        <span>Sisa: <b>${rp(left * i.monthly_amount)}</b></span>
        ${left > 0 ? `<span>Est. Lunas: <b>${estLabel}</b></span>` : ''}
      </div>
      <div class="row" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)">
        ${left > 0 ? `<button onclick="pay('${i.id}')">Bayar Bulan Ini</button>` : '<span class="summary-badge badge-in">Lunas</span>'}
        <div style="display:flex;gap:4px">
          <button class="ghost" onclick="editRow('installments','${i.id}')">Edit</button>
          <button class="ghost danger" onclick="del('installments','${i.id}')">Hapus</button>
        </div>
      </div>
    </div>`;
  }).join('') || `<div class="card empty-state">
    <div class="empty-ic">${ICONS.inst}</div>
    <b>${instFilter === 'active' ? 'Belum ada cicilan aktif' : 'Belum ada cicilan lunas'}</b>
    <div class="mute" style="margin:4px 0 14px">${instFilter === 'active' ? 'Catat cicilan atau kredit bulanan agar arus kas selalu terpantau.' : 'Cicilan yang sudah selesai dibayar akan tampil di sini.'}</div>
    ${instFilter === 'active' ? `<button onclick="goAdd('inst')">+ Tambah Cicilan</button>` : ''}
  </div>`;

  return `<div class="row" style="margin:14px 0 12px">
    <h1 style="margin:0;padding:0">Cicilan & Pinjaman</h1>
    <button type="button" class="outline" style="padding:7px 12px;font-size:12px;border-radius:999px" onclick="goAdd('inst')">+ Cicilan</button>
  </div>
  <div class="card summary-banner summary-banner-out">
    <div class="row">
      <div>
        <div class="mute">Total Sisa Cicilan</div>
        <div class="big out num" style="font-size:24px;margin-top:2px">${rp(totRemaining)}</div>
      </div>
      <div style="text-align:right">
        <div class="mute">Beban Bulanan</div>
        <b class="num" style="font-size:16px">${rp(totMonthly)}</b>
      </div>
    </div>
  </div>

  <div class="segTabs" style="margin-bottom:12px">
    <button class="${instFilter === 'active' ? 'on' : ''}" onclick="setInstFilter('active')">Cicilan Berjalan (${activeList.length})</button>
    <button class="${instFilter === 'done' ? 'on' : ''}" onclick="setInstFilter('done')">Sudah Lunas (${doneList.length})</button>
  </div>

  <div class="${currentList.length ? 'cards-grid' : ''}">${listHtml}</div>`;
}

// ====== VIEW: TABUNGAN & IMPIAN ======
function sav() {
  const list = S.sav.map(x => {
    const b = savBal(x), pct = x.target ? Math.max(0, Math.min(100, b / x.target * 100)) : 0;
    const remaining = x.target ? Math.max(0, x.target - b) : 0;

    return `<div class="card">
      <div class="row">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          <div class="cat-row-ic" style="width:36px;height:36px;border-radius:11px;color:var(--main)">${ICONS.sav}</div>
          <div style="min-width:0">
            <b style="font-size:15.5px;display:block;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" onclick="editRow('savings','${x.id}')">${esc(x.name)}</b>
            ${x.target ? `<span class="mute" style="font-size:11.5px">Target ${rp(x.target)}</span>` : '<span class="mute" style="font-size:11.5px">Tabungan fleksibel</span>'}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:2px;flex-shrink:0">
          <button class="ghost" style="padding:6px 9px;font-size:12px" onclick="editRow('savings','${x.id}')">Edit</button>
          <button class="tx-del-btn" onclick="del('savings','${x.id}')" title="Hapus tabungan" aria-label="Hapus tabungan">${ICONS.trash}</button>
        </div>
      </div>
      <div class="row" style="align-items:baseline;margin:10px 0 4px">
        <div class="big num" style="font-size:24px">${rp(b)}</div>
        ${x.target ? `<span class="cat-pct-pill" style="font-size:11.5px">${Math.round(pct)}%</span>` : ''}
      </div>
      ${x.target ? `
        <div class="bar bar-slim"><i style="width:${pct}%"></i></div>
        ${remaining > 0 ? `<div class="mute" style="font-size:11.5px;margin-top:6px">Kurang <b>${rp(remaining)}</b> lagi</div>` : '<div class="in" style="font-size:12px;font-weight:700;margin-top:6px">Target tabungan tercapai</div>'}
      ` : ''}

      <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">
        <div class="row" style="gap:8px">
          <button style="flex:1" onclick="openSavModal('${x.id}','deposit')">+ Setor Dana</button>
          ${S.acc.length ? `<button class="outline" style="flex:1" onclick="openSavModal('${x.id}','withdraw')">- Tarik Saldo</button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('') || `<div class="card empty-state">
    <div class="empty-ic">${ICONS.sav}</div>
    <b>Belum ada pos tabungan</b>
    <div class="mute" style="margin:4px 0 14px">Pisahkan dana darurat, liburan, atau target impian agar tidak tercampur saldo harian.</div>
    <button onclick="goAdd('sav')">+ Buat Tabungan Pertama</button>
  </div>`;

  return `<div class="row" style="margin:14px 0 12px">
    <h1 style="margin:0;padding:0">Pos Tabungan</h1>
    <button type="button" class="outline" style="padding:7px 12px;font-size:12px;border-radius:999px" onclick="goAdd('sav')">+ Tabungan</button>
  </div>
  <div class="card summary-banner summary-banner-main">
    <div class="row">
      <div>
        <div class="mute">Total Akumulasi Tabungan</div>
        <div class="big num" style="font-size:24px;margin-top:2px;color:var(--main)">${rp(savTotal())}</div>
      </div>
      <span class="cat-pct-pill" style="font-size:12px;padding:4px 10px">${S.sav.length} Pos</span>
    </div>
  </div>
  <div class="${S.sav.length ? 'cards-grid' : ''}">${list}</div>`;
}

// Modal Setor / Tarik Tabungan Cepat
function openSavModal(savId: string, action: string) {
  const x = S.sav.find(s => s.id === savId);
  if (!x) return;
  const isDeposit = action === 'deposit';
  const html = `
    <div class="sheet-bg" id="savModal" onclick="if(event.target===this)this.remove()">
      <div class="sheet">
        <div class="sheet-handle"></div>
        <h3>${isDeposit ? 'Setor Tabungan: ' : 'Tarik Saldo: '} ${esc(x.name)}</h3>
        <div class="mute" style="margin-bottom:8px">Saldo saat ini: <b>${rp(savBal(x))}</b></div>
        <input id="modal_sav_amt" type="text" inputmode="numeric" placeholder="Nominal (${CUR})" oninput="formatInputCurrency(this)">
        ${!isDeposit && S.acc.length ? `
          <div class="mute" style="margin:8px 0 4px">Kirimkan ke rekening:</div>
          <select id="modal_sav_acc">${accOpts()}</select>
        ` : ''}
        <button style="width:100%;margin-top:10px" onclick="execSavMove('${savId}','${action}')">${isDeposit ? 'Konfirmasi Setor' : 'Konfirmasi Tarik'}</button>
        <button class="ghost" style="width:100%;margin-top:6px" onclick="const m = document.getElementById('savModal'); if(m) m.remove();">Batal</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
  setTimeout(() => {
    const el = $('modal_sav_amt') as HTMLInputElement | null;
    if (el) { el.focus(); formatInputCurrency(el); }
  }, 50);
}

async function execSavMove(savId: string, action: string) {
  const amt = inIDR('modal_sav_amt');
  if (!(amt && amt > 0)) return alert('Isi nominal dengan benar.');
  const x = S.sav.find(s => s.id === savId);
  if (action === 'withdraw') {
    if (amt > savBal(x)) return alert('Saldo tabungan tidak mencukupi.');
  }
  const accId = $('modal_sav_acc') ? v('modal_sav_acc') : null;
  if (action === 'withdraw' && !accId) return alert('Pilih rekening tujuan.');

  const ok = await run(sb.from('saving_moves').insert({
    saving_id: savId,
    account_id: accId,
    type: action,
    amount: amt,
    date: today()
  }));

  if (ok) {
    const m = $('savModal');
    if (m) m.remove();
    load();
    showSuccessCelebration({
      title: action === 'deposit' ? 'Setoran\nBerhasil!' : 'Penarikan\nBerhasil!',
      label: action === 'deposit' ? 'SETORAN TABUNGAN' : 'PENARIKAN TABUNGAN',
      value: (action === 'deposit' ? '+' : '-') + rp(amt),
      sub: x ? x.name : 'Tabungan',
      tone: action === 'deposit' ? 'in' : 'out'
    });
  }
}

// ====== CSV IMPORT & SAMPLE DOWNLOAD ======
function downloadSampleCsv() {
  const csvContent = "Tanggal,Rekening,Tipe,Kategori,Catatan,Jumlah\n2026-11-01,BCA,expense,Makan,Makan Siang Resto,45000\n2026-11-02,BCA,income,Gaji,Gaji Bulanan,7500000\n2026-11-03,Dompet,expense,Transport,Bensin Motor,25000";
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", "template-mutasi-duitku.csv");
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.replace(/\r/g, '').split('\n').filter(l => l.trim() !== '');
  const splitLine = (line: string): string[] => {
    const out: string[] = []; let cur = '', q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else { if (c === '"') q = true; else if (c === ',' || c === ';') { out.push(cur); cur = ''; } else cur += c; }
    }
    out.push(cur); return out.map(s => s.trim());
  };
  const header = splitLine(lines[0]).map(h => h.toLowerCase());
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = splitLine(lines[i]);
    const obj: Record<string, string> = {};
    header.forEach((h, idx) => obj[h] = cells[idx] ?? '');
    rows.push(obj);
  }
  return rows;
}

async function importCsv(file: File) {
  if (!file) return;
  const box = $('impStatus');
  if (box) box.innerHTML = '<div class="mute" style="margin-top:8px">⏳ Membaca dan menganalisis mutasi CSV...</div>';
  try {
    const text = await file.text();
    const rows = parseCSV(text);
    const col = (o: Record<string, string>, names: string[]) => { for (const n of names) if (o[n] !== undefined && o[n] !== '') return o[n]; return ''; };
    const accCache: Record<string, string> = {};
    S.acc.forEach(a => accCache[a.name.toLowerCase()] = a.id);
    const toInsert: any[] = [];
    let skipped = 0;

    for (const r of rows) {
      let dateRaw = col(r, ['tanggal', 'date']), date = dateRaw;
      const dm = dateRaw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
      if (dm) { let [, d, mo, y] = dm; if (y.length === 2) y = '20' + y; date = y + '-' + mo.padStart(2, '0') + '-' + d.padStart(2, '0'); }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { skipped++; continue; }

      const accNameRaw = col(r, ['rekening', 'account']) || S.acc[0]?.name || '';
      let accId = accCache[accNameRaw.toLowerCase()];
      if (!accId && accNameRaw) {
        const { data, error } = await sb.from('accounts').insert({ name: accNameRaw, balance: 0 }).select().single();
        if (!error && data) { accId = data.id; accCache[accNameRaw.toLowerCase()] = accId; S.acc.push(data); }
      }
      if (!accId) { skipped++; continue; }

      let type = col(r, ['tipe', 'type']).toLowerCase();
      const incAmt = parseAmt(col(r, ['pemasukan', 'income'])), expAmt = parseAmt(col(r, ['pengeluaran', 'expense']));
      let amount = 0;
      if (incAmt > 0) { amount = incAmt; type = 'income'; }
      else if (expAmt > 0) { amount = expAmt; type = 'expense'; }
      else { amount = parseAmt(col(r, ['jumlah', 'amount'])); type = /masuk|income|in\b/i.test(type) ? 'income' : 'expense'; }

      if (!(amount > 0)) { skipped++; continue; }
      toInsert.push({ account_id: accId, type, amount, category: col(r, ['kategori', 'category']) || null, note: col(r, ['catatan', 'note']) || null, date });
    }

    if (toInsert.length) await run(sb.from('transactions').insert(toInsert));
    if (box) box.innerHTML = '';
    toast(`Berhasil impor ${toInsert.length} transaksi${skipped ? ` (${skipped} dilewati)` : ''}`, 'success');
    load();
  } catch (e) {
    if (box) box.innerHTML = '<div class="mute" style="margin-top:8px;color:var(--out)">Format file CSV tidak didukung atau terjadi kesalahan pembacaan.</div>';
  }
}

// ====== PENCADANGAN & PEMULIHAN PENUH (JSON BACKUP & RESTORE) ======
function exportBackupJson() {
  try {
    const backup = {
      app: 'Duitku',
      version: '2.0.0',
      exportDate: new Date().toISOString(),
      user: CURRENT_USER ? { id: CURRENT_USER.id, email: CURRENT_USER.email } : null,
      data: {
        accounts: S.acc,
        transactions: S.tx,
        installments: S.inst,
        savings: S.sav,
        saving_moves: S.mv,
        budgets: S.bud,
        recurring: S.rec,
      }
    };
    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duitku-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Cadangan data JSON berhasil diunduh!', 'success');
  } catch (err) {
    console.error('Export JSON error:', err);
    toast('Gagal mengunduh cadangan JSON', 'error');
  }
}

async function restoreBackupJson(file: File) {
  if (!file) return;
  if (!confirm('Peringatan: Pemulihan cadangan akan menyimpan data dari file JSON ke akun Duitku Anda. Lanjutkan?')) return;
  const box = $('impStatus');
  if (box) box.innerHTML = '<div class="mute" style="margin-top:8px">Membaca dan memvalidasi file cadangan JSON...</div>';
  try {
    const text = await file.text();
    const backup = JSON.parse(text);
    if (!backup || !backup.data || !Array.isArray(backup.data.accounts)) {
      throw new Error('Format file JSON tidak valid atau bukan cadangan Duitku.');
    }
    const d = backup.data;
    if (sb && CURRENT_USER) {
      if (box) box.innerHTML = '<div class="mute" style="margin-top:8px">Menyinkronkan cadangan ke server Supabase...</div>';
      if (d.accounts?.length) await sb.from('accounts').upsert(d.accounts);
      if (d.transactions?.length) await sb.from('transactions').upsert(d.transactions);
      if (d.installments?.length) await sb.from('installments').upsert(d.installments);
      if (d.savings?.length) await sb.from('savings').upsert(d.savings);
      if (d.saving_moves?.length) await sb.from('saving_moves').upsert(d.saving_moves);
      if (d.budgets?.length) await sb.from('budgets').upsert(d.budgets);
      if (d.recurring?.length) await sb.from('recurring').upsert(d.recurring);
      await load();
    } else {
      S.acc = d.accounts || [];
      S.tx = d.transactions || [];
      S.inst = d.installments || [];
      S.sav = d.savings || [];
      S.mv = d.saving_moves || [];
      S.bud = d.budgets || [];
      S.rec = d.recurring || [];
      computeBalances();
      saveToLocalCache();
      render();
    }
    if (box) box.innerHTML = '';
    toast('Data berhasil dipulihkan dari cadangan JSON!', 'success');
  } catch (err: any) {
    console.error('Restore JSON error:', err);
    if (box) box.innerHTML = `<div class="mute" style="margin-top:8px;color:var(--out)">Gagal memulihkan cadangan: ${err.message || 'File tidak valid'}</div>`;
    toast('Gagal memulihkan cadangan: ' + (err.message || 'File tidak valid'), 'error');
  }
}

// ====== EXCEL EXPORT ======
// ====== CETAK / SIMPAN LAPORAN PDF BULANAN ======
function closePrintModal() {
  const modal = document.getElementById('duitkuPrintModal');
  if (modal) modal.remove();
}

function printMonthlyReport(m?: string) {
  m = m || v('x_m') || S.month;
  const cur = S.tx.filter(t => t.date.startsWith(m!));
  const inc = sum(cur, 'income'), exp = sum(cur, 'expense'), net = inc - exp;
  const label = new Date(m + '-02').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const printDate = new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeStyle: 'short' });

  // Hapus modal lama jika sudah ada
  closePrintModal();

  const modal = document.createElement('div');
  modal.id = 'duitkuPrintModal';
  modal.innerHTML = `
    <div class="print-modal-backdrop no-print" onclick="closePrintModal()"></div>
    <div class="print-modal-container">
      <div class="print-actions-bar no-print">
        <div style="font-weight:700;font-size:14px;color:var(--ink)">Laporan Keuangan (${label})</div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="outline" onclick="openReportInNewTab()" style="padding:6px 12px;font-size:12px">Buka Tab Baru</button>
          <button style="padding:6px 14px;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:6px" onclick="window.print()"><span style="width:14px;height:14px;display:flex">${ICONS.print}</span> Cetak / Simpan PDF</button>
          <button class="ghost" onclick="closePrintModal()" style="padding:6px 10px;display:flex;align-items:center"><span style="width:16px;height:16px;display:flex">${ICONS.close}</span></button>
        </div>
      </div>

      <div class="printable-sheet">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #e2e8f0;padding-bottom:12px;margin-bottom:18px">
          <div>
            <h1 style="margin:0 0 4px;font-size:22px;color:#1e3a8a;font-weight:800">Laporan Keuangan Duitku</h1>
            <div style="color:#64748b;font-size:12.5px">Periode: <b>${label}</b> · Dicetak pada: ${printDate}</div>
          </div>
          <div style="text-align:right">
            <span style="display:inline-block;padding:4px 10px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:700;border-radius:6px">DUITKU REPORT</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:12px;margin-bottom:20px">
          <div style="padding:12px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc">
            <div style="font-size:11px;text-transform:uppercase;color:#64748b;font-weight:700;margin-bottom:4px">Total Pemasukan</div>
            <div style="font-size:17px;font-weight:700;color:#059669">${rp(inc)}</div>
          </div>
          <div style="padding:12px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc">
            <div style="font-size:11px;text-transform:uppercase;color:#64748b;font-weight:700;margin-bottom:4px">Total Pengeluaran</div>
            <div style="font-size:17px;font-weight:700;color:#dc2626">${rp(exp)}</div>
          </div>
          <div style="padding:12px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc">
            <div style="font-size:11px;text-transform:uppercase;color:#64748b;font-weight:700;margin-bottom:4px">Arus Kas Bersih (Net)</div>
            <div style="font-size:17px;font-weight:700;color:${net >= 0 ? '#059669' : '#dc2626'}">${rp(net)}</div>
          </div>
        </div>

        <h4 style="margin:16px 0 6px;font-size:13px;color:#1e293b">Rincian Saldo Rekening Saat Ini</h4>
        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:12px">
          <thead><tr style="background:#f1f5f9;color:#475569"><th style="text-align:left;padding:7px 10px;border-bottom:1px solid #cbd5e1">Nama Rekening</th><th style="text-align:right;padding:7px 10px;border-bottom:1px solid #cbd5e1">Saldo</th></tr></thead>
          <tbody>
            ${S.acc.map(a => `<tr style="border-bottom:1px solid #e2e8f0"><td style="padding:7px 10px">${esc(a.name)}</td><td style="text-align:right;padding:7px 10px"><b>${rp(accBal(a))}</b></td></tr>`).join('')}
          </tbody>
        </table>

        <h4 style="margin:20px 0 6px;font-size:13px;color:#1e293b">Daftar Transaksi Periode Ini (${cur.length} Transaksi)</h4>
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead><tr style="background:#f1f5f9;color:#475569"><th style="text-align:left;padding:7px 10px;border-bottom:1px solid #cbd5e1">Tanggal</th><th style="text-align:left;padding:7px 10px;border-bottom:1px solid #cbd5e1">Rekening</th><th style="text-align:left;padding:7px 10px;border-bottom:1px solid #cbd5e1">Kategori & Catatan</th><th style="text-align:right;padding:7px 10px;border-bottom:1px solid #cbd5e1">Nominal</th></tr></thead>
          <tbody>
            ${cur.length ? cur.map(t => `
              <tr style="border-bottom:1px solid #e2e8f0">
                <td style="padding:7px 10px;white-space:nowrap">${t.date}</td>
                <td style="padding:7px 10px">${esc(accName(t.account_id))}</td>
                <td style="padding:7px 10px"><b>${esc(t.category || '-')}</b>${t.note ? ' <span style="color:#64748b">(' + esc(t.note) + ')</span>' : ''}</td>
                <td style="text-align:right;padding:7px 10px;color:${t.type === 'income' ? '#059669' : '#dc2626'};font-weight:600;white-space:nowrap">
                  ${t.type === 'income' ? '+ ' : '- '}${rp(t.amount)}
                </td>
              </tr>
            `).join('') : '<tr><td colspan="4" style="text-align:center;padding:16px;color:#64748b">Tidak ada transaksi pada bulan ini.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  (window as any).openReportInNewTab = () => {
    const fullHtml = `<!doctype html><html><head><meta charset="utf-8"><title>Laporan Keuangan Duitku - ${label}</title><style>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:32px;color:#0f172a;max-width:820px;margin:0 auto;line-height:1.4}table{width:100%;border-collapse:collapse;font-size:12px}th,td{padding:7px 10px;border-bottom:1px solid #e2e8f0}@media print{.no-print{display:none!important}}</style></head><body><div class="no-print" style="margin-bottom:16px"><button onclick="window.print()" style="padding:8px 16px;border-radius:6px;background:#2563eb;color:#fff;border:0;cursor:pointer;font-weight:600">Cetak / Simpan PDF</button></div>` + modal.querySelector('.printable-sheet')!.innerHTML + `</body></html>`;
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
      toast('Pop-up terblokir. Anda dapat langsung mencetak dari dialog saat ini.', 'info');
    }
  };

  // Otomatis picu dialog cetak native
  setTimeout(() => {
    try {
      window.print();
    } catch(err) {
      console.warn('Auto print warning:', err);
    }
  }, 250);
}

if (typeof window !== 'undefined') {
  (window as any).printMonthlyReport = printMonthlyReport;
  (window as any).closePrintModal = closePrintModal;
}

async function exportXlsx() {
  try { await loadScript('https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js', 'ExcelJS'); } 
  catch (e) { return alert('Gagal memuat library Excel. Periksa koneksi internet Anda.'); }
  
  toast('Sedang memformat laporan Excel...', 'info');
  const m = v('x_m'), cur = RATES[CUR] ? CUR : 'IDR', cv = (n: number) => +(n * (RATES[cur] || 1)).toFixed(2);
  const fmt = cur === 'IDR' || cur === 'JPY' ? '#,##0' : '#,##0.00';
  const tx = S.tx.filter(t => !m || t.date.startsWith(m)).sort((a, b) => a.date.localeCompare(b.date));
  const inc = sum(tx, 'income'), exp = sum(tx, 'expense');
  const periode = m ? new Date(m + '-02').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : 'Semua Periode';
  
  const ExcelJSClass = (window as any).ExcelJS || (typeof ExcelJS !== 'undefined' ? ExcelJS : null);
  if (!ExcelJSClass) return alert('Library Excel belum siap.');
  const wb = new ExcelJSClass.Workbook();
  const GREEN = 'FF059669', RED = 'FFE11D48', BLUE = 'FF2563EB', DARK = 'FF0F172A', LIGHT = 'FFF8FAFC', WHITE = 'FFFFFFFF';
  const fill = (c: string) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });
  const thin = { style: 'thin', color: { argb: 'FFE2E8F0' } };
  const box = { top: thin, bottom: thin, left: thin, right: thin };

  const r = wb.addWorksheet('Laporan Keuangan');
  r.columns = [{ width: 14 }, { width: 22 }, { width: 14 }, { width: 34 }, { width: 18 }, { width: 18 }];
  r.mergeCells('A1:F1'); r.getCell('A1').value = 'LAPORAN ARUS KAS DUITKU'; r.getCell('A1').font = { bold: true, size: 16, color: { argb: DARK } }; r.getCell('A1').alignment = { horizontal: 'center' };
  r.mergeCells('A2:F2'); r.getCell('A2').value = 'Periode: ' + periode + '  |  Mata Uang: ' + cur; r.getCell('A2').font = { italic: true, color: { argb: 'FF64748B' } }; r.getCell('A2').alignment = { horizontal: 'center' };
  r.getRow(1).height = 24;

  const boxRow = 4;
  [['PEMASUKAN', inc, GREEN, 'A'], ['PENGELUARAN', exp, RED, 'C'], ['NETTO SURPLUS', inc - exp, BLUE, 'E']].forEach(([label, val, color, col]) => {
    const c1 = col + boxRow, c2 = String.fromCharCode(col.charCodeAt(0) + 1) + boxRow;
    r.mergeCells(c1 + ':' + c2); const cell = r.getCell(c1);
    cell.value = { richText: [{ font: { bold: true, size: 9, color: { argb: WHITE } }, text: label + '\n' }, { font: { bold: true, size: 14, color: { argb: WHITE } }, text: cur + ' ' + (val as number).toLocaleString('id-ID', { maximumFractionDigits: 2 }) }] };
    cell.fill = fill(color as string); cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    r.getRow(boxRow).height = 38;
  });

  const head = boxRow + 2;
  ['Tanggal', 'Rekening', 'Arus', 'Kategori / Keterangan', 'Pemasukan', 'Pengeluaran'].forEach((h, i) => {
    const cell = r.getCell(head, i + 1); cell.value = h; cell.font = { bold: true, color: { argb: WHITE } }; cell.fill = fill(DARK); cell.alignment = { horizontal: 'center' }; cell.border = box;
  });

  tx.forEach((t, i) => {
    const row = head + 1 + i, isInc = t.type === 'income';
    const vals = [t.date, accName(t.account_id), isInc ? 'Masuk' : 'Keluar', (t.category || 'Lainnya') + (t.note ? ' — ' + t.note : ''), isInc ? cv(t.amount) : null, !isInc ? cv(t.amount) : null];
    vals.forEach((val, ci) => {
      const cell = r.getCell(row, ci + 1); cell.value = val; cell.border = box;
      if (ci >= 4 && val !== null) { cell.numFmt = fmt; cell.font = { color: { argb: isInc ? GREEN : RED }, bold: true }; }
      if (i % 2 === 1) cell.fill = fill(LIGHT);
    });
  });

  const totalRow = head + 1 + tx.length;
  r.mergeCells('A' + totalRow + ':D' + totalRow); r.getCell('A' + totalRow).value = 'TOTAL KESELURUHAN'; r.getCell('A' + totalRow).font = { bold: true };
  r.getCell('E' + totalRow).value = cv(inc); r.getCell('F' + totalRow).value = cv(exp);
  ['A', 'E', 'F'].forEach(c => { const cell = r.getCell(c + totalRow); cell.border = box; cell.font = { bold: true }; cell.fill = fill(LIGHT); if (c !== 'A') cell.numFmt = fmt; });
  
  const buf = await wb.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const a = document.createElement('a'); a.href = url; a.download = 'duitku-' + (m || 'semua') + '.xlsx'; a.click(); URL.revokeObjectURL(url);
}

// ====== HELPER DECIMAL & CURRENCY PARSER (ANTI SALAH 20.000,00 JADI 2 JUTA) ======
function parseReceiptAmount(rawStr: unknown): number {
  if (!rawStr) return 0;
  let s = String(rawStr).trim();
  s = s.replace(/^[rR][pP]\.?\s*/g, '');
  s = s.replace(/\s*,-$/g, '');
  
  // Kasus desimal 2 digit di ujung: cth ",00" atau ".00" atau ",50"
  const mDec2 = s.match(/[,.](\d{2})$/);
  if (mDec2) {
    const cents = mDec2[1];
    const mainPart = s.slice(0, -3).replace(/[.,]/g, '');
    if (cents === '00') {
      return parseFloat(mainPart) || 0;
    } else {
      return parseFloat(mainPart + '.' + cents) || 0;
    }
  }

  // Kasus desimal 1 digit di ujung: cth ",0" atau ".0"
  const mDec1 = s.match(/[,.](\d{1})$/);
  if (mDec1) {
    const cents = mDec1[1];
    const mainPart = s.slice(0, -2).replace(/[.,]/g, '');
    return parseFloat(mainPart + '.' + cents) || 0;
  }

  // Format ribuan biasa (cth: 20.000 atau 20,000 atau 20000)
  const cleaned = s.replace(/[.,]/g, '');
  return parseFloat(cleaned) || 0;
}

// Convert File to Base64
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ====== PRE-PROCESSING GAMBAR STRUK VIA HTML5 CANVAS (UNTUK LOCAL OCR) ======
async function preprocessReceiptImage(file: File): Promise<string | File> {
  return new Promise((resolve) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        const maxDim = 1400;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const imgData = ctx.getImageData(0, 0, width, height);
          const d = imgData.data;
          let totalLuma = 0;
          for (let i = 0; i < d.length; i += 4) {
            totalLuma += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          }
          const avgLuma = totalLuma / (d.length / 4);
          const threshold = Math.min(210, Math.max(90, avgLuma * 0.90));

          for (let i = 0; i < d.length; i += 4) {
            const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            const val = luma < threshold ? 0 : 255;
            d[i] = val;
            d[i + 1] = val;
            d[i + 2] = val;
          }
          ctx.putImageData(imgData, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch(err) {
          resolve(file);
        }
      };
      img.src = (e.target as FileReader).result as string;
    };
    reader.readAsDataURL(file);
  });
}

// ====== DUAL ENGINE OCR SCANNER (AI GEMINI VISION + HIGH-ACCURACY LOCAL) ======
async function scanReceipt(file: File, p?: string) {
  p = p || 'qt_';
  if (!file) return;
  const setBox = (html: string) => {
    const box = $('scanStatus');
    if (box) box.innerHTML = html;
  };

  // ENGINE 1: GOOGLE GEMINI AI VISION (JIKA API KEY TERSEDIA)
  if (GEMINI_API_KEY) {
    setBox('<div class="mute" style="margin:8px 0">Menganalisis gambar struk belanja...</div>');
    try {
      const base64Data = await fileToBase64(file);
      const mimeType = file.type || 'image/jpeg';
      const cleanBase64 = base64Data.split(',')[1];

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      const prompt = `Analisis struk belanja Indonesia ini secara teliti.
Ekstrak data berikut dalam format JSON murni:
{
  "total": <angka total akhir yang harus dibayar, berupa integer tanpa sen jika ,00, contoh 20000>,
  "date": <tanggal transaksi format YYYY-MM-DD, atau kosong jika tidak ada>,
  "merchant": <nama toko atau restoran>,
  "category": <pilih salah satu kategori: Makan, Transport, Belanja, Kesehatan, Tagihan, Hiburan, Lainnya>
}
PENTING:
- Bedakan antara TOTAL AKHIR / TOTAL BELANJA dengan TUNAI/CASH (uang yang dibayarkan pembeli) dan KEMBALIAN/CHANGE. Ambil TOTAL AKHIR belanja.
- Hati-hati dengan format desimal: jika tertulis "20.000,00" atau "20000,00" maka totalnya adalah 20000 (bukan 2 juta!).
Hanya kembalikan JSON murni tanpa markdown triple backticks.`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inlineData: { mimeType, data: cleanBase64 } }
            ]
          }]
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `HTTP ${response.status}`);
      }

      const resData = await response.json();
      const rawAnswer = resData.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleanJson = rawAnswer.replace(/```json/gi, '').replace(/```/g, '').trim();
      const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : cleanJson);

      const totalVal = Math.round(Number(parsed.total) || 0);
      const merchantVal = (parsed.merchant || '').trim();
      const dateVal = (parsed.date || '').trim();
      const catVal = (parsed.category || '').trim();

      if (totalVal > 0) {
        const amtEl = $(p + 'amt') as HTMLInputElement | null;
        if (amtEl) {
          amtEl.value = String(totalVal);
          amtEl.dispatchEvent(new Event('input'));
        }
      }
      const noteEl = $(p + 'note') as HTMLInputElement | null;
      if (noteEl && merchantVal) noteEl.value = merchantVal.slice(0, 50);
      const dateEl = $(p + 'date') as HTMLInputElement | null;
      if (dateEl && dateVal && /^\d{4}-\d{2}-\d{2}$/.test(dateVal)) dateEl.value = dateVal;
      const catEl = $(p + 'cat') as HTMLInputElement | null;
      if (catEl && catVal) catEl.value = catVal;

      setBox(`<div class="mute" style="margin:6px 0;color:var(--in)">
        <b>Struk Berhasil Dianalisis</b><br>
        Total: <b>${rp(totalVal)}</b> ${catVal ? `· Kategori: <b>${catVal}</b>` : ''} ${merchantVal ? `· Toko: <b>${esc(merchantVal)}</b>` : ''}
      </div>`);
      return;
    } catch(aiErr: any) {
      console.warn('Gemini AI Vision gagal, beralih ke local OCR:', aiErr);
      setBox(`<div class="mute" style="margin:6px 0;color:var(--warn)">Analisis cloud dialihkan ke scanner lokal...</div>`);
    }
  }

  // ENGINE 2: LOCAL HIGH-ACCURACY OCR DENGAN PERBAIKAN DESIMAL (ANTI-SALAH 20.000,00 JADI 2 JUTA)
  setBox('<div class="mute" style="margin:8px 0">Mempersiapkan scanner struk lokal...</div>');
  try { 
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.4/tesseract.min.js', 'Tesseract'); 
  } catch (e) { 
    setBox('<div class="mute" style="margin:8px 0;color:var(--out)">Gagal memuat library scanner OCR. Periksa koneksi internet Anda.</div>'); 
    return; 
  }

  try {
    const tess = (window as any).Tesseract;
    if (!tess || typeof tess.recognize !== 'function') {
      throw new Error('Library Tesseract belum siap.');
    }
    const processedImg = await preprocessReceiptImage(file);
    const { data } = await tess.recognize(processedImg, 'ind+eng', {
      logger: (m: any) => {
        if (m.status === 'recognizing text' && m.progress !== undefined) {
          setBox(`<div class="mute" style="margin:8px 0">Memindai teks struk... <b>${Math.round(m.progress * 100)}%</b></div>`);
        }
      }
    });

    const rawText = data.text || '';
    const lines = rawText.split('\n').map((l: string) => l.trim()).filter(Boolean);

    // Helper ekstrak nominal dengan fungsi parseReceiptAmount anti-salah desimal
    const extractNums = (str: string) => {
      const matches = str.match(/(\d[\d.,]{2,})/g) || [];
      const res: number[] = [];
      for (const m of matches) {
        const val = parseReceiptAmount(m);
        if (val >= 100 && val <= 100000000) {
          res.push(val);
        }
      }
      return res;
    };

    let bestTotal = 0;

    // Prioritas 1: Baris Grand Total / Total Akhir / Total Belanja / Tagihan
    for (const l of lines) {
      const low = l.toLowerCase();
      if (/(grand\s*total|total\s*akhir|total\s*belanja|total\s*bayar|total\s*tagihan|tagihan|amount\s*due|total\s*harga|harga\s*total)/i.test(low)) {
        const nums = extractNums(l);
        if (nums.length) {
          bestTotal = nums[nums.length - 1];
          break;
        }
      }
    }

    // Prioritas 2: Baris TOTAL murni
    if (!bestTotal) {
      for (const l of lines) {
        const low = l.toLowerCase();
        if (/\btotal\b/i.test(low) && !/(subtotal|kembali|change|kembalian|tunai|cash|bayar)/i.test(low)) {
          const nums = extractNums(l);
          if (nums.length) {
            bestTotal = nums[nums.length - 1];
            break;
          }
        }
      }
    }

    // Prioritas 3: Baris Subtotal
    if (!bestTotal) {
      for (const l of lines) {
        const low = l.toLowerCase();
        if (/subtotal|sub\s*total/i.test(low)) {
          const nums = extractNums(l);
          if (nums.length) {
            bestTotal = nums[nums.length - 1];
            break;
          }
        }
      }
    }

    // Prioritas 4: Fallback
    if (!bestTotal) {
      const candidates: number[] = [];
      for (const l of lines) {
        const low = l.toLowerCase();
        if (!/(kembali|change|kembalian|tunai|cash|debit|kartu|card|saldo|telp|pajak|ppn)/i.test(low)) {
          const nums = extractNums(l);
          candidates.push(...nums);
        }
      }
      if (candidates.length) {
        bestTotal = Math.max(...candidates);
      }
    }

    // Deteksi Tanggal Struk
    let dateVal = '';
    const dateMatch = rawText.match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})/);
    if (dateMatch) {
      let [, d, mo, y] = dateMatch;
      if (y.length === 2) y = '20' + y;
      if (+d <= 31 && +mo <= 12) {
        dateVal = y + '-' + mo.padStart(2, '0') + '-' + d.padStart(2, '0');
      }
    }

    // Deteksi Toko / Merchant
    let merchant = '';
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const lineCandidate = lines[i].replace(/[^\w\s\.-]/g, '').trim();
      if (lineCandidate.length >= 3 && !/^\d/.test(lineCandidate) && !/(struk|receipt|selamat|nota|bukti|pembayaran)/i.test(lineCandidate)) {
        merchant = lineCandidate;
        break;
      }
    }

    // Deteksi Kategori
    let detectedCat = '';
    const lowerText = rawText.toLowerCase();
    if (/indomaret|alfamart|alfamidi|superindo|hypermart|transmart|lotte|circle\s*k|familymart|lawson|miniso|uniqlo|guardian|watsons?|century/i.test(lowerText)) {
      detectedCat = 'Belanja';
    } else if (/kfc|mcd|mcdonald|burger\s*king|hokben|starbucks|janji\s*jiwa|kopi\s*kenangan|chatime|mixue|fore|solaria|dapur\s*solo|mie\s*gacoan|pizza\s*hut|domino|richeese|bakso|soto|warung|resto|cafe|coffee|dapur|bakery|roti/i.test(lowerText)) {
      detectedCat = 'Makan';
    } else if (/spbu|pertamina|shell|bp\b|parkir|parking|toll|jasamarga|jasa\s*marga|bensin|pertalite|pertamax|solar|grab|gojek|maxim/i.test(lowerText)) {
      detectedCat = 'Transport';
    } else if (/apotek|kimia\s*farma|k-?24|klinik|rumah\s*sakit|hospital|dokter|optik|prodia|laboratorium/i.test(lowerText)) {
      detectedCat = 'Kesehatan';
    } else if (/pln|listrik|pdam|indihome|biznet|telkom|bpjs|pulsa|token/i.test(lowerText)) {
      detectedCat = 'Tagihan';
    } else if (/cinema\s*21|xxi|cgv|cinepolis|timezone|steam|netflix|spotify/i.test(lowerText)) {
      detectedCat = 'Hiburan';
    }

    if (bestTotal) {
      const amtEl = $(p + 'amt') as HTMLInputElement | null;
      if (amtEl) {
        amtEl.value = String(Math.round(bestTotal));
        amtEl.dispatchEvent(new Event('input'));
      }
    }
    const noteEl = $(p + 'note') as HTMLInputElement | null;
    if (noteEl && merchant) noteEl.value = merchant.slice(0, 50);
    const dateEl = $(p + 'date') as HTMLInputElement | null;
    if (dateEl && dateVal) dateEl.value = dateVal;
    const catEl = $(p + 'cat') as HTMLInputElement | null;
    if (catEl && detectedCat) catEl.value = detectedCat;

    setBox((bestTotal ? 
      `<div class="mute" style="margin:6px 0;color:var(--in)">
        <b>Struk Berhasil Dipindai</b><br>
        Nominal: <b>${rp(bestTotal)}</b> ${detectedCat ? `· Kategori: <b>${detectedCat}</b>` : ''} ${merchant ? `· Toko: <b>${esc(merchant)}</b>` : ''}
        <div style="font-size:11px;color:var(--mute);margin-top:2px">Gunakan API Key Gemini di profil akun untuk deteksi lebih detail.</div>
      </div>` : 
      `<div class="mute" style="margin:6px 0;color:var(--warn)">
        Total belanja belum terdeteksi otomatis, silakan ketik nominal manual.
      </div>`
    ) + `<details style="margin-top:6px">
      <summary class="mute" style="cursor:pointer;font-size:11.5px">Lihat hasil teks OCR mentah</summary>
      <div style="max-height:100px;overflow-y:auto;background:var(--card-subtle);padding:8px;border-radius:8px;font-size:11px;white-space:pre-wrap;margin-top:4px">${esc(rawText || '(Teks kosong)')}</div>
    </details>`);

  } catch (err: any) {
    console.error(err);
    setBox('<div class="mute" style="margin:6px 0;color:var(--out)">Gagal memindai struk. Silakan isi form secara manual.</div>');
  }
}

if (typeof window !== 'undefined') {
  (window as any).scanReceipt = scanReceipt;
}

// ====== CELEBRATION / ACKNOWLEDGEMENT PORTAL SCREEN ======
const SPARK4_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5C12.8 7.5 16.5 11.2 22.5 12C16.5 12.8 12.8 16.5 12 22.5C11.2 16.5 7.5 12.8 1.5 12C7.5 11.2 11.2 7.5 12 1.5Z"/></svg>';

function closeSuccessCelebration() {
  const m = document.getElementById('duitkuSuccessModal');
  if (!m || m.classList.contains('cel-exit')) return;
  m.classList.add('cel-exit');
  setTimeout(() => m.remove(), 210);
}

function showSuccessCelebration(opts: { title: string; label: string; value: string; sub?: string; tone?: 'main' | 'in' | 'out' }) {
  const existing = document.getElementById('duitkuSuccessModal');
  if (existing) existing.remove();

  const tone = opts.tone || 'main';
  const modal = document.createElement('div');
  modal.id = 'duitkuSuccessModal';
  modal.className = `cel-tone-${tone}`;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', opts.title.replace(/\n/g, ' '));
  modal.innerHTML = `
    <div class="cel-stage">
      <div class="cel-center">
        <div class="cel-hero" aria-hidden="true">
          <div class="cel-beam"></div>
          <div class="cel-portal">
            <div class="cel-ring-outer"></div>
            <div class="cel-ring-mid">
              <div class="cel-core"></div>
            </div>
          </div>
          <div class="cel-badge">
            <svg viewBox="0 0 100 100" fill="none">
              <defs>
                <linearGradient id="celBadgeGrad" x1="12%" y1="8%" x2="88%" y2="92%">
                  <stop offset="0%" style="stop-color: var(--cel-a)"/>
                  <stop offset="100%" style="stop-color: var(--cel-b)"/>
                </linearGradient>
                <linearGradient id="celGlassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
                  <stop offset="48%" stop-color="#ffffff" stop-opacity="0.06"/>
                  <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <path d="M50 4C61 4 65 18 74 26C82 35 96 39 96 50C96 61 82 65 74 74C65 82 61 96 50 96C39 96 35 82 26 74C18 65 4 61 4 50C4 39 18 35 26 26C35 18 39 4 50 4Z" fill="url(#celBadgeGrad)"/>
              <path d="M50 4C61 4 65 18 74 26C82 35 96 39 96 50C96 61 82 65 74 74C65 82 61 96 50 96C39 96 35 82 26 74C18 65 4 61 4 50C4 39 18 35 26 26C35 18 39 4 50 4Z" fill="url(#celGlassSheen)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
              <circle cx="50" cy="50" r="23" fill="rgba(255,255,255,0.96)"/>
              <path d="M39 50.5L46.5 58L61.5 42.5" style="stroke: var(--cel-a)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="cel-spark s1">${SPARK4_SVG}</span>
          <span class="cel-spark s2">${SPARK4_SVG}</span>
          <span class="cel-spark s3">${SPARK4_SVG}</span>
          <span class="cel-spark s4">${SPARK4_SVG}</span>
        </div>

        <div class="cel-copy">
          <h2 class="cel-title">${esc(opts.title)}</h2>
          <div class="cel-label">${esc(opts.label)}</div>
          <div class="cel-metric">${esc(opts.value)}</div>
          ${opts.sub ? `<div class="cel-sub">${esc(opts.sub)}</div>` : ''}
        </div>
      </div>

      <div class="cel-footer">
        <button type="button" class="cel-cta" onclick="closeSuccessCelebration()">Lanjutkan</button>
      </div>
    </div>
  `;
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSuccessCelebration();
  });
  document.body.appendChild(modal);
  setTimeout(() => {
    const btn = modal.querySelector<HTMLButtonElement>('.cel-cta');
    if (btn) btn.focus();
  }, 60);
}

// ====== ANIMATED CUSTOMIZABLE FLAT-VECTOR BLOB MASCOT & PROFILE VIEW ======
interface MascotConfig {
  body: 'cobalt' | 'violet' | 'emerald' | 'coral' | 'amber' | 'mint';
  outfit: 'plain' | 'bowtie' | 'tie' | 'scarf' | 'bandana';
  hat: 'none' | 'sprout' | 'crown' | 'headband' | 'beanie' | 'cap';
  glasses: 'none' | 'round' | 'thick' | 'shades' | 'monocle';
  mood: 'happy' | 'laugh' | 'wink' | 'cool';
  item: 'coin' | 'star' | 'card' | 'coffee' | 'none';
  bg: 'theme' | 'sky' | 'mint' | 'sunset';
  customized?: boolean;
}

const DEFAULT_MASCOT: MascotConfig = {
  body: 'violet',
  outfit: 'plain',
  hat: 'none',
  glasses: 'none',
  mood: 'happy',
  item: 'star',
  bg: 'theme',
  customized: false
};

const MASCOT_KEY = 'duitku_mascot_v3';
let profileStudioOpen = false;
let mascotStudioTab: 'body' | 'outfit' | 'hat' | 'glasses' | 'mood' | 'item' | 'bg' = 'body';
let mascotQuote = '';

const MASCOT_PALETTES: Record<MascotConfig['body'], { label: string; main: string; dark: string; light: string; paw: string; cheek: string; brow: string }> = {
  violet:  { label: 'Ungu',   main: '#7C4DFF', dark: '#5A2ED6', light: '#DDD6FE', paw: '#C4B5FD', cheek: '#F472B6', brow: '#2E1065' },
  cobalt:  { label: 'Biru',   main: '#2563EB', dark: '#1D4ED8', light: '#DBEAFE', paw: '#93C5FD', cheek: '#FB7185', brow: '#1E3A8A' },
  emerald: { label: 'Hijau',  main: '#10B981', dark: '#059669', light: '#D1FAE5', paw: '#6EE7B7', cheek: '#FB7185', brow: '#064E3B' },
  coral:   { label: 'Koral',  main: '#FB7185', dark: '#E11D48', light: '#FFE4E6', paw: '#FECDD3', cheek: '#FDA4AF', brow: '#881337' },
  amber:   { label: 'Kuning', main: '#F59E0B', dark: '#D97706', light: '#FEF3C7', paw: '#FDE68A', cheek: '#FB7185', brow: '#78350F' },
  mint:    { label: 'Langit', main: '#0EA5E9', dark: '#0284C7', light: '#E0F2FE', paw: '#7DD3FC', cheek: '#FB7185', brow: '#0C4A6E' }
};

function getMascotConfig(): MascotConfig {
  const meta = CURRENT_USER?.user_metadata?.mascot;
  if (meta && typeof meta === 'object' && meta.body && MASCOT_PALETTES[meta.body as MascotConfig['body']] && ['plain', 'bowtie', 'tie', 'scarf', 'bandana'].includes(meta.outfit)) {
    return { ...DEFAULT_MASCOT, ...meta };
  }
  try {
    const raw = localStorage.getItem(MASCOT_KEY);
    if (raw) return { ...DEFAULT_MASCOT, ...JSON.parse(raw) };
  } catch (e) {}
  return { ...DEFAULT_MASCOT };
}

function saveMascotConfig(cfg: MascotConfig, syncCloud = false) {
  try { localStorage.setItem(MASCOT_KEY, JSON.stringify(cfg)); } catch (e) {}
  if (CURRENT_USER) {
    CURRENT_USER.user_metadata = { ...(CURRENT_USER.user_metadata || {}), mascot: cfg };
    if (syncCloud && sb?.auth) {
      sb.auth.updateUser({ data: { mascot: cfg } }).catch(() => {});
    }
  }
}

function renderMascotSvg(cfg: MascotConfig, size = 156, _uid = 'ms'): string {
  const pal = MASCOT_PALETTES[cfg.body] || MASCOT_PALETTES.violet;

  // Flat-vector expressive eyes (crisp sclera + deep navy pupil + specular dot)
  let eyesSvg = '';
  if (cfg.mood === 'laugh') {
    eyesSvg = `
      <g class="ms-eyes">
        <path d="M64 94 Q72 82 80 94" stroke="#1E1B4B" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M100 94 Q108 82 116 94" stroke="#1E1B4B" stroke-width="5" stroke-linecap="round" fill="none"/>
      </g>`;
  } else if (cfg.mood === 'wink') {
    eyesSvg = `
      <g class="ms-eyes">
        <circle cx="72" cy="92" r="10.5" fill="#FFFFFF"/>
        <circle cx="73.5" cy="92" r="6.8" fill="#1E1B4B"/>
        <circle cx="76" cy="89" r="2.5" fill="#FFFFFF"/>
        <path d="M100 93 Q108 83 116 93" stroke="#1E1B4B" stroke-width="5" stroke-linecap="round" fill="none"/>
      </g>`;
  } else if (cfg.mood === 'cool') {
    eyesSvg = `
      <g class="ms-eyes">
        <circle cx="72" cy="93" r="10" fill="#FFFFFF"/>
        <circle cx="73" cy="94" r="6.2" fill="#1E1B4B"/>
        <circle cx="75.5" cy="91.5" r="2.2" fill="#FFFFFF"/>
        <rect x="60" y="81" width="24" height="8" rx="4" fill="${pal.light}"/>
        <circle cx="108" cy="93" r="10" fill="#FFFFFF"/>
        <circle cx="107" cy="94" r="6.2" fill="#1E1B4B"/>
        <circle cx="109.5" cy="91.5" r="2.2" fill="#FFFFFF"/>
        <rect x="96" y="81" width="24" height="8" rx="4" fill="${pal.light}"/>
      </g>`;
  } else {
    eyesSvg = `
      <g class="ms-eyes">
        <circle cx="72" cy="92" r="10.8" fill="#FFFFFF"/>
        <circle cx="73.5" cy="92" r="7" fill="#1E1B4B"/>
        <circle cx="76" cy="89" r="2.6" fill="#FFFFFF"/>
        <circle cx="108" cy="92" r="10.8" fill="#FFFFFF"/>
        <circle cx="106.5" cy="92" r="7" fill="#1E1B4B"/>
        <circle cx="109" cy="89" r="2.6" fill="#FFFFFF"/>
      </g>`;
  }

  // Thick flat pill eyebrows
  const browsSvg = cfg.mood === 'cool'
    ? `<rect x="64" y="75" width="15" height="4.8" rx="2.4" fill="${pal.brow}" transform="rotate(-8 72 77)"/>
       <rect x="101" y="75" width="15" height="4.8" rx="2.4" fill="${pal.brow}" transform="rotate(8 108 77)"/>`
    : `<rect x="65" y="74" width="14" height="4.8" rx="2.4" fill="${pal.brow}"/>
       <rect x="101" y="74" width="14" height="4.8" rx="2.4" fill="${pal.brow}"/>`;

  // Bold friendly flat-vector mouth
  const mouthSvg = cfg.mood === 'laugh'
    ? `<path d="M80 107 Q90 121 100 107 Z" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="3.2" stroke-linejoin="round"/>`
    : cfg.mood === 'cool'
    ? `<path d="M83 111 Q91 114 99 108" stroke="#1E1B4B" stroke-width="4" stroke-linecap="round" fill="none"/>`
    : `<path d="M81 108 Q90 117 99 108" stroke="#1E1B4B" stroke-width="4.2" stroke-linecap="round" fill="none"/>`;

  // Flat-vector Neck / Body Accessories (fits blob silhouette cleanly)
  let outfitSvg = '';
  if (cfg.outfit === 'bowtie') {
    outfitSvg = `
      <g transform="translate(90, 130)">
        <path d="M-2 -2 L-18 -10 C-21 -11 -23 -8 -23 -4 V4 C-23 8 -21 11 -18 10 L-2 2 Z" fill="#F43F5E"/>
        <path d="M2 -2 L18 -10 C21 -11 23 -8 23 -4 V4 C23 8 21 11 18 10 L2 2 Z" fill="#F43F5E"/>
        <circle cx="0" cy="0" r="6" fill="#E11D48"/>
      </g>`;
  } else if (cfg.outfit === 'tie') {
    outfitSvg = `
      <g transform="translate(90, 126)">
        <polygon points="-6,0 6,0 4,6 -4,6" fill="#DC2626"/>
        <polygon points="-4,5 4,5 7,20 0,26 -7,20" fill="#EF4444"/>
      </g>`;
  } else if (cfg.outfit === 'scarf') {
    outfitSvg = `
      <g>
        <path d="M47 124 Q90 138 133 124 L131 136 Q90 150 49 136 Z" fill="#F43F5E"/>
        <rect x="103" y="129" width="14" height="24" rx="6" fill="#E11D48"/>
        <line x1="106" y1="146" x2="114" y2="146" stroke="#FECDD3" stroke-width="2.5" stroke-linecap="round"/>
      </g>`;
  } else if (cfg.outfit === 'bandana') {
    outfitSvg = `
      <g>
        <path d="M52 124 Q90 134 128 124 L90 152 Z" fill="#0EA5E9"/>
        <path d="M52 124 Q90 134 128 124" stroke="#0284C7" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle cx="90" cy="138" r="3" fill="#E0F2FE"/>
      </g>`;
  }

  // Flat-vector Glasses
  let glassesSvg = '';
  if (cfg.glasses === 'round') {
    glassesSvg = `
      <g>
        <circle cx="72" cy="92" r="14" fill="rgba(255,255,255,0.18)" stroke="#1E1B4B" stroke-width="3.6"/>
        <circle cx="108" cy="92" r="14" fill="rgba(255,255,255,0.18)" stroke="#1E1B4B" stroke-width="3.6"/>
        <path d="M86 92 H94" stroke="#1E1B4B" stroke-width="3.6"/>
      </g>`;
  } else if (cfg.glasses === 'thick') {
    glassesSvg = `
      <g>
        <rect x="56" y="79" width="31" height="24" rx="8" fill="rgba(255,255,255,0.16)" stroke="#1E1B4B" stroke-width="4"/>
        <rect x="93" y="79" width="31" height="24" rx="8" fill="rgba(255,255,255,0.16)" stroke="#1E1B4B" stroke-width="4"/>
        <path d="M87 89 H93" stroke="#1E1B4B" stroke-width="4"/>
      </g>`;
  } else if (cfg.glasses === 'shades') {
    glassesSvg = `
      <g>
        <rect x="56" y="80" width="31" height="22" rx="8" fill="#1E1B4B"/>
        <rect x="93" y="80" width="31" height="22" rx="8" fill="#1E1B4B"/>
        <path d="M87 88 H93" stroke="#1E1B4B" stroke-width="4"/>
        <path d="M62 85 L69 96 M99 85 L106 96" stroke="rgba(255,255,255,0.3)" stroke-width="2.8" stroke-linecap="round"/>
      </g>`;
  } else if (cfg.glasses === 'monocle') {
    glassesSvg = `
      <g>
        <circle cx="108" cy="92" r="14" fill="rgba(255,255,255,0.2)" stroke="#F59E0B" stroke-width="3.5"/>
        <path d="M122 96 Q128 114 121 130" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="3 2.5" fill="none"/>
      </g>`;
  }

  // Top Hair Tuft (shown when no hat covers top) or Hat
  let hatSvg = '';
  if (cfg.hat === 'none') {
    hatSvg = `<path d="M78 46 C77 32 88 26 93 38 C98 28 110 34 106 47 Z" fill="${pal.main}"/>`;
  } else if (cfg.hat === 'sprout') {
    hatSvg = `
      <g>
        <path d="M90 48 Q90 34 90 28" stroke="#059669" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M90 35 C74 33 70 19 82 17 C90 16 91 26 90 35 Z" fill="#34D399"/>
        <path d="M90 32 C106 30 112 17 100 14 C92 13 90 23 90 32 Z" fill="#10B981"/>
      </g>`;
  } else if (cfg.hat === 'crown') {
    hatSvg = `
      <g>
        <path d="M66 50 L69 26 L82 38 L90 20 L98 38 L111 26 L114 50 Z" fill="#FBBF24"/>
        <rect x="66" y="45" width="48" height="6" rx="3" fill="#D97706"/>
        <circle cx="90" cy="40" r="3.2" fill="#EF4444"/>
      </g>`;
  } else if (cfg.hat === 'headband') {
    hatSvg = `
      <g>
        <path d="M78 46 C77 32 88 26 93 38 C98 28 110 34 106 47 Z" fill="${pal.main}"/>
        <path d="M51 64 Q90 54 129 64 L127 74 Q90 65 53 74 Z" fill="#2563EB"/>
        <text x="90" y="68.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif">D</text>
      </g>`;
  } else if (cfg.hat === 'beanie') {
    hatSvg = `
      <g>
        <circle cx="90" cy="23" r="7.5" fill="#F43F5E"/>
        <path d="M53 58 C53 32 70 25 90 25 C110 25 127 32 127 58 Z" fill="#E11D48"/>
        <rect x="49" y="49" width="82" height="12" rx="6" fill="#BE123C"/>
      </g>`;
  } else if (cfg.hat === 'cap') {
    hatSvg = `
      <g>
        <path d="M53 56 C53 34 70 26 90 26 C110 26 126 35 126 56 Z" fill="#0F172A"/>
        <path d="M49 54 Q92 48 137 58 Q129 65 96 61 Q64 60 49 54 Z" fill="#1E293B"/>
        <circle cx="90" cy="26" r="4" fill="#38BDF8"/>
      </g>`;
  }

  // Held / Floating Item beside waving paw
  let itemSvg = '';
  if (cfg.item === 'star') {
    itemSvg = `
      <g transform="translate(136, 76)">
        <polygon points="14,2 17.5,10 26,11 19.5,17 21.2,25.5 14,21 6.8,25.5 8.5,17 2,11 10.5,10" fill="#FBBF24"/>
      </g>`;
  } else if (cfg.item === 'coin') {
    itemSvg = `
      <g transform="translate(134, 96)">
        <circle cx="14" cy="14" r="14" fill="#FBBF24"/>
        <circle cx="14" cy="14" r="10.2" fill="#F59E0B"/>
        <text x="14" y="18" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FEF3C7" font-family="Plus Jakarta Sans, sans-serif">Rp</text>
      </g>`;
  } else if (cfg.item === 'card') {
    itemSvg = `
      <g transform="translate(130, 102) rotate(-10)">
        <rect x="0" y="0" width="33" height="21" rx="5" fill="#1E3A8A"/>
        <rect x="5" y="6" width="8" height="5.5" rx="1.5" fill="#FBBF24"/>
        <circle cx="25" cy="14.5" r="2.8" fill="#34D399"/>
      </g>`;
  } else if (cfg.item === 'coffee') {
    itemSvg = `
      <g transform="translate(136, 98)">
        <path d="M4 8 H22 L19 27 H7 Z" fill="#F8FAFC"/>
        <rect x="2" y="4" width="22" height="5" rx="2.5" fill="#334155"/>
        <rect x="5.5" y="13" width="15" height="8" rx="1.5" fill="#D97706"/>
      </g>`;
  }

  return `<svg class="ms-svg" width="${size}" height="${size}" viewBox="0 0 180 180" fill="none" aria-hidden="true">
    <!-- Flat ground shadow -->
    <ellipse class="ms-shadow" cx="90" cy="168" rx="44" ry="7" fill="rgba(15,23,42,0.14)"/>

    <g class="ms-body-group">
      <!-- Cute stubby little flat-vector feet tucked under blob -->
      <rect x="60" y="148" width="22" height="15" rx="7.5" fill="${pal.paw}"/>
      <path d="M68 153 V158 M74 153 V158" stroke="${pal.main}" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>
      <rect x="98" y="148" width="22" height="15" rx="7.5" fill="${pal.paw}"/>
      <path d="M106 153 V158 M112 153 V158" stroke="${pal.main}" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>

      <!-- Left Stubby Paw -->
      <path class="ms-wing-left" d="M42 114 C27 118 25 133 37 136 C45 138 51 130 51 122 Z" fill="${pal.paw}"/>

      <!-- Right Waving Paw + Item -->
      <g class="ms-arm-right">
        <path d="M138 112 C153 106 156 122 144 128 C136 132 130 124 130 118 Z" fill="${pal.paw}"/>
        ${itemSvg}
      </g>

      <!-- Main Flat-Vector Plump Blob Silhouette -->
      <path d="M90 42 C126 42 143 66 143 105 C143 141 124 158 90 158 C56 158 37 141 37 105 C37 66 54 42 90 42 Z" fill="${pal.main}"/>

      <!-- Clean Flat Crescent Bottom Shadow (classic flat-vector depth, zero gradient) -->
      <path d="M39 116 C44 144 62 158 90 158 C118 158 136 144 141 116 C133 136 116 147 90 147 C64 147 47 136 39 116 Z" fill="${pal.dark}"/>

      <!-- Soft Flat Lighter Face / Belly Mask (like Raena flat-vector style) -->
      <path d="M90 66 C113 66 125 80 125 103 C125 124 111 134 90 134 C69 134 55 124 55 103 C55 80 67 66 90 66 Z" fill="${pal.light}"/>

      <!-- Tiny crisp flat highlight pill -->
      <rect x="52" y="56" width="12" height="5" rx="2.5" fill="#FFFFFF" opacity="0.32" transform="rotate(-28 58 58)"/>

      <!-- Rosy flat cheeks -->
      <ellipse cx="62" cy="106" rx="6.5" ry="3.8" fill="${pal.cheek}" opacity="0.55"/>
      <ellipse cx="118" cy="106" rx="6.5" ry="3.8" fill="${pal.cheek}" opacity="0.55"/>

      <!-- Face, Outfit & Accessories -->
      ${browsSvg}
      ${eyesSvg}
      ${mouthSvg}
      ${outfitSvg}
      ${glassesSvg}
      ${hatSvg}
    </g>
  </svg>`;
}

function computeProfileStats() {
  const m = ym(new Date());
  const { inc, exp } = aggregateMonthStats(m);
  const monthTxCount = S.tx.filter(t => (t.date || '').slice(0, 7) === m).length;
  const activeDays = new Set(S.tx.map(t => t.date).filter(Boolean)).size;
  const savGoalTotal = S.sav.reduce((s, x) => s + (+x.target || 0), 0);
  const savCur = savTotal();
  const savPct = savGoalTotal > 0 ? Math.min(100, Math.round((savCur / savGoalTotal) * 100)) : (S.sav.length ? 100 : 0);

  const cfg = getMascotConfig();
  const xp = S.tx.length * 15 + S.acc.length * 30 + S.sav.length * 40 + S.bud.length * 25 + S.inst.length * 20 + (cfg.customized ? 50 : 0);
  const level = Math.floor(xp / 120) + 1;
  const levelPct = Math.round(((xp % 120) / 120) * 100);

  const rank = level >= 9 ? 'Master Finansial'
    : level >= 6 ? 'Perencana Andal'
    : level >= 4 ? 'Penabung Cerdas'
    : level >= 2 ? 'Pencatat Aktif'
    : 'Pemula Cermat';

  let health = 45;
  if (S.acc.length > 0) health += 15;
  if (S.tx.length > 0) health += 10;
  if (inc > 0 && inc >= exp) health += 20;
  else if (inc > 0) health += 8;
  if (S.sav.length > 0) health += 10;
  health = Math.min(100, health);

  const reflection = inc > 0 && inc >= exp
    ? `Arus kas bulan ini positif! Kamu sudah mencatat ${monthTxCount} transaksi dan menjaga saldo tetap sehat.`
    : monthTxCount > 0
    ? `Kamu sudah mencatat ${monthTxCount} transaksi bulan ini. Terus pantau pengeluaran agar target tabungan cepat tercapai.`
    : `Mulai catat transaksi harianmu untuk naik level dan membuka semua pencapaian finansial.`;

  const achievements = [
    { id: 'tx1', title: 'Langkah Pertama', desc: 'Catat transaksi pertama', unlocked: S.tx.length >= 1, icon: ICONS.check },
    { id: 'acc2', title: 'Kolektor Kartu', desc: 'Kelola 2+ rekening', unlocked: S.acc.length >= 2, icon: ICONS.accs },
    { id: 'sav1', title: 'Penabung Cerdas', desc: 'Buat target tabungan', unlocked: S.sav.length >= 1, icon: ICONS.sav },
    { id: 'pos', title: 'Arus Kas Sehat', desc: 'Pemasukan ≥ pengeluaran', unlocked: inc > 0 && inc >= exp, icon: ICONS.home },
    { id: 'bud1', title: 'Disiplin Budget', desc: 'Atur batas anggaran', unlocked: S.bud.length >= 1, icon: ICONS.inst },
    { id: 'style', title: 'Gaya Unik', desc: 'Kustomisasi maskot', unlocked: !!cfg.customized, icon: ICONS.settings }
  ];

  return { monthTxCount, activeDays, savPct, level, levelPct, rank, health, reflection, achievements };
}

function mascotStudioHtml(cfg: MascotConfig): string {
  const tabs: Array<[typeof mascotStudioTab, string]> = [
    ['body', 'Warna'],
    ['outfit', 'Baju'],
    ['hat', 'Topi'],
    ['glasses', 'Kacamata'],
    ['mood', 'Ekspresi'],
    ['item', 'Item'],
    ['bg', 'Latar']
  ];

  let optionsHtml = '';
  if (mascotStudioTab === 'body') {
    optionsHtml = Object.entries(MASCOT_PALETTES).map(([k, p]) => `
      <button type="button" class="ms-opt ${cfg.body === k ? 'on' : ''}" onclick="setMascotOpt('body','${k}')">
        <span class="ms-swatch" style="background:${p.main};border:1px solid rgba(15,23,42,0.15)"></span>
        <span>${p.label}</span>
      </button>`).join('');
  } else if (mascotStudioTab === 'outfit') {
    const list: Array<[MascotConfig['outfit'], string]> = [['plain', 'Polos'], ['bowtie', 'Dasi Kupu'], ['tie', 'Dasi'], ['scarf', 'Syal'], ['bandana', 'Bandana']];
    optionsHtml = list.map(([k, l]) => `<button type="button" class="ms-opt ${cfg.outfit === k ? 'on' : ''}" onclick="setMascotOpt('outfit','${k}')">${l}</button>`).join('');
  } else if (mascotStudioTab === 'hat') {
    const list: Array<[MascotConfig['hat'], string]> = [['none', 'Jambul'], ['sprout', 'Tunas'], ['crown', 'Mahkota'], ['headband', 'Ikat Kepala'], ['beanie', 'Kupluk'], ['cap', 'Topi']];
    optionsHtml = list.map(([k, l]) => `<button type="button" class="ms-opt ${cfg.hat === k ? 'on' : ''}" onclick="setMascotOpt('hat','${k}')">${l}</button>`).join('');
  } else if (mascotStudioTab === 'glasses') {
    const list: Array<[MascotConfig['glasses'], string]> = [['none', 'Polos'], ['round', 'Bulat'], ['thick', 'Tebal'], ['shades', 'Hitam'], ['monocle', 'Monokel']];
    optionsHtml = list.map(([k, l]) => `<button type="button" class="ms-opt ${cfg.glasses === k ? 'on' : ''}" onclick="setMascotOpt('glasses','${k}')">${l}</button>`).join('');
  } else if (mascotStudioTab === 'mood') {
    const list: Array<[MascotConfig['mood'], string]> = [['happy', 'Ceria'], ['laugh', 'Ketawa'], ['wink', 'Kedip'], ['cool', 'Santai']];
    optionsHtml = list.map(([k, l]) => `<button type="button" class="ms-opt ${cfg.mood === k ? 'on' : ''}" onclick="setMascotOpt('mood','${k}')">${l}</button>`).join('');
  } else if (mascotStudioTab === 'item') {
    const list: Array<[MascotConfig['item'], string]> = [['star', 'Bintang'], ['coin', 'Koin Rp'], ['card', 'Kartu'], ['coffee', 'Kopi'], ['none', 'Polos']];
    optionsHtml = list.map(([k, l]) => `<button type="button" class="ms-opt ${cfg.item === k ? 'on' : ''}" onclick="setMascotOpt('item','${k}')">${l}</button>`).join('');
  } else {
    const list: Array<[MascotConfig['bg'], string]> = [['theme', 'Ikut Tema'], ['sky', 'Langit'], ['mint', 'Aurora'], ['sunset', 'Senja']];
    optionsHtml = list.map(([k, l]) => `<button type="button" class="ms-opt ${cfg.bg === k ? 'on' : ''}" onclick="setMascotOpt('bg','${k}')">${l}</button>`).join('');
  }

  return `
    <div class="pf-customizer">
      <div class="pf-cust-head">
        <b>Studio Kustom Maskot</b>
        <button type="button" class="pf-rand-btn" onclick="randomizeMascot()">Acak Gaya</button>
      </div>
      <div class="pf-cust-tabs">
        ${tabs.map(([id, label]) => `<button type="button" class="${mascotStudioTab === id ? 'on' : ''}" onclick="setMascotTab('${id}')">${label}</button>`).join('')}
      </div>
      <div class="pf-cust-grid">${optionsHtml}</div>
      <button type="button" class="pf-studio-cta" style="margin-top:14px" onclick="saveAndCloseMascotStudio()">Simpan Gaya Maskot</button>
    </div>
  `;
}

function renderProfileModalContent() {
  const modal = document.getElementById('duitkuProfileModal');
  if (!modal) return;
  const cfg = getMascotConfig();
  const st = computeProfileStats();
  const username = (CURRENT_USER && CURRENT_USER.user_metadata && CURRENT_USER.user_metadata.username) || 'Kawan';
  const ringOffset = Math.round(138.2 - (138.2 * st.health) / 100);

  modal.innerHTML = `
    <div class="pf-shell pf-bg-${cfg.bg}">
      <div class="pf-hero">
        <div class="pf-topbar">
          <button type="button" class="pf-icon-btn" onclick="openSettingsView('root')" aria-label="Pengaturan" title="Pengaturan">
            ${ICONS.settings}
          </button>
          <div class="pf-identity">
            <b class="pf-name">${esc(username)}</b>
            <span class="pf-rank">${esc(st.rank)}</span>
          </div>
          <button type="button" class="pf-icon-btn" onclick="closeProfileView()" aria-label="Tutup Profil" title="Tutup">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="pf-mascot-stage">
          ${mascotQuote ? `<div class="pf-speech">${esc(mascotQuote)}</div>` : ''}
          <button type="button" class="pf-mascot-btn" onclick="pokeMascot()" aria-label="Ketuk maskot Duitku">
            ${renderMascotSvg(cfg, 152, 'pf')}
          </button>
          <button type="button" class="pf-edit-pill" onclick="toggleMascotStudio()">
            ${profileStudioOpen ? 'Tutup Studio' : 'Kustom Maskot'}
          </button>
        </div>
      </div>

      <div class="pf-body">
        ${profileStudioOpen ? mascotStudioHtml(cfg) : `
          <!-- Overlapping Bridge Level Card -->
          <div class="pf-card pf-bridge-card">
            <p class="pf-reflection">${esc(st.reflection)}</p>
            <div class="pf-level-row">
              <div class="pf-level-badge">
                <span class="pf-level-orb" aria-hidden="true"></span>
                <b>Lv. ${st.level}</b>
              </div>
              <div class="pf-level-track">
                <div class="pf-level-fill" style="width:${st.levelPct}%"></div>
              </div>
              <span class="pf-level-pct">${st.levelPct}%</span>
            </div>
          </div>

          <!-- Financial Health + Mascot Studio CTA Card -->
          <div class="pf-card pf-studio-card">
            <div class="pf-studio-top">
              <div class="pf-ring-box" aria-label="Skor Kesehatan Keuangan ${st.health}%">
                <svg viewBox="0 0 52 52" width="58" height="58">
                  <circle cx="26" cy="26" r="22" fill="none" stroke="var(--card-subtle)" stroke-width="5"/>
                  <circle cx="26" cy="26" r="22" fill="none" stroke="var(--main)" stroke-width="5" stroke-linecap="round"
                    stroke-dasharray="138.2" stroke-dashoffset="${ringOffset}" transform="rotate(-90 26 26)"/>
                </svg>
                <span class="pf-ring-val">${st.health}%</span>
              </div>
              <div class="pf-studio-copy">
                <b>Skor Finansial & Maskot</b>
                <p>Hias maskot Duitku dengan topi, kacamata, ekspresi, dan aksesori favoritmu.</p>
              </div>
            </div>
            <button type="button" class="pf-studio-cta" onclick="toggleMascotStudio()">Kustomisasi Maskot</button>
          </div>

          <!-- Bento Stats Grid -->
          <div class="pf-metric-card pf-metric-full">
            <div class="pf-m-icon m-main">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M9 15l2 2 4-4"/></svg>
            </div>
            <div class="pf-m-val">${st.monthTxCount}</div>
            <div class="pf-m-lbl">Transaksi tercatat bulan ini</div>
          </div>

          <div class="pf-metric-grid">
            <div class="pf-metric-card">
              <div class="pf-m-icon m-out">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 4-2 6-2 10a5 5 0 0 0 10 0c0-4-3-7-5-10-1 2-2 3-3 0z"/><path d="M8.5 14.5A3.5 3.5 0 0 0 12 18"/></svg>
              </div>
              <div class="pf-m-val">${st.activeDays}</div>
              <div class="pf-m-lbl">Hari aktif mencatat</div>
            </div>
            <div class="pf-metric-card">
              <div class="pf-m-icon m-in">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              </div>
              <div class="pf-m-val">${st.savPct}%</div>
              <div class="pf-m-lbl">Progres tabungan</div>
            </div>
          </div>

          <!-- Pencapaian (Achievements) -->
          <div class="pf-ach-head">
            <h3>Pencapaian</h3>
            <span class="mute">${st.achievements.filter(a => a.unlocked).length}/${st.achievements.length} terbuka</span>
          </div>
          <div class="pf-ach-grid">
            ${st.achievements.map(a => `
              <div class="pf-ach-item ${a.unlocked ? 'is-unlocked' : ''}">
                <div class="pf-ach-ico">${a.icon}</div>
                <b class="pf-ach-title">${esc(a.title)}</b>
                <span class="pf-ach-desc">${esc(a.desc)}</span>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

function openProfileView() {
  const existing = document.getElementById('duitkuProfileModal');
  if (existing) existing.remove();
  profileStudioOpen = false;
  mascotQuote = '';
  const modal = document.createElement('div');
  modal.id = 'duitkuProfileModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Profil & Maskot Duitku');
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeProfileView();
  });
  document.body.appendChild(modal);
  renderProfileModalContent();
}

function closeProfileView() {
  const m = document.getElementById('duitkuProfileModal');
  if (!m || m.classList.contains('pf-exit')) return;
  m.classList.add('pf-exit');
  setTimeout(() => m.remove(), 200);
}

function toggleMascotStudio() {
  profileStudioOpen = !profileStudioOpen;
  renderProfileModalContent();
}

function setMascotTab(tab: typeof mascotStudioTab) {
  mascotStudioTab = tab;
  renderProfileModalContent();
}

function setMascotOpt(key: keyof MascotConfig, val: string) {
  const cfg = getMascotConfig();
  (cfg as any)[key] = val;
  cfg.customized = true;
  saveMascotConfig(cfg, false);
  renderProfileModalContent();
  const btn = document.querySelector('#duitkuProfileModal .pf-mascot-btn');
  if (btn) {
    btn.classList.remove('is-hop');
    void (btn as HTMLElement).offsetWidth;
    btn.classList.add('is-hop');
  }
}

function randomizeMascot() {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const cfg: MascotConfig = {
    body: pick(['violet', 'cobalt', 'emerald', 'coral', 'amber', 'mint']),
    outfit: pick(['plain', 'bowtie', 'tie', 'scarf', 'bandana']),
    hat: pick(['none', 'sprout', 'crown', 'headband', 'beanie', 'cap']),
    glasses: pick(['none', 'round', 'thick', 'shades', 'monocle']),
    mood: pick(['happy', 'laugh', 'wink', 'cool']),
    item: pick(['star', 'coin', 'card', 'coffee', 'none']),
    bg: pick(['theme', 'sky', 'mint', 'sunset']),
    customized: true
  };
  saveMascotConfig(cfg, false);
  mascotQuote = 'Gaya baru nih!';
  renderProfileModalContent();
}

function saveAndCloseMascotStudio() {
  const cfg = getMascotConfig();
  cfg.customized = true;
  saveMascotConfig(cfg, true);
  profileStudioOpen = false;
  mascotQuote = 'Keren banget!';
  render();
  renderProfileModalContent();
  toast('Gaya maskot berhasil disimpan', 'success');
}

function pokeMascot() {
  const quotes = [
    'Hemat hari ini mantap!',
    'Target tabungan makin dekat!',
    'Siap catat transaksi!',
    'Arus kasmu keren!',
    'Jangan lupa sisihkan tabungan!'
  ];
  mascotQuote = quotes[Math.floor(Math.random() * quotes.length)];
  renderProfileModalContent();
  const btn = document.querySelector('#duitkuProfileModal .pf-mascot-btn');
  if (btn) {
    btn.classList.remove('is-hop');
    void (btn as HTMLElement).offsetWidth;
    btn.classList.add('is-hop');
  }
}

// ====== MODERN SETTINGS & PREFERENCES SHEET ======
type SettingsSubPage = 'root' | 'profile' | 'security' | 'theme' | 'currency' | 'ai' | 'data';
let settingsSubPage: SettingsSubPage = 'root';

const ST_CHEVRON = '<svg class="st-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';

function renderSettingsModalContent() {
  const modal = document.getElementById('duitkuSettingsModal');
  if (!modal) return;
  const u = CURRENT_USER;
  const uname = (u && u.user_metadata && u.user_metadata.username) || '';
  const email = (u && u.email) || '-';
  const cfg = getMascotConfig();
  const hasKey = !!localStorage.getItem('gemini_key');
  const curCode = localStorage.getItem('cur') || 'IDR';

  const titles: Record<SettingsSubPage, string> = {
    root: 'Pengaturan',
    profile: 'Profil & Nama',
    security: 'Kata Sandi & Privasi',
    theme: 'Tampilan & Tema',
    currency: 'Mata Uang',
    ai: 'AI Scanner Struk',
    data: 'Cadangan & Data'
  };

  let bodyHtml = '';
  if (settingsSubPage === 'root') {
    bodyHtml = `
      <button type="button" class="st-banner" onclick="closeSettingsView();openProfileView();toggleMascotStudio()">
        <div class="st-banner-copy">
          <b>Studio Maskot & Profil</b>
          <span>Sesuaikan gaya maskot & lihat pencapaian finansialmu</span>
        </div>
        <div class="st-banner-art" aria-hidden="true">${renderMascotSvg(cfg, 76, 'stban')}</div>
      </button>

      <div class="st-list">
        <button type="button" class="st-row" onclick="setSettingsPage('profile')">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg></span>
          <span class="st-lbl">Profil & Nama</span>
          ${ST_CHEVRON}
        </button>

        <button type="button" class="st-row" onclick="setSettingsPage('security')">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>
          <span class="st-lbl">Kata Sandi & Privasi</span>
          ${ST_CHEVRON}
        </button>

        <button type="button" class="st-row" onclick="setSettingsPage('theme')">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18V3z" fill="currentColor" opacity="0.18"/></svg></span>
          <span class="st-lbl">Tampilan & Tema</span>
          ${ST_CHEVRON}
        </button>

        <button type="button" class="st-row" onclick="setSettingsPage('currency')">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M2.5 12h19M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/></svg></span>
          <span class="st-lbl">Mata Uang</span>
          ${ST_CHEVRON}
        </button>

        <button type="button" class="st-row" onclick="setSettingsPage('ai')">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg></span>
          <span class="st-lbl">AI Scanner Struk</span>
          ${ST_CHEVRON}
        </button>

        <button type="button" class="st-row" onclick="setSettingsPage('data')">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/></svg></span>
          <span class="st-lbl">Cadangan & Ekspor Data</span>
          ${ST_CHEVRON}
        </button>

        <button type="button" class="st-row" onclick="closeSettingsView();closeProfileView();logout()">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></span>
          <span class="st-lbl">Keluar</span>
          ${ST_CHEVRON}
        </button>
      </div>
    `;
  } else if (settingsSubPage === 'profile') {
    bodyHtml = `
      <div class="st-sub-body">
        <div class="st-avatar-box">
          <label for="avatarFileInput" class="st-avatar-wrap" title="Ketuk untuk ganti foto profil">
            ${avatarImgHtml(u, 84)}
            <span class="st-cam-badge">${ICONS.camera}</span>
          </label>
          <input id="avatarFileInput" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;opacity:0" onchange="if(this.files && this.files[0]) { uploadProfilePhoto(this.files[0]).then(() => renderSettingsModalContent()); this.value = ''; }">
          <div id="pf_avatar_status" class="mute" style="margin-top:4px"></div>
          <div class="st-avatar-actions">
            <label for="avatarFileInput" class="outline button-like" style="font-size:12.5px;padding:7px 14px;cursor:pointer">Unggah Foto</label>
            ${u && u.user_metadata && u.user_metadata.avatar_url ? `<button type="button" class="ghost danger" style="font-size:12.5px;padding:7px 12px" onclick="removeAvatar().then(() => renderSettingsModalContent())">Hapus Foto</button>` : ''}
          </div>
        </div>

        <div class="st-field-block">
          <div class="mute" style="margin-bottom:10px">Email terdaftar: <b style="color:var(--ink)">${esc(email)}</b></div>
          <label class="field-label" for="pf_uname">Nama Panggilan / Username</label>
          <input id="pf_uname" placeholder="Masukkan nama panggilan" value="${esc(uname)}">
          <button type="button" class="wl-btn-primary" style="margin-top:10px" onclick="saveUsername().then(() => { renderSettingsModalContent(); renderProfileModalContent(); })">Simpan Perubahan Nama</button>
        </div>
      </div>
    `;
  } else if (settingsSubPage === 'security') {
    bodyHtml = `
      <div class="st-sub-body">
        <div class="st-toggle-card">
          <div>
            <b>Sembunyikan Nominal Saldo</b>
            <div class="mute">Masking angka saldo di Beranda untuk privasi</div>
          </div>
          <button type="button" class="outline" style="padding:8px 14px;font-size:12.5px" onclick="togglePrivacy();renderSettingsModalContent()">${HIDE_NUMS ? 'Aktif' : 'Nonaktif'}</button>
        </div>

        <div class="st-field-block" style="margin-top:16px">
          <b style="display:block;margin-bottom:8px;color:var(--ink)">Ganti Kata Sandi</b>
          <label class="field-label" for="pf_pw1">Kata Sandi Baru</label>
          <input id="pf_pw1" type="password" placeholder="Minimal 6 karakter" autocomplete="new-password">
          <label class="field-label" for="pf_pw2">Konfirmasi Kata Sandi Baru</label>
          <input id="pf_pw2" type="password" placeholder="Ulangi kata sandi baru" autocomplete="new-password">
          <button type="button" class="wl-btn-primary" style="margin-top:10px" onclick="changePassword()">Perbarui Kata Sandi</button>
        </div>
      </div>
    `;
  } else if (settingsSubPage === 'theme') {
    bodyHtml = `<div class="st-sub-body">${themeListHtml()}</div>`;
  } else if (settingsSubPage === 'currency') {
    const curs = [
      ['IDR', 'Rupiah Indonesia (Rp)'],
      ['USD', 'Dolar AS ($)'],
      ['SGD', 'Dolar Singapura (S$)'],
      ['MYR', 'Ringgit Malaysia (RM)'],
      ['EUR', 'Euro (€)'],
      ['JPY', 'Yen Jepang (¥)']
    ];
    bodyHtml = `
      <div class="st-list">
        ${curs.map(([code, name]) => `
          <button type="button" class="st-row" onclick="setCur('${code}');renderSettingsModalContent()">
            <span class="st-cur-code">${code}</span>
            <span class="st-lbl">${name}</span>
            ${curCode === code ? `<span style="color:var(--main);display:flex">${ICONS.check}</span>` : ''}
          </button>
        `).join('')}
      </div>
    `;
  } else if (settingsSubPage === 'ai') {
    bodyHtml = `
      <div class="st-sub-body">
        <div class="st-field-block">
          <p class="mute" style="margin:0 0 12px;line-height:1.5">Dapatkan API Key gratis di <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" style="color:var(--main);font-weight:700">aistudio.google.com</a> untuk hasil pindai struk AI yang lebih akurat.</p>
          <label class="field-label" for="st_gem_key">Google Gemini API Key</label>
          <input id="st_gem_key" type="password" placeholder="${hasKey ? 'API Key tersimpan (isi baru untuk ganti)' : 'Masukkan Gemini API Key (AIzaSy...)'}">
          <button type="button" class="wl-btn-primary" style="margin-top:10px" onclick="saveGeminiKey(document.getElementById('st_gem_key').value);renderSettingsModalContent()">Simpan API Key</button>
        </div>
      </div>
    `;
  } else if (settingsSubPage === 'data') {
    bodyHtml = `
      <div class="st-list">
        <button type="button" class="st-row" onclick="exportXlsx()">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6M9 15l3 3 3-3"/></svg></span>
          <span class="st-lbl">Unduh Laporan Excel (.xlsx)</span>
          ${ST_CHEVRON}
        </button>
        <button type="button" class="st-row" onclick="exportBackupJson()">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></span>
          <span class="st-lbl">Cadangkan Semua Data (JSON)</span>
          ${ST_CHEVRON}
        </button>
        <label class="st-row" style="cursor:pointer">
          <span class="st-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg></span>
          <span class="st-lbl">Pulihkan dari Cadangan JSON</span>
          ${ST_CHEVRON}
          <input type="file" accept=".json" style="display:none" onchange="if(this.files && this.files[0]) restoreBackupJson(this.files[0])">
        </label>
      </div>
    `;
  }

  modal.innerHTML = `
    <div class="st-sheet">
      <div class="st-head">
        <div class="st-head-left">
          ${settingsSubPage !== 'root' ? `<button type="button" class="st-head-btn" onclick="setSettingsPage('root')" aria-label="Kembali">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>` : ''}
        </div>
        <h3 class="st-title">${titles[settingsSubPage]}</h3>
        <div class="st-head-right">
          <button type="button" class="st-head-btn" onclick="closeSettingsView()" aria-label="Tutup Pengaturan">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
      <div class="st-scroll">${bodyHtml}</div>
    </div>
  `;
}

function openSettingsView(page: SettingsSubPage = 'root') {
  const existing = document.getElementById('duitkuSettingsModal');
  if (existing) existing.remove();
  settingsSubPage = page;
  const modal = document.createElement('div');
  modal.id = 'duitkuSettingsModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Pengaturan Duitku');
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSettingsView();
  });
  document.body.appendChild(modal);
  renderSettingsModalContent();
}

function closeSettingsView() {
  const m = document.getElementById('duitkuSettingsModal');
  if (!m || m.classList.contains('st-exit')) return;
  m.classList.add('st-exit');
  setTimeout(() => m.remove(), 200);
}

function setSettingsPage(page: SettingsSubPage) {
  settingsSubPage = page;
  renderSettingsModalContent();
}

// ====== UPCOMING INSTALLMENT & RECURRING REMINDERS (BERANDA) ======
function upcomingRemindersHtml(thisMonth: string): string {
  const paidInstIds = new Set(
    S.tx
      .filter(t => t.installment_id && (t.date || '').slice(0, 7) === thisMonth)
      .map(t => t.installment_id)
  );

  const unpaidInst = S.inst.filter(i => i.paid_months < i.total_months && !paidInstIds.has(i.id));
  const upcomingRec = S.rec.filter(r => r.last_run !== thisMonth);

  if (!unpaidInst.length && !upcomingRec.length) return '';

  const rows: string[] = [];
  for (const i of unpaidInst.slice(0, 3)) {
    rows.push(`
      <div class="rem-row">
        <div class="rem-info">
          <div class="rem-title">${esc(i.name)}</div>
          <div class="rem-sub">Cicilan ${i.paid_months + 1}/${i.total_months} · ${esc(accName(i.account_id))}</div>
        </div>
        <div class="rem-right">
          <b class="out num">${rp(i.monthly_amount)}</b>
          <button type="button" class="rem-pay-btn" onclick="pay('${i.id}')">Bayar</button>
        </div>
      </div>`);
  }

  for (const r of upcomingRec.slice(0, Math.max(0, 4 - rows.length))) {
    rows.push(`
      <div class="rem-row">
        <div class="rem-info">
          <div class="rem-title">${esc(r.name)}</div>
          <div class="rem-sub">Rutin tgl ${r.day_of_month} · ${esc(accName(r.account_id))}</div>
        </div>
        <div class="rem-right">
          <b class="${r.type === 'income' ? 'in' : 'out'} num">${r.type === 'income' ? '+' : '-'}${rp(r.amount)}</b>
        </div>
      </div>`);
  }

  const totalCount = unpaidInst.length + upcomingRec.length;
  return `
    <div class="card reminder-card">
      <div class="rem-head">
        <div>
          <b class="rem-heading">Pengingat Bulan Ini</b>
          <span class="rem-pill">${totalCount} menunggu</span>
        </div>
        ${unpaidInst.length ? `<button type="button" class="ghost-link" onclick="S.tab='inst';render()">Cicilan ›</button>` : ''}
      </div>
      <div class="rem-list">${rows.join('')}</div>
    </div>
  `;
}

// ====== TRANSACTION DETAIL & QUICK-EDIT SHEET ======
function openTxDetail(id: string) {
  const t = S.tx.find(x => x.id === id);
  if (!t) return;
  const existing = document.getElementById('duitkuTxDetailModal');
  if (existing) existing.remove();

  const isIn = t.type === 'income';
  const dateLabel = t.date
    ? new Date(t.date + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '-';

  const modal = document.createElement('div');
  modal.id = 'duitkuTxDetailModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Detail Transaksi');
  modal.innerHTML = `
    <div class="txd-sheet">
      <div class="txd-head">
        <span class="txd-badge ${isIn ? 'is-in' : 'is-out'}">${isIn ? 'Pemasukan' : 'Pengeluaran'}</span>
        <button type="button" class="st-head-btn" onclick="closeTxDetail()" aria-label="Tutup Detail">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="txd-hero">
        <div class="txd-ico ${isIn ? 'tx-in' : 'tx-out'}">${catIcon(t.category)}</div>
        <div class="txd-amount ${isIn ? 'in' : 'out'} num">${isIn ? '+' : '-'}${rp(t.amount)}</div>
        <div class="txd-cat">${esc(t.category || 'Lainnya')}</div>
      </div>

      <div class="txd-meta">
        <div class="txd-row"><span>Tanggal</span><b>${esc(dateLabel)}</b></div>
        <div class="txd-row"><span>Rekening</span><b>${esc(accName(t.account_id))}</b></div>
        <div class="txd-row"><span>Catatan</span><b>${esc(t.note || 'Tidak ada catatan')}</b></div>
      </div>

      <div class="txd-actions">
        <button type="button" class="wl-btn-primary" onclick="closeTxDetail();editRow('transactions','${t.id}')">Edit Transaksi</button>
        <div class="txd-sub-actions">
          <button type="button" class="wl-btn-secondary" onclick="closeTxDetail();duplicateTx('${t.id}')">Duplikat</button>
          <button type="button" class="wl-btn-secondary" onclick="closeTxDetail();openDailyReceipt('${t.date}')">Lihat Struk</button>
        </div>
        <button type="button" class="txd-del-btn" onclick="closeTxDetail();del('transactions','${t.id}')">Hapus Transaksi</button>
      </div>
    </div>
  `;
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeTxDetail();
  });
  document.body.appendChild(modal);
}

function closeTxDetail() {
  const m = document.getElementById('duitkuTxDetailModal');
  if (!m || m.classList.contains('st-exit')) return;
  m.classList.add('st-exit');
  setTimeout(() => m.remove(), 180);
}

async function addSav(p?: string) {
  p = p || 's_';
  if (!v(p + 'name')) return alert('Isi nama tabungan.');
  const t = inIDR(p + 'tgt'); if (t === null) return;
  const payload = { name: v(p + 'name'), target: t > 0 ? t : null };
  const isEdit = editing && editing.table === 'savings';
  const q = isEdit ? sb.from('savings').update(payload).eq('id', editing.id) : sb.from('savings').insert(payload);
  if (await run(q)) {
    if (p[0] === 'q') { showAddSheet = false; addMode = null; editing = null; }
    load();
    showSuccessCelebration({
      title: isEdit ? 'Tabungan\nDiperbarui!' : 'Target Baru\nDibuat!',
      label: t > 0 ? 'TARGET TABUNGAN' : 'POS TABUNGAN',
      value: t > 0 ? rp(t) : payload.name,
      sub: t > 0 ? payload.name : 'Tabungan fleksibel'
    });
  }
}

async function addBudget(p?: string) {
  p = p || 'qb_';
  const cat = v(p + 'cat').trim(); if (!cat) return alert('Isi kategori pengeluaran.');
  const lim = inIDR(p + 'limit'); if (lim === null) return;
  if (!(lim > 0)) return alert('Isi batas nominal budget.');
  const payload = { category: cat, monthly_limit: lim };
  const isEdit = editing && editing.table === 'budgets';
  const q = isEdit ? sb.from('budgets').update(payload).eq('id', editing.id) : sb.from('budgets').insert(payload);
  if (await run(q)) {
    showAddSheet = false; addMode = null; editing = null;
    load();
    showSuccessCelebration({
      title: 'Anggaran\nTersimpan!',
      label: 'BATAS BULANAN',
      value: rp(lim),
      sub: cat
    });
  }
}

async function addRecurring(p?: string) {
  p = p || 'qr_';
  const name = v(p + 'name').trim(); if (!name) return alert('Isi nama transaksi rutin.');
  const amt = inIDR(p + 'amt'); if (amt === null) return;
  const day = +v(p + 'day');
  if (!(amt > 0)) return alert('Isi nominal transaksi.');
  if (!(day >= 1 && day <= 28)) return alert('Tanggal jatuh tempo harus di antara 1 - 28.');
  const payload = { account_id: v(p + 'acc'), name, type: v(p + 'type'), amount: amt, category: v(p + 'cat') || null, day_of_month: day };
  const isEdit = editing && editing.table === 'recurring';
  const q = isEdit ? sb.from('recurring').update(payload).eq('id', editing.id) : sb.from('recurring').insert(payload);
  if (await run(q)) {
    showAddSheet = false; addMode = null; editing = null;
    load();
    showSuccessCelebration({
      title: 'Transaksi Rutin\nAktif!',
      label: `TIAP TANGGAL ${day}`,
      value: rp(amt),
      sub: name
    });
  }
}

async function addTransfer(evt?: Event) {
  const from = v('qf_from'), to = v('qf_to');
  if (!from || !to || from === to) return toast('Pilih dua rekening yang berbeda.', 'warn');
  const amt = inIDR('qf_amt'); 
  if (amt === null || !(amt > 0)) return toast('Isi nominal transfer yang valid.', 'warn');
  const note = v('qf_note').trim(), date = v('qf_date') || today();
  const fromAcc = S.acc.find(a => a.id === from), toAcc = S.acc.find(a => a.id === to);
  
  const targetBtn = (evt && evt.target && (evt.target as any).tagName === 'BUTTON') ? (evt.target as HTMLButtonElement) : document.querySelector('button[onclick*="addTransfer"]') as HTMLButtonElement | null;
  if (targetBtn) { targetBtn.disabled = true; targetBtn.innerText = 'Memproses transfer...'; }
  try {
    const ok1 = await run(sb.from('transactions').insert({ account_id: from, type: 'expense', amount: amt, category: 'Transfer', note: 'Ke ' + (toAcc ? toAcc.name : '') + (note ? ' - ' + note : ''), date }));
    const ok2 = ok1 && await run(sb.from('transactions').insert({ account_id: to, type: 'income', amount: amt, category: 'Transfer', note: 'Dari ' + (fromAcc ? fromAcc.name : '') + (note ? ' - ' + note : ''), date }));
    if (ok2) { 
      showAddSheet = false; 
      addMode = null; 
      load();
      showSuccessCelebration({
        title: 'Transfer\nBerhasil!',
        label: 'NOMINAL TRANSFER',
        value: rp(amt),
        sub: `${fromAcc ? fromAcc.name : ''} → ${toAcc ? toAcc.name : ''}`
      });
    }
  } finally {
    if (targetBtn) { targetBtn.disabled = false; targetBtn.innerText = 'Konfirmasi Transfer'; }
  }
}

async function addAcc(p?: string) {
  p = p || 'a_';
  if (!v(p + 'name')) return alert('Isi nama rekening.');
  const bal = inIDR(p + 'bal'); if (bal === null) return;
  const payload = { name: v(p + 'name'), balance: bal };
  const isEdit = editing && editing.table === 'accounts';
  const q = isEdit ? sb.from('accounts').update(payload).eq('id', editing.id) : sb.from('accounts').insert(payload);
  if (await run(q)) {
    if (p[0] === 'q') { showAddSheet = false; addMode = null; editing = null; }
    load();
    showSuccessCelebration({
      title: isEdit ? 'Rekening\nDiperbarui!' : 'Kartu Rekening\nSiap!',
      label: 'SALDO AWAL',
      value: rp(bal),
      sub: payload.name
    });
  }
}

async function addTx(p?: string) {
  p = p || 't_';
  const amt = inIDR(p + 'amt'); if (amt === null) return;
  if (!(amt > 0)) return alert('Isi nominal transaksi.');
  const payload = { account_id: v(p + 'acc'), type: v(p + 'type'), amount: amt, category: v(p + 'cat') || null, note: v(p + 'note') || null, date: v(p + 'date') || today() };
  const isEdit = editing && editing.table === 'transactions';
  const q = isEdit ? sb.from('transactions').update(payload).eq('id', editing.id) : sb.from('transactions').insert(payload);
  if (await run(q)) {
    if (p[0] === 'q') { showAddSheet = false; addMode = null; editing = null; }
    load();
    showSuccessCelebration({
      title: isEdit ? 'Perubahan\nTersimpan!' : 'Transaksi\nTercatat!',
      label: payload.type === 'income' ? 'PEMASUKAN' : 'PENGELUARAN',
      value: (payload.type === 'income' ? '+' : '-') + rp(amt),
      sub: `${accName(payload.account_id)} · ${payload.category || 'Lainnya'}`,
      tone: payload.type === 'income' ? 'in' : 'out'
    });
  }
}

async function addInst(p?: string) {
  p = p || 'i_';
  const mo = inIDR(p + 'amt'); if (mo === null) return;
  if (!v(p + 'name') || !(mo > 0) || !(+v(p + 'tot') > 0)) return alert('Lengkapi data cicilan.');
  const payload = { account_id: v(p + 'acc'), name: v(p + 'name'), monthly_amount: mo, total_months: +v(p + 'tot'), paid_months: Math.min(+v(p + 'paid') || 0, +v(p + 'tot')) };
  const isEdit = editing && editing.table === 'installments';
  const q = isEdit ? sb.from('installments').update(payload).eq('id', editing.id) : sb.from('installments').insert(payload);
  if (await run(q)) {
    if (p[0] === 'q') { showAddSheet = false; addMode = null; editing = null; }
    load();
    showSuccessCelebration({
      title: isEdit ? 'Cicilan\nDiperbarui!' : 'Cicilan\nTercatat!',
      label: 'CICILAN / BULAN',
      value: rp(mo),
      sub: `${payload.name} · ${payload.total_months} bulan`
    });
  }
}

async function saveUsername() {
  const name = v('pf_uname').trim();
  if (!name) return alert('Isi username.');
  const { data, error } = await sb.auth.updateUser({ data: { username: name } });
  if (error) return alert(error.message);
  CURRENT_USER = data.user;
  (window as any).CURRENT_USER = CURRENT_USER;
  toast('Username berhasil disimpan', 'success');
  render();
}

async function changePassword() {
  const p1 = v('pf_pw1'), p2 = v('pf_pw2');
  if (p1.length < 6) return alert('Password baru minimal 6 karakter.');
  if (p1 !== p2) return alert('Konfirmasi password baru tidak cocok.');
  const { error } = await sb.auth.updateUser({ password: p1 });
  if (error) return alert(error.message);
  const el1 = $('pf_pw1') as HTMLInputElement | null;
  const el2 = $('pf_pw2') as HTMLInputElement | null;
  if (el1) el1.value = '';
  if (el2) el2.value = '';
  toast('Kata sandi berhasil diperbarui', 'success');
}

async function pay(id: string) {
  const i = S.inst.find(x => x.id === id);
  if (!i || i.paid_months >= i.total_months) return;
  if (!confirm(`Bayar cicilan ${i.name} sebesar ${rp(i.monthly_amount)} dari ${accName(i.account_id)}?`)) return;
  const ok = await run(sb.from('transactions').insert({ account_id: i.account_id, installment_id: i.id, type: 'expense', amount: i.monthly_amount, category: 'Cicilan', note: i.name, date: today() }));
  if (ok && await run(sb.from('installments').update({ paid_months: i.paid_months + 1 }).eq('id', id))) {
    load();
    showSuccessCelebration({
      title: 'Cicilan\nTerbayar!',
      label: 'PEMBAYARAN BULAN INI',
      value: rp(i.monthly_amount),
      sub: `${i.name} · ${i.paid_months + 1}/${i.total_months} bulan`,
      tone: 'out'
    });
  }
}

async function del(table: string, id: string) {
  if (!confirm('Hapus data ini secara permanen?')) return;
  if (await run(sb.from(table).delete().eq('id', id))) { toast('Data telah dihapus', 'success'); load(); }
}

// ====== GLOBAL WINDOW BINDINGS (UNTUK INTERAKSI HTML INLINE) ======
function bindWindowGlobals() {
  if (typeof window === 'undefined') return;
  const globals: Record<string, any> = {
    S, sb, CURRENT_USER, v, $, rp, esc, inIDR, toCurVal, today, ym,
    accBal, accName, savBal, savTotal, render, toggleAddSheet,
    goAdd, openTransfer, addTransfer,
    togglePrivacy: () => { togglePrivacy(); render(); },
    toggleThemeSheet, changeMonth, pickMonth, pickTheme, selectTxType,
    pickCat, handleSearch, setTxFilter, clearTxFilter, editRow, del,
    addTx, addAcc, addInst, addSav, addBudget, addRecurring, pay,
    openSavModal, execSavMove, submitSavMove: execSavMove, filterByAcc,
    uploadProfilePhoto, setPresetAvatar, removeAvatar, saveUsername, changePassword,
    logout, login, signup, sendReset, finishRecovery, toggleForgot,
    openAuthSheet, closeAuthSheet, setAuthStep,
    promptGeminiKey, saveGeminiKey, scanReceipt, printMonthlyReport, closePrintModal,
    openDailyReceipt, closeReceiptModal, copyDailyReceiptText,
    showSuccessCelebration, closeSuccessCelebration,
    openProfileView, closeProfileView, toggleMascotStudio, setMascotTab, setMascotOpt, randomizeMascot, saveAndCloseMascotStudio, pokeMascot,
    openSettingsView, closeSettingsView, setSettingsPage, renderSettingsModalContent, renderProfileModalContent,
    openTxDetail, closeTxDetail,
    openReportInNewTab: () => (window as any).openReportInNewTab && (window as any).openReportInNewTab(),
    exportXlsx, importCsv, downloadSampleCsv, exportBackupJson, restoreBackupJson,
    setTxPreset, setTxTypeFilter, clearSearchInput,
    setInstFilter, setSettingsTab, setCur, tossDeckCard, jumpDeckTo,
    dismissOnboard, duplicateTx, formatInputCurrency
  };

  for (const [key, val] of Object.entries(globals)) {
    try {
      (window as any)[key] = val;
    } catch(err) {
      console.warn(`Gagal bind window.${key}:`, err);
    }
  }

  try {
    Object.defineProperty(window, 'S', { get: () => S, configurable: true });
    Object.defineProperty(window, 'sb', { get: () => sb, set: (val) => { sb = val; }, configurable: true });
    Object.defineProperty(window, 'CURRENT_USER', { get: () => CURRENT_USER, set: (val) => { CURRENT_USER = val; }, configurable: true });
  } catch(e) {}
}

// Bind SEMUA fungsi ke window SEBELUM Supabase atau render dijalankan
bindWindowGlobals();

if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const txdM = document.getElementById('duitkuTxDetailModal');
      if (txdM) { closeTxDetail(); return; }
      const stM = document.getElementById('duitkuSettingsModal');
      if (stM) { closeSettingsView(); return; }
      const celM = document.getElementById('duitkuSuccessModal');
      if (celM) { closeSuccessCelebration(); return; }
      const pfM = document.getElementById('duitkuProfileModal');
      if (pfM) { closeProfileView(); return; }
      const rcptM = document.getElementById('duitkuReceiptModal');
      if (rcptM) { closeReceiptModal(); return; }
      const savM = document.getElementById('savModal');
      if (savM) { savM.remove(); return; }
      const printM = document.getElementById('duitkuPrintModal');
      if (printM) { closePrintModal(); return; }
      if (showAddSheet) { toggleAddSheet(false); return; }
      if (showThemeSheet) { toggleThemeSheet(false); return; }
      if (authSheetOpen) { closeAuthSheet(); return; }
    }
  });
}

fetchRates();
initSupabase();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// Global window declarations for TypeScript check
declare global {
  interface Window {
    S: any;
    sb: any;
    CURRENT_USER: any;
    render: () => void;
    toggleAddSheet: (v: boolean) => void;
    goAdd: (mode: string | null) => void;
    openTransfer: () => void;
    togglePrivacy: () => void;
    toggleThemeSheet: (v: boolean) => void;
    changeMonth: (delta: number) => void;
    pickMonth: (el: HTMLInputElement) => void;
    pickTheme: (theme: string) => void;
    selectTxType: (type: string, btn?: HTMLElement) => void;
    pickCat: (c: string, targetId: string, chipEl?: HTMLElement) => void;
    handleSearch: (q: string) => void;
    setTxFilter: (key: any, val: string) => void;
    clearTxFilter: () => void;
    editRow: (table: string, id: string) => void;
    del: (table: string, id: string) => void;
    addTx: (p?: string) => void;
    addAcc: (p?: string) => void;
    addInst: (p?: string) => void;
    addSav: (p?: string) => void;
    addBudget: (p?: string) => void;
    addRecurring: (p?: string) => void;
    addTransfer: (evt?: Event) => void;
    pay: (id: string) => void;
    openSavModal: (id: string, action: string) => void;
    submitSavMove: (id: string, action: string) => void;
    execSavMove: (id: string, action: string) => void;
    filterByAcc: (id: string) => void;
    uploadProfilePhoto: (file: File) => void;
    setPresetAvatar: (av: string) => void;
    removeAvatar: (id?: string) => void;
    saveUsername: () => void;
    changePassword: () => void;
    logout: () => void;
    login: () => void;
    signup: () => void;
    sendReset: () => void;
    finishRecovery: () => void;
    toggleForgot: (v: boolean) => void;
    openAuthSheet: (step?: 'choice' | 'login' | 'register' | 'forgot') => void;
    closeAuthSheet: () => void;
    setAuthStep: (step: 'choice' | 'login' | 'register' | 'forgot') => void;
    promptGeminiKey: () => void;
    saveGeminiKey: (key: string) => void;
    scanReceipt: (file: File, p?: string) => void;
    printMonthlyReport: (m?: string) => void;
    closePrintModal: () => void;
    openDailyReceipt: (dateStr: string) => void;
    closeReceiptModal: () => void;
    copyDailyReceiptText: (dateStr: string) => void;
    showSuccessCelebration: (opts: { title: string; label: string; value: string; sub?: string; tone?: 'main' | 'in' | 'out' }) => void;
    closeSuccessCelebration: () => void;
    openProfileView: () => void;
    closeProfileView: () => void;
    toggleMascotStudio: () => void;
    setMascotTab: (tab: any) => void;
    setMascotOpt: (key: any, val: string) => void;
    randomizeMascot: () => void;
    saveAndCloseMascotStudio: () => void;
    pokeMascot: () => void;
    openSettingsView: (page?: any) => void;
    closeSettingsView: () => void;
    setSettingsPage: (page: any) => void;
    renderSettingsModalContent: () => void;
    renderProfileModalContent: () => void;
    openTxDetail: (id: string) => void;
    closeTxDetail: () => void;
    openReportInNewTab: () => void;
    exportXlsx: () => void;
    importCsv: (file: File) => void;
    downloadSampleCsv: () => void;
    exportBackupJson: () => void;
    restoreBackupJson: (file: File) => void;
    setTxPreset: (preset: 'all' | 'today' | '7d' | 'month') => void;
    setTxTypeFilter: (type: 'all' | 'income' | 'expense') => void;
    clearSearchInput: () => void;
    setInstFilter: (filter: 'active' | 'done') => void;
    setSettingsTab: (tab: string) => void;
    setCur: (cur: string) => void;
    tossDeckCard: (deckId: string, dir: 1 | -1) => void;
    jumpDeckTo: (deckId: string, targetIdx: number) => void;
    dismissOnboard: () => void;
    duplicateTx: (id: string) => void;
    formatInputCurrency: (el: HTMLInputElement | null) => void;
  }
}
