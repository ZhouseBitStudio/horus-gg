import React, { useEffect, useState } from 'react';
import {
  Ban,
  Bell,
  BellOff,
  Check,
  Globe,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Shield,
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
  const [adminTab, setAdminTab] = useState<'users' | 'creators'>('users');
  const [adminData, setAdminData] = useState<AdminOverviewData | null>(null);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminMsg, setAdminMsg] = useState<string | null>(null);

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
    if (isAdmin) void loadAdmin();
  }, [isAdmin]);

  return (
    <div className="page-wrap py-6 sm:py-8 space-y-6 max-w-5xl mx-auto">
      <div className="page-head">
        <div className="page-head__row">
          <div>
            <div className="ed-kicker">{isAr ? 'لوحة التحكم' : 'Control Panel'}</div>
            <h1 className="page-head__title">{isAr ? 'الإعدادات والتحكم' : 'Settings & Control Panel'}</h1>
            <p className="page-head__deck">
              {isAr ? 'إدارة الحساب، اللغة والمظهر، الإشعارات، وأدوات الإدارة.' : 'Manage your account, language & theme, alerts, and admin tools.'}
            </p>
          </div>
        </div>
      </div>

      {/* General Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Account Card */}
        <div className="p-4 sm:p-5 rounded-[8px] border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-black">
              <User className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
              <span>{isAr ? 'الحساب' : 'Account'}</span>
            </div>
            {isAdmin && (
              <span className="px-2 py-0.5 rounded-[3px] text-[10px] font-extrabold" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-gold) 16%, transparent)', color: 'var(--brand-gold)' }}>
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
                {isAr ? 'سجّل الدخول لحفظ بياناتك بين أجهزتك' : 'Sign in to keep your data across devices'}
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
        <div className="p-4 sm:p-5 rounded-[8px] border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-sm font-black">{isAr ? 'اللغة والمظهر' : 'Language & Theme'}</div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="p-3 rounded-[6px] border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-white/5"
              style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
            >
              <Globe className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />
              <span>{lang === 'ar' ? 'العربية (تبديل لـ EN)' : 'English (Switch to عربي)'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-3 rounded-[6px] border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-white/5"
              style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} /> : <Moon className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />}
              <span>{theme === 'dark' ? (isAr ? 'الوضع النهاري' : 'Light Mode') : (isAr ? 'الوضع الليلي' : 'Dark Mode')}</span>
            </button>
          </div>
        </div>

        {/* Floating Horus Icon */}
        <div className="p-4 sm:p-5 rounded-[8px] border flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="text-sm font-black">{isAr ? 'زر المدرب العائم' : 'Coach Shortcut'}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {isAr ? 'تفضيل إظهار زر المدرب وإعادة ضبط موضعه' : 'Show or hide the coach shortcut and reset its position'}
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
        <div className="p-4 sm:p-5 rounded-[8px] border space-y-2" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-black">{isAr ? 'إشعارات البث المباشر' : 'Live Stream Alerts'}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {isAr ? 'تنبيهك على جهازك عند بدء بث صانع محتوى مفضل لديك' : 'Notify on device when favorite streamers go live'}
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
          {notifyMsg && <p className="text-xs" style={{ color: 'var(--brand-gold)' }}>{notifyMsg}</p>}
        </div>
      </div>

      {/* ADMIN-ONLY CONTROL PANEL (Strictly hidden unless isAdmin === true, collapsed by default) */}
      {isAdmin && (
        <div className="p-5 sm:p-6 rounded-[8px] border space-y-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'color-mix(in srgb, var(--brand-gold) 45%, transparent)' }}>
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
                  {isAr ? 'إدارة الحسابات والحظر وإضافة صناع المحتوى' : 'Manage users/bans and publish streamers'}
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
                  { id: 'users' as const, label: isAr ? 'المستخدمون والحظر' : 'Users & Bans', icon: <Users className="w-3.5 h-3.5" /> },
                  { id: 'creators' as const, label: isAr ? 'إضافة صانع محتوى' : 'Add Streamer', icon: <Plus className="w-3.5 h-3.5" /> },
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
            <div className="px-3.5 py-2.5 rounded-[6px] text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 flex items-center gap-2">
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
                  className="flex-1 px-3 py-2.5 rounded-[6px] border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
                  value={banReasonInput}
                  onChange={(e) => setBanReasonInput(e.target.value)}
                  aria-label={isAr ? 'سبب الحظر' : 'Ban reason'}
                  placeholder={isAr ? 'السبب (اختياري)' : 'Reason (optional)'}
                  className="sm:w-48 px-3 py-2.5 rounded-[6px] border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="px-4 py-2.5 rounded-[6px] text-xs font-extrabold bg-red-500 text-white hover:bg-red-600 cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حظر الإيميل' : 'Ban Email'}</span>
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-[6px] border space-y-2" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-black">{isAr ? `المسجلون (${adminData?.users.length ?? 0})` : `Registered Users (${adminData?.users.length ?? 0})`}</div>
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

                <div className="p-3.5 rounded-[6px] border space-y-2" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-black">{isAr ? `المحظورون (${adminData?.banned.length ?? 0})` : `Banned Emails (${adminData?.banned.length ?? 0})`}</div>
                  <div className="max-h-56 overflow-y-auto space-y-1.5">
                    {(adminData?.banned || []).length === 0 ? (
                      <div className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
                        {isAr ? 'لا توجد إيميلات محظورة' : 'No banned emails'}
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
                    setAdminMsg(isAr ? `تمت إضافة ${cName} إلى الموقع بنجاح.` : `Added ${cName}!`);
                    setCName(''); setCNameAr(''); setCAvatar(''); setCTwitch(''); setCKick(''); setCYoutube(''); setCTiktok(''); setCFacebook(''); setCBio('');
                    void loadAdmin();
                    onOverridesChanged?.();
                  } else {
                    setAdminMsg(res.error || 'Error');
                  }
                }}
              >
                <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder={isAr ? 'الاسم بالإنجليزي *' : 'Name (EN) *'} className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cNameAr} onChange={(e) => setCNameAr(e.target.value)} placeholder={isAr ? 'الاسم بالعربي' : 'Name (AR)'} className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <select value={cGame} onChange={(e) => setCGame(e.target.value as 'wild-rift' | 'lol-pc' | 'valorant')} className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <option value="wild-rift">Wild Rift</option>
                  <option value="lol-pc">LoL PC</option>
                  <option value="valorant">VALORANT</option>
                </select>
                <input value={cRole} onChange={(e) => setCRole(e.target.value)} placeholder={isAr ? 'الدور (مثال: Jungler / Streamer)' : 'Role'} className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cCountry} onChange={(e) => setCCountry(e.target.value)} placeholder={isAr ? 'الدولة (مثال: EG)' : 'Country'} className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cAvatar} onChange={(e) => setCAvatar(e.target.value)} placeholder={isAr ? 'رابط الصورة (Avatar URL)' : 'Avatar URL'} dir="ltr" className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cTwitch} onChange={(e) => setCTwitch(e.target.value)} placeholder="Twitch URL" dir="ltr" className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cKick} onChange={(e) => setCKick(e.target.value)} placeholder="Kick URL" dir="ltr" className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cYoutube} onChange={(e) => setCYoutube(e.target.value)} placeholder="YouTube URL" dir="ltr" className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cTiktok} onChange={(e) => setCTiktok(e.target.value)} placeholder="TikTok URL" dir="ltr" className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cFacebook} onChange={(e) => setCFacebook(e.target.value)} placeholder="Facebook URL" dir="ltr" className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input value={cBio} onChange={(e) => setCBio(e.target.value)} placeholder={isAr ? 'نبذة مختصرة' : 'Short bio'} className="px-3 py-2 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <button type="submit" disabled={adminBusy} className="sm:col-span-2 lg:col-span-3 py-2.5 rounded-[6px] text-xs font-extrabold cursor-pointer" style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}>
                  {isAr ? 'إضافة صانع المحتوى إلى الموقع' : 'Publish Streamer to Site'}
                </button>
              </form>

              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {(adminData?.creators || []).map((c) => {
                  const id = String(c.id || '');
                  return (
                    <div key={id} className="flex items-center justify-between p-2.5 rounded-[6px] border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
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
