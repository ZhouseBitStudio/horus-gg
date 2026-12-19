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
  const [adminMsg, setAdminMsg] = useState<{ text: string; ok: boolean } | null>(null);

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
      else setAdminMsg({ text: isAr ? 'ما قدرناش نحمّل بيانات الإدارة. جرّب تفتح اللوحة تاني.' : 'Could not load admin data. Reopen the panel to retry.', ok: false });
    } catch {
      setAdminMsg({ text: isAr ? 'ما قدرناش نحمّل بيانات الإدارة. اتأكد من النت وجرّب تاني.' : 'Could not load admin data. Check your connection and retry.', ok: false });
    }
  };

  useEffect(() => {
    if (isAdmin) void loadAdmin();
  }, [isAdmin]);

  return (
    <div className="page-wrap py-6 sm:py-8 space-y-6 max-w-5xl mx-auto">
      <header className="pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <h1>{isAr ? 'الإعدادات' : 'Settings'}</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {isAr ? 'الحساب واللغة والمظهر والإشعارات، كلها من هنا.' : 'Account, language, appearance and alerts, all in one place.'}
        </p>
      </header>

      {/* General Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Account Card */}
        <div className="p-4 sm:p-5 rounded-md border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">{isAr ? 'الحساب' : 'Account'}</h2>
            {isAdmin && (
              <span className="hg-chip" style={{ color: 'var(--brand-gold)', borderColor: 'var(--brand-gold)' }}>{isAr ? 'أدمن' : 'Admin'}</span>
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
                  className="min-h-[40px] px-3 py-2 rounded-md text-xs font-bold border cursor-pointer hover:bg-[var(--bg-elevated)]"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {isAr ? 'تعديل' : 'Edit'}
                </button>
                <button
                  type="button"
                  onClick={() => void onLogout()}
                  className="px-3 py-2 rounded-md text-xs font-bold border border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer inline-flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isAr ? 'خروج' : 'Logout'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {isAr ? 'سجّل دخول عشان بياناتك تفضل محفوظة على كل أجهزتك.' : 'Sign in to keep your data across devices'}
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[40px] px-4 py-2 rounded-md text-xs font-semibold cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
              >
                {isAr ? 'تسجيل الدخول' : 'Sign In'}
              </button>
            </div>
          )}
        </div>

        {/* Language & Theme */}
        <div className="p-4 sm:p-5 rounded-md border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-sm font-bold">{isAr ? 'اللغة والمظهر' : 'Language & Theme'}</div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] p-3 rounded-md border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-[var(--bg-elevated)]"
              style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
            >
              <Globe className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
              <span>{lang === 'ar' ? 'العربية (تبديل لـ EN)' : 'English (Switch to عربي)'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[40px] p-3 rounded-md border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-[var(--bg-elevated)]"
              style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[var(--brand-gold)]" />}
              <span>{theme === 'dark' ? (isAr ? 'الوضع النهاري' : 'Light Mode') : (isAr ? 'الوضع الليلي' : 'Dark Mode')}</span>
            </button>
          </div>
        </div>

        {/* Floating Horus Icon */}
        <div className="p-4 sm:p-5 rounded-md border flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="text-sm font-bold">{isAr ? 'أيقونة حورس AI العائمة' : 'Floating Horus AI Icon'}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {isAr ? 'اظهرها أو اخفيها، أو رجّعها لمكانها الأصلي.' : 'Show/hide or reset floating icon position'}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-pressed={!fabHidden}
              onClick={() => {
                const next = !fabHidden;
                setFabHidden(next);
                try {
                  localStorage.setItem('horus_fab_hidden_v1', next ? '1' : '0');
                  window.dispatchEvent(new Event('horus:prefs-synced'));
                  window.dispatchEvent(new Event('horus:cloud-sync-needed'));
                } catch {}
              }}
              className="px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer"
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
              className="p-2 rounded-md border cursor-pointer hover:bg-[var(--bg-elevated)]"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Notifications */}
        <div className="p-4 sm:p-5 rounded-md border space-y-2" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold">{isAr ? 'إشعارات البث المباشر' : 'Live Stream Alerts'}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {isAr ? 'هننبهك على جهازك أول ما ستريمر من المفضلين عندك يطلع لايف.' : 'Notify on device when favorite streamers go live'}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={notifyOn}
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
              className="px-3.5 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              style={{
                backgroundColor: notifyOn ? 'var(--brand-gold)' : 'var(--bg-muted)',
                color: notifyOn ? 'var(--on-brand)' : 'var(--text-secondary)',
              }}
            >
              {notifyOn ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              <span>{notifyOn ? (isAr ? 'مفعلة' : 'On') : (isAr ? 'مقفولة' : 'Off')}</span>
            </button>
          </div>
          {notifyMsg && <p className="text-xs font-semibold" style={{ color: 'var(--brand-gold)' }} role="status">{notifyMsg}</p>}
        </div>
      </div>

      {/* ADMIN-ONLY CONTROL PANEL (Strictly hidden unless isAdmin === true, collapsed by default) */}
      {isAdmin && (
        <div className="p-5 sm:p-6 rounded-md border space-y-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'rgba(205, 174, 110, 0.45)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              aria-expanded={adminExpanded}
              onClick={() => setAdminExpanded((v) => !v)}
              className="min-h-[44px] flex items-center gap-2.5 text-start cursor-pointer"
            >
              <Shield className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
              <div>
                <h2 className="text-base font-bold">{isAr ? 'لوحة تحكم الأدمن' : 'Admin Control Panel'}</h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {isAr ? 'إدارة الحسابات والحظر، وإضافة ستريمرز للموقع' : 'Manage users/bans and publish streamers'}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setAdminExpanded((v) => !v)}
              className="px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer"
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
                ]).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={adminTab === t.id}
                    onClick={() => { setAdminTab(t.id); setAdminMsg(null); }}
                    className="px-3.5 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
            <div
              role={adminMsg.ok ? 'status' : 'alert'}
              className="px-3.5 py-2.5 rounded-md text-xs font-bold border flex items-center gap-2"
              style={{
                borderColor: adminMsg.ok ? 'var(--emerald-text)' : 'var(--red-text)',
                color: adminMsg.ok ? 'var(--emerald-text)' : 'var(--red-text)',
                backgroundColor: 'var(--bg-base)',
              }}
            >
              {adminMsg.ok && <Check className="w-4 h-4 shrink-0" />}
              <span>{adminMsg.text}</span>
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
                    setAdminMsg({ text: isAr ? `تم حظر ${banEmailInput}` : `Banned ${banEmailInput}`, ok: true });
                    setBanEmailInput('');
                    setBanReasonInput('');
                    void loadAdmin();
                  } else {
                    setAdminMsg({ text: res.error || (isAr ? 'حصلت مشكلة، جرّب تاني.' : 'Something went wrong. Try again.'), ok: false });
                  }
                }}
              >
                <input
                  type="email"
                  required
                  value={banEmailInput}
                  onChange={(e) => setBanEmailInput(e.target.value)}
                  aria-label={isAr ? 'الإيميل المراد حظره' : 'Email to ban'}
                  placeholder={isAr ? 'اكتب الإيميل اللي عايز تحظره…' : 'Email to ban…'}
                  dir="ltr"
                  className="flex-1 min-h-[44px] px-3 py-2.5 rounded-md border text-sm"
                  style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
                  value={banReasonInput}
                  onChange={(e) => setBanReasonInput(e.target.value)}
                  aria-label={isAr ? 'سبب الحظر' : 'Ban reason'}
                  placeholder={isAr ? 'السبب (اختياري)' : 'Reason (optional)'}
                  className="sm:w-48 min-h-[44px] px-3 py-2.5 rounded-md border text-sm"
                  style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="min-h-[40px] px-4 py-2.5 rounded-md text-xs font-semibold bg-red-500 text-white hover:bg-red-600 cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حظر الإيميل' : 'Ban Email'}</span>
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-md border space-y-2" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-bold">{isAr ? `المسجلين (${adminData?.users.length ?? 0})` : `Registered Users (${adminData?.users.length ?? 0})`}</div>
                  <div className="max-h-56 overflow-y-auto space-y-1.5">
                    {(adminData?.users || []).map((u) => (
                      <div key={u.id} className="flex items-center justify-between gap-2 p-2 rounded-md text-xs" style={{ backgroundColor: 'var(--bg-surface)' }}>
                        <div className="min-w-0">
                          <div className="font-bold truncate">{u.username}</div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{u.email}</div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminBanEmail(u.email, 'Banned by admin');
                            setAdminMsg({ text: isAr ? `تم حظر ${u.email}` : `Banned ${u.email}`, ok: true });
                            void loadAdmin();
                          }}
                          className="min-h-[40px] px-3 rounded-md text-xs font-bold border cursor-pointer shrink-0" style={{ borderColor: 'var(--red-text)', color: 'var(--red-text)' }}
                        >
                          {isAr ? 'حظر' : 'Ban'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-md border space-y-2" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-bold">{isAr ? `المحظورين (${adminData?.banned.length ?? 0})` : `Banned Emails (${adminData?.banned.length ?? 0})`}</div>
                  <div className="max-h-56 overflow-y-auto space-y-1.5">
                    {(adminData?.banned || []).length === 0 ? (
                      <div className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
                        {isAr ? 'مفيش إيميلات محظورة' : 'No banned emails'}
                      </div>
                    ) : (
                      (adminData?.banned || []).map((b) => (
                        <div key={b.email} className="flex items-center justify-between gap-2 p-2 rounded-md text-xs" style={{ backgroundColor: 'var(--bg-surface)' }}>
                          <div className="min-w-0">
                            <div className="font-bold truncate">{b.email}</div>
                            {b.reason && <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{b.reason}</div>}
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminUnbanEmail(b.email);
                              setAdminMsg({ text: isAr ? `تم فك حظر ${b.email}` : `Unbanned ${b.email}`, ok: true });
                              void loadAdmin();
                            }}
                            className="min-h-[40px] px-3 rounded-md text-xs font-bold border cursor-pointer shrink-0" style={{ borderColor: 'var(--emerald-text)', color: 'var(--emerald-text)' }}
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
                    setAdminMsg({ text: isAr ? `اتضاف ${cName} للموقع.` : `Added ${cName}!`, ok: true });
                    setCName(''); setCNameAr(''); setCAvatar(''); setCTwitch(''); setCKick(''); setCYoutube(''); setCTiktok(''); setCFacebook(''); setCBio('');
                    void loadAdmin();
                    onOverridesChanged?.();
                  } else {
                    setAdminMsg({ text: res.error || (isAr ? 'حصلت مشكلة، جرّب تاني.' : 'Something went wrong. Try again.'), ok: false });
                  }
                }}
              >
                <input required aria-label={isAr ? 'الاسم بالإنجليزي' : 'Name in English'} value={cName} onChange={(e) => setCName(e.target.value)} placeholder={isAr ? 'الاسم بالإنجليزي *' : 'Name (EN) *'} className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label={isAr ? 'الاسم بالعربي' : 'Name in Arabic'} value={cNameAr} onChange={(e) => setCNameAr(e.target.value)} placeholder={isAr ? 'الاسم بالعربي' : 'Name (AR)'} className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <select aria-label={isAr ? 'اللعبة' : 'Game'} value={cGame} onChange={(e) => setCGame(e.target.value as 'wild-rift' | 'lol-pc' | 'valorant')} className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <option value="wild-rift">Wild Rift</option>
                  <option value="lol-pc">LoL PC</option>
                  <option value="valorant">VALORANT</option>
                </select>
                <input aria-label={isAr ? 'الدور' : 'Role'} value={cRole} onChange={(e) => setCRole(e.target.value)} placeholder={isAr ? 'الدور (مثال: Jungler / Streamer)' : 'Role'} className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label={isAr ? 'الدولة' : 'Country'} value={cCountry} onChange={(e) => setCCountry(e.target.value)} placeholder={isAr ? 'الدولة (مثال: EG)' : 'Country'} className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label={isAr ? 'رابط الصورة' : 'Avatar URL'} value={cAvatar} onChange={(e) => setCAvatar(e.target.value)} placeholder={isAr ? 'رابط الصورة (Avatar URL)' : 'Avatar URL'} dir="ltr" className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label="Twitch URL" value={cTwitch} onChange={(e) => setCTwitch(e.target.value)} placeholder="Twitch URL" dir="ltr" className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label="Kick URL" value={cKick} onChange={(e) => setCKick(e.target.value)} placeholder="Kick URL" dir="ltr" className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label="YouTube URL" value={cYoutube} onChange={(e) => setCYoutube(e.target.value)} placeholder="YouTube URL" dir="ltr" className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label="TikTok URL" value={cTiktok} onChange={(e) => setCTiktok(e.target.value)} placeholder="TikTok URL" dir="ltr" className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label="Facebook URL" value={cFacebook} onChange={(e) => setCFacebook(e.target.value)} placeholder="Facebook URL" dir="ltr" className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <input aria-label={isAr ? 'نبذة مختصرة' : 'Short bio'} value={cBio} onChange={(e) => setCBio(e.target.value)} placeholder={isAr ? 'نبذة مختصرة' : 'Short bio'} className="min-h-[44px] px-3 py-2 rounded-md border text-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }} />
                <button type="submit" disabled={adminBusy} className="min-h-[40px] sm:col-span-2 lg:col-span-3 py-2.5 rounded-md text-xs font-semibold cursor-pointer" style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}>
                  {isAr ? 'ضيف الستريمر للموقع' : 'Add streamer to the site'}
                </button>
              </form>

              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {(adminData?.creators || []).map((c) => {
                  const id = String(c.id || '');
                  return (
                    <div key={id} className="flex items-center justify-between p-2.5 rounded-md border text-xs" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                      <span className="font-bold">{String(c.name || id)} ({String(c.game || '')})</span>
                      <button
                        type="button"
                        aria-label={isAr ? `حذف ${String(c.name || id)}` : `Delete ${String(c.name || id)}`}
                        onClick={async () => {
                          if (!window.confirm(isAr ? `تحذف ${String(c.name || id)} من الموقع؟` : `Delete ${String(c.name || id)} from the site?`)) return;
                          await adminDeleteCreator(id);
                          void loadAdmin();
                          onOverridesChanged?.();
                        }}
                        className="min-w-[40px] min-h-[40px] grid place-items-center rounded-md cursor-pointer" style={{ color: 'var(--red-text)' }}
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
