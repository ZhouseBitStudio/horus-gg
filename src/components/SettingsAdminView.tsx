import React, { useEffect, useState } from 'react';
import {
  Ban,
  Bell,
  BellOff,
  Check,
  Globe,
  KeyRound,
  Loader2,
  LogOut,
  Moon,
  Plus,
  Power,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import type { Lang } from '../types';
import {
  adminBanEmail,
  adminDeleteCreator,
  adminSaveCreator,
  adminUnbanEmail,
  fetchAdminOverview,
  type AdminOverviewData,
  type AuthUser,
} from '../utils/authClient';
import { subscribeToFavoriteLivePush, unsubscribeFromLivePush } from '../utils/pushClient';

interface SettingsAdminViewProps {
  lang: Lang;
  theme: 'dark' | 'light';
  onToggleLang: () => void;
  onToggleTheme: () => void;
  authUser: AuthUser | null;
  isAdmin: boolean;
  onOpenAuth: () => void;
  onLogout: () => Promise<void> | void;
  onOverridesChanged?: () => void;
}

export const SettingsAdminView: React.FC<SettingsAdminViewProps> = ({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  authUser,
  isAdmin,
  onOpenAuth,
  onLogout,
  onOverridesChanged,
}) => {
  const isAr = lang !== 'en';

  const [fabHidden, setFabHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem('horus_fab_hidden_v1') === '1';
    } catch {
      return false;
    }
  });
  const [notifyOn, setNotifyOn] = useState<boolean>(() => {
    try {
      return typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('horus_live_notify_enabled') === '1';
    } catch {
      return false;
    }
  });
  const [notifyMsg, setNotifyMsg] = useState<string | null>(null);

  // Admin state (collapsed by default for a clean Settings page; only rendered for admin)
  const [adminExpanded, setAdminExpanded] = useState(false);
  const [adminTab, setAdminTab] = useState<'users' | 'creators' | 'ai'>('users');
  const [adminData, setAdminData] = useState<AdminOverviewData | null>(null);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminMsg, setAdminMsg] = useState<string | null>(null);

  // External AI Providers state
  type PublicAiProvider = {
    id: string;
    label: string;
    baseUrl: string;
    apiKeyMasked: string;
    model: string;
    supportsVision: boolean;
    enabled: boolean;
    priority: number;
    tokenLimit: number;
    tokensUsed: number;
    remainingTokens: number | null;
    percentUsed: number | null;
    requestsCount: number;
    lastStatus: string;
    lastError: string;
    lastUsedAt: number | null;
  };
  const [aiProviders, setAiProviders] = useState<PublicAiProvider[]>([]);
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const [aiLabel, setAiLabel] = useState('');
  const [aiBaseUrl, setAiBaseUrl] = useState('https://openrouter.ai/api/v1');
  const [aiKey, setAiKey] = useState('');
  const [aiModel, setAiModel] = useState('');
  const [aiTokenLimit, setAiTokenLimit] = useState('1000000');
  const [aiPriority, setAiPriority] = useState('1');
  const [aiVision, setAiVision] = useState(false);

  const loadAiProviders = async () => {
    if (!isAdmin) return;
    try {
      const res = await fetch('/api/admin/ai-providers', { credentials: 'include' });
      const data = (await res.json()) as { ok?: boolean; providers?: PublicAiProvider[] };
      if (data.ok && Array.isArray(data.providers)) setAiProviders(data.providers);
    } catch {
      // ignore
    }
  };

  // Ban form
  const [banEmailInput, setBanEmailInput] = useState('');
  const [banReasonInput, setBanReasonInput] = useState('');

  // Add creator form
  const [cName, setCName] = useState('');
  const [cNameAr, setCNameAr] = useState('');
  const [cGame, setCGame] = useState<'wild-rift' | 'lol-pc' | 'valorant'>('wild-rift');
  const [cRole, setCRole] = useState('Streamer');
  const [cCountry, setCCountry] = useState('EG');
  const [cAvatar, setCAvatar] = useState('');
  const [cTwitch, setCTwitch] = useState('');
  const [cKick, setCKick] = useState('');
  const [cYoutube, setCYoutube] = useState('');
  const [cTiktok, setCTiktok] = useState('');
  const [cFacebook, setCFacebook] = useState('');
  const [cBio, setCBio] = useState('');

  const loadAdmin = async () => {
    if (!isAdmin) return;
    try {
      const res = await fetchAdminOverview();
      if (res.ok) setAdminData(res);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void loadAdmin();
      void loadAiProviders();
    }
  }, [isAdmin]);

  return (
    <div className="page-wrap py-6 sm:py-8 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--brand-gold)' }}>
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black">{isAr ? 'الإعدادات والتحكم' : 'Settings & Control Panel'}</h1>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {isAr ? 'تخصيص الموقع، الحساب، الإشعارات، وأيقونة سوبك' : 'Customize site, account, alerts, and Sobek AI'}
            </p>
          </div>
        </div>
      </div>

      {/* General Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Account Card */}
        <div className="p-4 sm:p-5 rounded-2xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-black">
              <User className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
              <span>{isAr ? 'الحساب' : 'Account'}</span>
            </div>
            {isAdmin && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-400">
                ADMIN
              </span>
            )}
          </div>
          {authUser ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{authUser.username}</div>
                <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{authUser.email}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer hover:bg-white/5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {isAr ? 'تعديل' : 'Edit'}
                </button>
                <button
                  type="button"
                  onClick={() => void onLogout()}
                  className="px-3 py-2 rounded-lg text-xs font-bold border border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer inline-flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isAr ? 'خروج' : 'Logout'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {isAr ? 'سجل دخول عشان تحفظ بياناتك بين أجهزتك' : 'Sign in to keep your data across devices'}
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
              >
                {isAr ? 'تسجيل الدخول' : 'Sign In'}
              </button>
            </div>
          )}
        </div>

        {/* Language & Theme */}
        <div className="p-4 sm:p-5 rounded-2xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-sm font-black">{isAr ? 'اللغة والمظهر' : 'Language & Theme'}</div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-white/5"
              style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
            >
              <Globe className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />
              <span>{lang === 'ar' ? 'العربية (تبديل لـ EN)' : 'English (Switch to عربي)'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-white/5"
              style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
              <span>{theme === 'dark' ? (isAr ? 'الوضع النهاري' : 'Light Mode') : (isAr ? 'الوضع الليلي' : 'Dark Mode')}</span>
            </button>
          </div>
        </div>

        {/* Floating Horus Icon */}
        <div className="p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="text-sm font-black">{isAr ? 'أيقونة سوبك AI العائمة' : 'Floating Sobek AI Icon'}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {isAr ? 'إظهار/إخفاء الأيقونة أو إرجاعها لمكانها الافتراضي' : 'Show/hide or reset floating icon position'}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !fabHidden;
                setFabHidden(next);
                try {
                  localStorage.setItem('horus_fab_hidden_v1', next ? '1' : '0');
                  window.dispatchEvent(new Event('horus:prefs-synced'));
                  window.dispatchEvent(new Event('horus:cloud-sync-needed'));
                } catch {}
              }}
              className="px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer"
              style={{
                backgroundColor: !fabHidden ? 'var(--brand-gold)' : 'var(--bg-muted)',
                color: !fabHidden ? 'var(--on-brand)' : 'var(--text-secondary)',
              }}
            >
              {!fabHidden ? (isAr ? 'ظاهرة' : 'Visible') : (isAr ? 'مخفية' : 'Hidden')}
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('horus_fab_pos_v1');
                  window.dispatchEvent(new Event('horus:prefs-synced'));
                } catch {}
              }}
              title={isAr ? 'إرجاع المكان الافتراضي' : 'Reset position'}
              className="p-2 rounded-lg border cursor-pointer hover:bg-white/5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Notifications */}
        <div className="p-4 sm:p-5 rounded-2xl border space-y-2" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-black">{isAr ? 'إشعارات البث المباشر' : 'Live Stream Alerts'}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {isAr ? 'تنبيهك على الجهاز أول ما ستريمر مفضل يطلع لايف' : 'Notify on device when favorite streamers go live'}
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                setNotifyMsg(null);
                if (notifyOn) {
                  await unsubscribeFromLivePush();
                  try { localStorage.setItem('horus_live_notify_enabled', '0'); } catch {}
                  setNotifyOn(false);
                  return;
                }
                let favs: string[] = [];
                try {
                  favs = JSON.parse(localStorage.getItem('horus_live_notify_ids') || localStorage.getItem('rift_val_saved') || '[]');
                } catch {}
                const res = await subscribeToFavoriteLivePush(Array.isArray(favs) ? favs : []);
                if (res.ok) {
                  try { localStorage.setItem('horus_live_notify_enabled', '1'); } catch {}
                  setNotifyOn(true);
                  setNotifyMsg(isAr ? (res.messageAr || 'تم تفعيل الإشعارات') : (res.messageEn || 'Alerts enabled'));
                } else {
                  setNotifyMsg(isAr ? (res.messageAr || 'تعذر تفعيل الإشعارات') : (res.messageEn || 'Could not enable alerts'));
                }
              }}
              className="px-3.5 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              style={{
                backgroundColor: notifyOn ? 'var(--brand-gold)' : 'var(--bg-muted)',
                color: notifyOn ? 'var(--on-brand)' : 'var(--text-secondary)',
              }}
            >
              {notifyOn ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              <span>{notifyOn ? (isAr ? 'مفعلة' : 'On') : (isAr ? 'مقفولة' : 'Off')}</span>
            </button>
          </div>
          {notifyMsg && <p className="text-xs text-amber-400">{notifyMsg}</p>}
        </div>
      </div>

      {/* ADMIN-ONLY CONTROL PANEL (Strictly hidden unless isAdmin === true, collapsed by default) */}
      {isAdmin && (
        <div className="p-5 sm:p-6 rounded-2xl border space-y-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'rgba(205, 174, 110, 0.45)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setAdminExpanded((v) => !v)}
              className="flex items-center gap-2.5 text-start cursor-pointer"
            >
              <Shield className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
              <div>
                <h2 className="text-base font-black">{isAr ? 'لوحة تحكم الأدمن' : 'Admin Control Panel'}</h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {isAr ? 'إدارة الحسابات والحظر، وإضافة ستريمرز للموقع' : 'Manage users/bans and publish streamers'}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setAdminExpanded((v) => !v)}
              className="px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer"
              style={{ backgroundColor: adminExpanded ? 'var(--bg-base)' : 'var(--brand-gold)', color: adminExpanded ? 'var(--text-primary)' : 'var(--on-brand)' }}
            >
              {adminExpanded ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'فتح الإدارة' : 'Open Admin')}
            </button>
          </div>

          {adminExpanded && (
            <>
              <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                {([
                  { id: 'users' as const, label: isAr ? 'المستخدمين والحظر' : 'Users & Bans', icon: <Users className="w-3.5 h-3.5" /> },
                  { id: 'creators' as const, label: isAr ? 'إضافة ستريمر' : 'Add Streamer', icon: <Plus className="w-3.5 h-3.5" /> },
                  { id: 'ai' as const, label: isAr ? 'مزوّدات AI (API)' : 'AI API Keys', icon: <KeyRound className="w-3.5 h-3.5" /> },
                ]).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { setAdminTab(t.id); setAdminMsg(null); }}
                    className="px-3.5 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: adminTab === t.id ? 'var(--brand-gold)' : 'var(--bg-base)',
                      color: adminTab === t.id ? 'var(--on-brand)' : 'var(--text-secondary)',
                    }}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

          {adminMsg && (
            <div className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{adminMsg}</span>
            </div>
          )}

          {adminTab === 'users' && (
            <div className="space-y-4">
              <form
                className="flex flex-col sm:flex-row gap-2.5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!banEmailInput.trim()) return;
                  setAdminBusy(true);
                  const res = await adminBanEmail(banEmailInput, banReasonInput);
                  setAdminBusy(false);
                  if (res.ok) {
                    setAdminMsg(isAr ? `تم حظر ${banEmailInput}` : `Banned ${banEmailInput}`);
                    setBanEmailInput('');
                    setBanReasonInput('');
                    void loadAdmin();
                  } else {
                    setAdminMsg(res.error || 'Error');
                  }
                }}
              >
                <input
                  type="email"
                  required
                  value={banEmailInput}
                  onChange={(e) => setBanEmailInput(e.target.value)}
                  aria-label={isAr ? 'الإيميل المراد حظره' : 'Email to ban'}
                  placeholder={isAr ? 'اكتب الإيميل لحظره...' : 'Email to ban...'}
                  dir="ltr"
                  className="flex-1 px-3 py-2.5 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
                  value={banReasonInput}
                  onChange={(e) => setBanReasonInput(e.target.value)}
                  aria-label={isAr ? 'سبب الحظر' : 'Ban reason'}
                  placeholder={isAr ? 'السبب (اختياري)' : 'Reason (optional)'}
                  className="sm:w-48 px-3 py-2.5 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-red-500 text-white hover:bg-red-600 cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حظر الإيميل' : 'Ban Email'}</span>
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-black">{isAr ? `المسجلين (${adminData?.users.length ?? 0})` : `Registered Users (${adminData?.users.length ?? 0})`}</div>
                  <div className="max-h-56 overflow-y-auto space-y-1.5">
                    {(adminData?.users || []).map((u) => (
                      <div key={u.id} className="flex items-center justify-between gap-2 p-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-surface)' }}>
                        <div className="min-w-0">
                          <div className="font-bold truncate">{u.username}</div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{u.email}</div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminBanEmail(u.email, 'Banned by admin');
                            setAdminMsg(isAr ? `تم حظر ${u.email}` : `Banned ${u.email}`);
                            void loadAdmin();
                          }}
                          className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-red-500/15 text-red-400 hover:bg-red-500/25 cursor-pointer shrink-0"
                        >
                          {isAr ? 'حظر' : 'Ban'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-black">{isAr ? `المحظورين (${adminData?.banned.length ?? 0})` : `Banned Emails (${adminData?.banned.length ?? 0})`}</div>
                  <div className="max-h-56 overflow-y-auto space-y-1.5">
                    {(adminData?.banned || []).length === 0 ? (
                      <div className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
                        {isAr ? 'مفيش إيميلات محظورة' : 'No banned emails'}
                      </div>
                    ) : (
                      (adminData?.banned || []).map((b) => (
                        <div key={b.email} className="flex items-center justify-between gap-2 p-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-surface)' }}>
                          <div className="min-w-0">
                            <div className="font-bold truncate">{b.email}</div>
                            {b.reason && <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{b.reason}</div>}
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminUnbanEmail(b.email);
                              setAdminMsg(isAr ? `تم فك حظر ${b.email}` : `Unbanned ${b.email}`);
                              void loadAdmin();
                            }}
                            className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 cursor-pointer shrink-0"
                          >
                            {isAr ? 'فك الحظر' : 'Unban'}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {adminTab === 'ai' && (
            <div className="space-y-4">
              <div className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isAr
                  ? 'أضف أي API متوافق مع OpenAI أو Anthropic Claude (مثل Free Model / OpenRouter / Groq / Together / api.anthropic.com) — سوبك بيتعرف تلقائي على Anthropic وبيستخدمهم بالترتيب ويتابع استهلاك التوكنز ولو واحد خلص بيحوّل للي بعده.'
                  : 'Add any OpenAI-compatible or native Anthropic Claude API (Free Model, OpenRouter, Groq, Together, api.anthropic.com). Sobek auto-detects Anthropic, tracks token usage, and fails over automatically on 429/quota errors.'}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { name: 'Free Model (Claude)', url: 'https://openrouter.ai/api/v1', model: 'anthropic/claude-sonnet-4', limit: '1000000', vision: true },
                  { name: 'Anthropic Claude', url: 'https://api.anthropic.com/v1', model: 'claude-sonnet-4-20250514', limit: '1000000', vision: true },
                  { name: 'OpenRouter Free', url: 'https://openrouter.ai/api/v1', model: 'meta-llama/llama-3.3-70b-instruct:free', limit: '1000000', vision: false },
                  { name: 'Groq', url: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', limit: '500000', vision: false },
                  { name: 'xAI Grok', url: 'https://api.x.ai/v1', model: 'grok-2-vision-1212', limit: '1000000', vision: true },
                  { name: 'Together AI', url: 'https://api.together.xyz/v1', model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo-Free', limit: '1000000', vision: false },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setAiLabel(preset.name);
                      setAiBaseUrl(preset.url);
                      setAiModel(preset.model);
                      setAiTokenLimit(preset.limit);
                      setAiVision(preset.vision);
                    }}
                    className="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer hover:bg-white/[0.06]"
                    style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  >
                    + {preset.name}
                  </button>
                ))}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAdminBusy(true);
                  setAdminMsg(null);
                  try {
                    const res = await fetch('/api/admin/ai-providers', {
                      method: 'POST',
                      credentials: 'include',
                      headers: { 'content-type': 'application/json' },
                      body: JSON.stringify({
                        label: aiLabel.trim(),
                        baseUrl: aiBaseUrl.trim(),
                        apiKey: aiKey.trim(),
                        model: aiModel.trim(),
                        tokenLimit: Number(aiTokenLimit) || 0,
                        priority: Number(aiPriority) || 10,
                        supportsVision: aiVision,
                      }),
                    });
                    const data = (await res.json()) as { ok?: boolean; error?: string };
                    if (data.ok) {
                      setAdminMsg(isAr ? 'تمت إضافة الـ API بنجاح — جرب تضغط «تجربة» للتأكد.' : 'API provider added — click Test to verify.');
                      setAiLabel('');
                      setAiKey('');
                      setAiModel('');
                      await loadAiProviders();
                    } else {
                      setAdminMsg(data.error || 'Error');
                    }
                  } finally {
                    setAdminBusy(false);
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-xl border"
                style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
              >
                <input
                  required
                  value={aiLabel}
                  onChange={(e) => setAiLabel(e.target.value)}
                  placeholder={isAr ? 'الاسم (مثال: Free Model 1M)' : 'Label (e.g. Free Model 1M)'}
                  className="px-3 py-2 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  required
                  dir="ltr"
                  value={aiBaseUrl}
                  onChange={(e) => setAiBaseUrl(e.target.value)}
                  placeholder="https://openrouter.ai/api/v1"
                  className="px-3 py-2 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  required
                  dir="ltr"
                  type="password"
                  value={aiKey}
                  onChange={(e) => setAiKey(e.target.value)}
                  placeholder="API Key (sk-...)"
                  className="px-3 py-2 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  required
                  dir="ltr"
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  placeholder={isAr ? 'اسم الموديل (مثال: gpt-4o-mini)' : 'Model ID'}
                  className="px-3 py-2 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  dir="ltr"
                  type="number"
                  min={0}
                  value={aiTokenLimit}
                  onChange={(e) => setAiTokenLimit(e.target.value)}
                  placeholder={isAr ? 'حد التوكنز (مثال: 1000000)' : 'Token limit (0 = unlimited)'}
                  className="px-3 py-2 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  dir="ltr"
                  type="number"
                  min={1}
                  max={999}
                  value={aiPriority}
                  onChange={(e) => setAiPriority(e.target.value)}
                  placeholder={isAr ? 'الأولوية (1 = الأول)' : 'Priority (1 = first)'}
                  className="px-3 py-2 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <label className="sm:col-span-2 flex items-center gap-2 text-xs font-bold cursor-pointer select-none" style={{ color: 'var(--text-primary)' }}>
                  <input type="checkbox" checked={aiVision} onChange={(e) => setAiVision(e.target.checked)} />
                  <span>{isAr ? 'يدعم تحليل الصور (Vision)' : 'Supports image analysis (Vision)'}</span>
                </label>
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="sm:col-span-2 py-2.5 rounded-lg text-xs font-black cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
                >
                  {isAr ? 'حفظ الـ API في القائمة' : 'Save API Provider'}
                </button>
              </form>

              <div className="space-y-2.5">
                {aiProviders.length === 0 ? (
                  <div className="text-xs text-center py-4 rounded-xl border" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-base)' }}>
                    {isAr ? 'مفيش APIs خارجية مضافة لسه — سوبك شغال حالياً بالمفاتيح الأساسية.' : 'No external APIs added yet.'}
                  </div>
                ) : (
                  aiProviders.map((p) => {
                    const pct = p.percentUsed ?? 0;
                    const quotaDone = p.lastStatus === 'quota' || (p.tokenLimit > 0 && p.tokensUsed >= p.tokenLimit);
                    const statusBadge = quotaDone
                      ? { text: isAr ? 'الباقة خلصت (429)' : 'Quota exhausted', cls: 'text-amber-400 bg-amber-500/10 border-amber-500/30' }
                      : p.lastStatus === 'ok'
                      ? { text: isAr ? 'شغال' : 'Working', cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' }
                      : p.lastStatus === 'error'
                      ? { text: isAr ? 'خطأ' : 'Error', cls: 'text-rose-400 bg-rose-500/10 border-rose-500/30' }
                      : { text: isAr ? 'لم يُختبر بعد' : 'Not tested', cls: 'text-zinc-300 bg-white/5 border-white/10' };
                    return (
                      <div
                        key={p.id}
                        className={`p-3.5 rounded-xl border space-y-2.5 ${p.enabled ? '' : 'opacity-60'}`}
                        style={{ backgroundColor: 'var(--bg-base)', borderColor: quotaDone ? 'rgba(245,158,11,0.35)' : 'var(--border-subtle)' }}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-black" style={{ color: 'var(--text-primary)' }}>{p.label}</span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/5" style={{ color: 'var(--text-secondary)' }}>#{p.priority}</span>
                              {p.supportsVision && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 text-sky-300 inline-flex items-center gap-1">
                                  <Sparkles className="w-2.5 h-2.5" /> Vision
                                </span>
                              )}
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge.cls}`}>
                                {statusBadge.text}
                              </span>
                            </div>
                            <div dir="ltr" className="text-[11px] font-mono-code truncate" style={{ color: 'var(--text-secondary)' }}>
                              {p.model} · {p.apiKeyMasked}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={aiBusyId === p.id}
                              onClick={async () => {
                                setAiBusyId(p.id);
                                setAdminMsg(null);
                                try {
                                  const res = await fetch('/api/admin/ai-providers/test', {
                                    method: 'POST',
                                    credentials: 'include',
                                    headers: { 'content-type': 'application/json' },
                                    body: JSON.stringify({ id: p.id }),
                                  });
                                  const data = (await res.json()) as { ok?: boolean; reply?: string; error?: string };
                                  setAdminMsg(
                                    data.ok
                                      ? isAr ? `✅ ${p.label} شغال! الرد: ${data.reply || 'OK'}` : `✅ ${p.label} OK`
                                      : `❌ ${p.label}: ${data.error || 'Error'}`
                                  );
                                  await loadAiProviders();
                                } finally {
                                  setAiBusyId(null);
                                }
                              }}
                              className="px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer hover:bg-white/[0.06] inline-flex items-center gap-1"
                              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                            >
                              {aiBusyId === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                              <span>{isAr ? 'تجربة' : 'Test'}</span>
                            </button>
                            <button
                              type="button"
                              title={p.enabled ? (isAr ? 'إيقاف' : 'Disable') : (isAr ? 'تفعيل' : 'Enable')}
                              onClick={async () => {
                                await fetch('/api/admin/ai-providers', {
                                  method: 'PATCH',
                                  credentials: 'include',
                                  headers: { 'content-type': 'application/json' },
                                  body: JSON.stringify({ id: p.id, enabled: !p.enabled }),
                                });
                                await loadAiProviders();
                              }}
                              className="p-1.5 rounded-lg border cursor-pointer hover:bg-white/[0.06]"
                              style={{ borderColor: 'var(--border-subtle)', color: p.enabled ? '#34d399' : 'var(--text-secondary)' }}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title={isAr ? 'تصفير عداد التوكنز' : 'Reset usage'}
                              onClick={async () => {
                                await fetch('/api/admin/ai-providers', {
                                  method: 'PATCH',
                                  credentials: 'include',
                                  headers: { 'content-type': 'application/json' },
                                  body: JSON.stringify({ id: p.id, resetUsage: true }),
                                });
                                await loadAiProviders();
                              }}
                              className="p-1.5 rounded-lg border cursor-pointer hover:bg-white/[0.06]"
                              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title={isAr ? 'حذف' : 'Delete'}
                              onClick={async () => {
                                await fetch(`/api/admin/ai-providers?id=${encodeURIComponent(p.id)}`, {
                                  method: 'DELETE',
                                  credentials: 'include',
                                });
                                await loadAiProviders();
                              }}
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            <span>
                              {isAr ? 'الاستهلاك: ' : 'Used: '}
                              <strong dir="ltr" style={{ color: 'var(--text-primary)' }}>{p.tokensUsed.toLocaleString('en-US')}</strong>
                              {p.tokenLimit > 0 ? ` / ${p.tokenLimit.toLocaleString('en-US')} token` : ' token'}
                            </span>
                            <span>
                              {p.tokenLimit > 0
                                ? `${isAr ? 'متبقي' : 'Left'} ${(100 - pct).toFixed(1)}% · ${p.requestsCount} req`
                                : `${p.requestsCount} req`}
                            </span>
                          </div>
                          {p.tokenLimit > 0 && (
                            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                              <div
                                className="h-full rounded-full transition-[width] duration-300"
                                style={{
                                  width: `${Math.min(100, pct)}%`,
                                  backgroundColor: pct >= 90 || quotaDone ? '#f59e0b' : '#34d399',
                                }}
                              />
                            </div>
                          )}
                          {p.lastError && (
                            <p dir="ltr" className="text-[10px] text-rose-400/90 break-words pt-0.5">{p.lastError}</p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {adminTab === 'creators' && (
            <div className="space-y-4">
              <form
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAdminBusy(true);
                  const creator = {
                    name: cName.trim(),
                    nameAr: cNameAr.trim() || cName.trim(),
                    game: cGame,
                    kind: 'creator',
                    role: cRole.trim() || 'Streamer',
                    country: cCountry.trim() || 'EG',
                    avatar: cAvatar.trim(),
                    bio: cBio.trim(),
                    socials: {
                      ...(cTwitch.trim() ? { twitch: cTwitch.trim() } : {}),
                      ...(cKick.trim() ? { kick: cKick.trim() } : {}),
                      ...(cYoutube.trim() ? { youtube: cYoutube.trim() } : {}),
                      ...(cTiktok.trim() ? { tiktok: cTiktok.trim() } : {}),
                      ...(cFacebook.trim() ? { facebook: cFacebook.trim() } : {}),
                    },
                  };
                  const res = await adminSaveCreator(creator);
                  setAdminBusy(false);
                  if (res.ok) {
                    setAdminMsg(isAr ? `تمت إضافة ${cName} للموقع بنجاح!` : `Added ${cName}!`);
                    setCName(''); setCNameAr(''); setCAvatar(''); setCTwitch(''); setCKick(''); setCYoutube(''); setCTiktok(''); setCFacebook(''); setCBio('');
                    void loadAdmin();
                    onOverridesChanged?.();
                  } else {
                    setAdminMsg(res.error || 'Error');
                  }
                }}
              >
                <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder={isAr ? 'الاسم بالإنجليزي *' : 'Name (EN) *'} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cNameAr} onChange={(e) => setCNameAr(e.target.value)} placeholder={isAr ? 'الاسم بالعربي' : 'Name (AR)'} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <select value={cGame} onChange={(e) => setCGame(e.target.value as 'wild-rift' | 'lol-pc' | 'valorant')} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <option value="wild-rift">Wild Rift</option>
                  <option value="lol-pc">LoL PC</option>
                  <option value="valorant">VALORANT</option>
                </select>
                <input value={cRole} onChange={(e) => setCRole(e.target.value)} placeholder={isAr ? 'الدور (مثال: Jungler / Streamer)' : 'Role'} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cCountry} onChange={(e) => setCCountry(e.target.value)} placeholder={isAr ? 'الدولة (مثال: EG)' : 'Country'} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cAvatar} onChange={(e) => setCAvatar(e.target.value)} placeholder={isAr ? 'رابط الصورة (Avatar URL)' : 'Avatar URL'} dir="ltr" className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cTwitch} onChange={(e) => setCTwitch(e.target.value)} placeholder="Twitch URL" dir="ltr" className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cKick} onChange={(e) => setCKick(e.target.value)} placeholder="Kick URL" dir="ltr" className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cYoutube} onChange={(e) => setCYoutube(e.target.value)} placeholder="YouTube URL" dir="ltr" className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cTiktok} onChange={(e) => setCTiktok(e.target.value)} placeholder="TikTok URL" dir="ltr" className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cFacebook} onChange={(e) => setCFacebook(e.target.value)} placeholder="Facebook URL" dir="ltr" className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cBio} onChange={(e) => setCBio(e.target.value)} placeholder={isAr ? 'نبذة مختصرة' : 'Short bio'} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <button type="submit" disabled={adminBusy} className="sm:col-span-2 lg:col-span-3 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer" style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}>
                  {isAr ? 'إضافة الستريمر للموقع' : 'Publish Streamer to Site'}
                </button>
              </form>

              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {(adminData?.creators || []).map((c) => {
                  const id = String(c.id || '');
                  return (
                    <div key={id} className="flex items-center justify-between p-2.5 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                      <span className="font-bold">{String(c.name || id)} ({String(c.game || '')})</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteCreator(id);
                          void loadAdmin();
                          onOverridesChanged?.();
                        }}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

            </>
          )}
        </div>
      )}
    </div>
  );
};
