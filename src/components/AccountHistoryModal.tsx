import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  History,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  PackageCheck,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { User } from '../firebase';
import { useLanguage } from '../data/i18n';
import { formatThb } from '../data/soaps';
import {
  AtelierOrderRecord,
  AtelierOrderStatus,
  CookiePreferences,
  LocalAccountProfile,
  PaymentStatus,
  SavedHistoryItem,
} from '../services/atelierStoreService';
import { ResilientImage } from './ResilientImage';
import { FEMININE_AVATAR_STYLES, getFeminineAvatarById } from '../utils/profileAvatars';
import { buildAccountDataExportPayload, validateDateOfBirth } from '../utils/accountPrivacy';

interface AccountHistoryModalProps {
  isOpen: boolean;
  user: User | null;
  activeLocalAccount: LocalAccountProfile | null;
  localAccounts: LocalAccountProfile[];
  historyItems: SavedHistoryItem[];
  orderItems: AtelierOrderRecord[];
  wishlistIds?: string[];
  cookiePrefs?: CookiePreferences;
  accentHex: string;
  accentTextHex?: string;
  onClose: () => void;
  onSignIn: () => void;
  onEmailSignIn?: (email: string, password: string) => Promise<boolean>;
  onEmailSignUp?: (displayName: string, email: string, password: string) => Promise<boolean>;
  onPasswordReset?: (email: string) => Promise<boolean>;
  onSignOut: () => void;
  onClearHistory: () => void;
  onSelectHistoryItem: (entry: SavedHistoryItem) => void;
  onConnectLocalAccount: (
    displayName: string,
    email: string,
    extra?: { avatarId?: string; dateOfBirth?: string; defaultAddress?: string },
  ) => void;
  onSwitchLocalAccount: (accountId: string) => void;
  onDisconnectLocalAccount: () => void;
  onDeleteAccount?: () => void;
  onRefreshTracking?: () => Promise<void>;
  isSigningIn?: boolean;
  authError?: string | null;
}

const ORDER_STAGES: Array<{
  id: AtelierOrderStatus;
  labelTh: string;
  labelEn: string;
}> = [
  { id: 'queued', labelTh: 'รับคำสั่ง', labelEn: 'Received' },
  { id: 'molding', labelTh: 'สลักลาย', labelEn: 'Carved' },
  { id: 'batching', labelTh: 'ปรุงสูตร', labelEn: 'Poured' },
  { id: 'curing', labelTh: 'บ่มเนื้อสบู่', labelEn: 'Curing' },
  { id: 'packing', labelTh: 'ห่อของขวัญ', labelEn: 'Gift Wrapped' },
  { id: 'shipped', labelTh: 'จัดส่งแล้ว', labelEn: 'Dispatched' },
];

const PAYMENT_STATUS_STYLE: Record<
  PaymentStatus,
  { labelEn: string; labelTh: string; bg: string; fg: string; border: string }
> = {
  paid: {
    labelEn: 'PAID',
    labelTh: 'ชำระแล้ว',
    bg: 'rgba(22, 163, 74, 0.14)',
    fg: '#15803D',
    border: 'rgba(22, 163, 74, 0.35)',
  },
  pending: {
    labelEn: 'AWAITING SLIP',
    labelTh: 'รอตรวจสอบสลิป',
    bg: 'rgba(217, 119, 6, 0.14)',
    fg: '#B45309',
    border: 'rgba(217, 119, 6, 0.35)',
  },
  cod: {
    labelEn: 'PAY ON DELIVERY',
    labelTh: 'ชำระปลายทาง',
    bg: 'rgba(79, 70, 229, 0.12)',
    fg: '#4338CA',
    border: 'rgba(79, 70, 229, 0.3)',
  },
  refunded: {
    labelEn: 'REFUNDED',
    labelTh: 'คืนเงินแล้ว',
    bg: 'rgba(107, 114, 128, 0.14)',
    fg: '#4B5563',
    border: 'rgba(107, 114, 128, 0.3)',
  },
};

export const AccountHistoryModal: React.FC<AccountHistoryModalProps> = ({
  isOpen,
  user,
  activeLocalAccount,
  localAccounts,
  historyItems,
  orderItems,
  wishlistIds = [],
  cookiePrefs,
  accentHex,
  accentTextHex = '#FFFFFF',
  onClose,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onPasswordReset,
  onSignOut,
  onClearHistory,
  onSelectHistoryItem,
  onConnectLocalAccount,
  onSwitchLocalAccount,
  onDisconnectLocalAccount,
  onDeleteAccount,
  onRefreshTracking,
  isSigningIn = false,
  authError = null,
}) => {
  const { lang, t } = useLanguage();
  const [tab, setTab] = useState<'profile' | 'orders' | 'viewed'>(
    orderItems.length > 0 ? 'orders' : 'profile',
  );
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLocalMsg, setAuthLocalMsg] = useState<string | null>(null);
  const [authResetSent, setAuthResetSent] = useState(false);

  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(FEMININE_AVATAR_STYLES[0].id);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [profileSavedToast, setProfileSavedToast] = useState(false);
  const [dataDownloadedToast, setDataDownloadedToast] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const hasConnectedProfile = Boolean(user || activeLocalAccount);
  const activeAvatar = getFeminineAvatarById(activeLocalAccount?.avatarId ?? selectedAvatarId);

  useEffect(() => {
    if (!isOpen) return;
    setProfileName(activeLocalAccount?.displayName || user?.displayName || '');
    setProfileEmail(activeLocalAccount?.email || user?.email || '');
    setSelectedAvatarId(activeLocalAccount?.avatarId || FEMININE_AVATAR_STYLES[0].id);
    setDateOfBirth(activeLocalAccount?.dateOfBirth || '');
    setFormError(null);
    setAuthLocalMsg(null);
    setAuthResetSent(false);
    setShowDeleteConfirm(false);
  }, [isOpen, activeLocalAccount, user]);

  useEffect(() => {
    if (isOpen && tab === 'orders' && orderItems.length > 0 && onRefreshTracking) {
      setIsRefreshing(true);
      void onRefreshTracking().finally(() => setIsRefreshing(false));
    }
  }, [isOpen, tab, orderItems.length, onRefreshTracking]);

  if (!isOpen) return null;

  const activeEmail = user?.email || activeLocalAccount?.email || '';
  const activeName =
    activeLocalAccount?.displayName || user?.displayName || activeEmail || (lang === 'th' ? 'คุณลูกค้าคนพิเศษ' : 'Valued Guest');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = (profileEmail || user?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError(
        lang === 'th'
          ? 'กรุณากรอกอีเมลให้ถูกต้องเพื่อบันทึกโปรไฟล์ของคุณ'
          : 'Please enter a valid email address so we can keep your profile safe.',
      );
      return;
    }

    const dobCheck = validateDateOfBirth(dateOfBirth);
    if (!dobCheck.valid) {
      setFormError(
        lang === 'th'
          ? 'กรุณาระบุวันเกิดที่ถูกต้อง (ต้องไม่เป็นวันที่ในอนาคต)'
          : 'Please choose a valid Date of Birth that is not in the future.',
      );
      return;
    }

    setFormError(null);
    onConnectLocalAccount(
      profileName.trim() || cleanEmail.split('@')[0],
      cleanEmail,
      {
        avatarId: selectedAvatarId,
        dateOfBirth: dateOfBirth.trim(),
      },
    );
    setProfileSavedToast(true);
    window.setTimeout(() => setProfileSavedToast(false), 2500);
  };

  const handleDownloadMyData = () => {
    const payload = buildAccountDataExportPayload({
      profile: {
        displayName: activeName,
        email: activeEmail || 'guest@gentlebubblebyar.com',
        avatarId: activeLocalAccount?.avatarId || selectedAvatarId,
        dateOfBirth: activeLocalAccount?.dateOfBirth || dateOfBirth || undefined,
        defaultAddress: activeLocalAccount?.defaultAddress,
        authProvider: user ? 'google' : 'profile',
      },
      savedHistory: cookiePrefs?.savedHistory ?? true,
      personalizedRecommendations: cookiePrefs?.adCookies ?? false,
      wishlistIds,
      viewedRituals: historyItems,
      orders: orderItems,
    });

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `gentlebubble-my-data-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setDataDownloadedToast(true);
    window.setTimeout(() => setDataDownloadedToast(false), 3000);
  };

  const handleConfirmDeleteAccount = () => {
    setShowDeleteConfirm(false);
    if (onDeleteAccount) {
      onDeleteAccount();
    } else {
      onClearHistory();
      onDisconnectLocalAccount();
      if (user) onSignOut();
    }
    setProfileName('');
    setProfileEmail('');
    setDateOfBirth('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#241E2C]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.historyTitle}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col luxury-3d-card bg-[var(--surface-card)] border border-[var(--border)] overflow-hidden shadow-2xl"
      >
        {/* Warm Editorial Header */}
        <div className="px-5 py-4 border-b border-[var(--border)] bg-[var(--surface)]/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={user?.photoURL || activeAvatar.svgDataUri}
              alt={activeName}
              className="w-10 h-10 rounded-full border-2 object-cover shrink-0 shadow-sm"
              style={{ borderColor: accentHex }}
            />
            <div className="min-w-0">
              <h2 className="font-serif text-lg sm:text-xl font-medium text-[var(--ink)] truncate">
                {lang === 'th' ? 'โปรไฟล์ส่วนตัวและคำสั่งซื้อของคุณ' : 'Your GentleBubble Profile'}
              </h2>
              <p className="text-[11px] text-[var(--muted)] truncate">
                {lang === 'th'
                  ? 'ดูแลโปรไฟล์ วันเกิด ความเป็นส่วนตัว และติดตามคำสั่งซื้อได้อย่างสบายใจ'
                  : 'Personalise your ritual profile, privacy choices, and order care in one calm space'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface-card)] flex items-center justify-center text-[var(--ink)] cursor-pointer shrink-0 hover:border-[var(--ink)]/35"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Firebase Account Connection: Log In & Sign Up (Google + Email/Password) */}
          {user ? (
            <div className="p-3.5 rounded-2xl border border-emerald-600/30 bg-emerald-600/8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--ink)] truncate">
                    {`${lang === 'th' ? 'ยินดีต้อนรับค่ะ' : 'Welcome back'}, ${activeName}`}
                  </p>
                  <p className="text-[11px] text-[var(--muted)] truncate">
                    {activeEmail} · {lang === 'th' ? 'เชื่อมต่อบัญชีคลาวด์แล้ว' : 'Cloud Account Synced'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="account-signout-btn"
                onClick={onSignOut}
                className="px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[11px] font-medium text-[var(--ink)] hover:border-[var(--ink)]/30 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <LogOut className="w-3 h-3" />
                <span>{t.signOutBtn}</span>
              </button>
            </div>
          ) : (
            <div
              data-testid="firebase-auth-panel"
              className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/85 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
                  <p className="text-xs font-semibold text-[var(--ink)]">
                    {lang === 'th'
                      ? 'เข้าสู่ระบบหรือสมัครสมาชิก เพื่อซิงค์ประวัติและคำสั่งซื้อข้ามอุปกรณ์'
                      : 'Log in or create an account to sync your profile & orders across devices'}
                  </p>
                </div>
                {activeLocalAccount && (
                  <button
                    type="button"
                    onClick={onDisconnectLocalAccount}
                    className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[10.5px] font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {t.signOutBtn}
                  </button>
                )}
              </div>

              {/* 1-Click Google Sign-In / Sign-Up */}
              <button
                type="button"
                data-testid="google-signin-btn"
                disabled={isSigningIn}
                onClick={onSignIn}
                className="w-full luxury-3d-pill px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: accentHex, color: accentTextHex }}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>
                  {isSigningIn
                    ? lang === 'th'
                      ? 'กำลังเชื่อมต่อบัญชี...'
                      : 'Connecting...'
                    : lang === 'th'
                      ? 'เข้าสู่ระบบ / สมัครด้วย Google'
                      : 'Continue with Google'}
                </span>
              </button>

              {/* Email & Password Log In / Sign Up Tabs */}
              {(onEmailSignIn || onEmailSignUp) && (
                <div className="pt-2 border-t border-[var(--border)] space-y-2.5">
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl border border-[var(--border)] bg-[var(--surface-card)]">
                    <button
                      type="button"
                      data-testid="auth-mode-login"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthLocalMsg(null);
                      }}
                      className="py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors"
                      style={{
                        backgroundColor: authMode === 'login' ? accentHex : 'transparent',
                        color: authMode === 'login' ? accentTextHex : 'var(--muted)',
                      }}
                    >
                      {lang === 'th' ? 'เข้าสู่ระบบด้วยอีเมล' : 'Log In with Email'}
                    </button>
                    <button
                      type="button"
                      data-testid="auth-mode-signup"
                      onClick={() => {
                        setAuthMode('signup');
                        setAuthLocalMsg(null);
                      }}
                      className="py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors"
                      style={{
                        backgroundColor: authMode === 'signup' ? accentHex : 'transparent',
                        color: authMode === 'signup' ? accentTextHex : 'var(--muted)',
                      }}
                    >
                      {lang === 'th' ? 'สมัครสมาชิกใหม่' : 'Sign Up (Create Account)'}
                    </button>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setAuthLocalMsg(null);
                      setAuthResetSent(false);
                      const cleanEmail = authEmail.trim().toLowerCase();
                      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
                        setAuthLocalMsg(
                          lang === 'th'
                            ? 'กรุณากรอกอีเมลให้ถูกต้อง'
                            : 'Please enter a valid email address.',
                        );
                        return;
                      }
                      if (authPassword.length < 6) {
                        setAuthLocalMsg(
                          lang === 'th'
                            ? 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
                            : 'Password must be at least 6 characters.',
                        );
                        return;
                      }
                      if (authMode === 'signup' && onEmailSignUp) {
                        const ok = await onEmailSignUp(
                          authName.trim() || cleanEmail.split('@')[0],
                          cleanEmail,
                          authPassword,
                        );
                        if (ok) {
                          setAuthPassword('');
                        }
                      } else if (authMode === 'login' && onEmailSignIn) {
                        const ok = await onEmailSignIn(cleanEmail, authPassword);
                        if (ok) {
                          setAuthPassword('');
                        }
                      }
                    }}
                    className="space-y-2"
                  >
                    {authMode === 'signup' && (
                      <input
                        type="text"
                        data-testid="auth-signup-name"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder={lang === 'th' ? 'ชื่อของคุณ' : 'Your name'}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[var(--surface-card)] border border-[var(--border)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]/40"
                      />
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="email"
                        data-testid="auth-email-input"
                        autoComplete="email"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder={lang === 'th' ? 'อีเมลของคุณ' : 'Email address'}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[var(--surface-card)] border border-[var(--border)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]/40"
                      />
                      <input
                        type="password"
                        data-testid="auth-password-input"
                        autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder={
                          lang === 'th' ? 'รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)' : 'Password (6+ characters)'
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[var(--surface-card)] border border-[var(--border)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]/40"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <button
                        type="submit"
                        data-testid="auth-submit-btn"
                        disabled={isSigningIn}
                        className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface-card)] hover:border-[var(--ink)]/40 text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {authMode === 'signup' ? (
                          <UserPlus className="w-3.5 h-3.5" style={{ color: accentHex }} />
                        ) : (
                          <LogIn className="w-3.5 h-3.5" style={{ color: accentHex }} />
                        )}
                        <span>
                          {authMode === 'signup'
                            ? lang === 'th'
                              ? 'สร้างบัญชีสมาชิก'
                              : 'Create Account'
                            : lang === 'th'
                              ? 'เข้าสู่ระบบ'
                              : 'Log In'}
                        </span>
                      </button>

                      {authMode === 'login' && onPasswordReset && (
                        <button
                          type="button"
                          onClick={async () => {
                            const cleanEmail = authEmail.trim().toLowerCase();
                            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
                              setAuthLocalMsg(
                                lang === 'th'
                                  ? 'กรุณากรอกอีเมลก่อนกดลืมรหัสผ่าน'
                                  : 'Enter your email address first to receive a reset link.',
                              );
                              return;
                            }
                            setAuthLocalMsg(null);
                            const sent = await onPasswordReset(cleanEmail);
                            if (sent) setAuthResetSent(true);
                          }}
                          className="text-[11px] font-medium text-[var(--muted)] hover:text-[var(--ink)] underline cursor-pointer"
                        >
                          {lang === 'th' ? 'ลืมรหัสผ่าน?' : 'Forgot password?'}
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {authResetSent && (
                <p className="text-[11px] text-emerald-700 font-medium">
                  {lang === 'th'
                    ? 'ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมลของคุณแล้วค่ะ'
                    : 'Password reset email sent. Please check your inbox.'}
                </p>
              )}
            </div>
          )}

          {(authError || authLocalMsg) && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 text-xs text-[var(--ink)] leading-relaxed"
            >
              {authLocalMsg || authError}
            </div>
          )}

          {/* Clean 3-Tab Navigation: Profile & Privacy | Orders | Recently Viewed */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex-1 min-w-0">
              <button
                type="button"
                data-testid="account-tab-profile"
                onClick={() => setTab('profile')}
                className="py-1.5 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: tab === 'profile' ? accentHex : 'transparent',
                  color: tab === 'profile' ? accentTextHex : 'var(--muted)',
                }}
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {lang === 'th' ? 'โปรไฟล์ & สิทธิ์ข้อมูล' : 'Profile & Privacy'}
                </span>
              </button>

              <button
                type="button"
                data-testid="account-tab-orders"
                onClick={() => setTab('orders')}
                className="py-1.5 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: tab === 'orders' ? accentHex : 'transparent',
                  color: tab === 'orders' ? accentTextHex : 'var(--muted)',
                }}
              >
                <Receipt className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {t.historyOrdersTab} ({orderItems.length})
                </span>
              </button>

              <button
                type="button"
                data-testid="account-tab-viewed"
                onClick={() => setTab('viewed')}
                className="py-1.5 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: tab === 'viewed' ? accentHex : 'transparent',
                  color: tab === 'viewed' ? accentTextHex : 'var(--muted)',
                }}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {t.historyViewedTab} ({historyItems.length})
                </span>
              </button>
            </div>

            {tab === 'viewed' && historyItems.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[11px] font-medium text-[var(--muted)] hover:text-red-600 inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3 h-3" />
                <span>{t.historyClearBtn}</span>
              </button>
            )}

            {tab === 'orders' && orderItems.length > 0 && onRefreshTracking && (
              <button
                type="button"
                disabled={isRefreshing}
                onClick={() => {
                  setIsRefreshing(true);
                  void onRefreshTracking().finally(() => setIsRefreshing(false));
                }}
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[11px] font-medium text-[var(--ink)] hover:border-[var(--ink)]/30 inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-60"
              >
                <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>{lang === 'th' ? 'อัปเดตสถานะ' : 'Refresh'}</span>
              </button>
            )}
          </div>

          {tab === 'profile' ? (
            <div className="space-y-4">
              {/* Profile Setup Form: Feminine Generated Avatar Picker + Name + Email + DOB */}
              <form
                onSubmit={handleProfileSave}
                className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/75 space-y-4"
              >
                {/* Generated Avatar Picker */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--ink)]">
                      {lang === 'th'
                        ? 'เลือกภาพโปรไฟล์สไตล์พฤกษศาสตร์ของคุณ'
                        : 'Choose Your Botanical Portrait Avatar'}
                    </p>
                    <span className="text-[10.5px] text-[var(--muted)]">
                      {lang === 'th'
                        ? getFeminineAvatarById(selectedAvatarId).nameTh
                        : getFeminineAvatarById(selectedAvatarId).nameEn}
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={lang === 'th' ? 'เลือกภาพโปรไฟล์' : 'Choose profile avatar'}
                    className="grid grid-cols-3 sm:grid-cols-6 gap-2"
                  >
                    {FEMININE_AVATAR_STYLES.map((style) => {
                      const selected = selectedAvatarId === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          data-testid={`avatar-style-${style.id}`}
                          onClick={() => setSelectedAvatarId(style.id)}
                          className="group relative flex flex-col items-center gap-1 p-1.5 rounded-2xl border bg-[var(--surface-card)] transition-all cursor-pointer"
                          style={{
                            borderColor: selected ? accentHex : 'var(--border)',
                            boxShadow: selected ? `0 0 0 2px ${accentHex}44` : undefined,
                          }}
                        >
                          <div className="relative w-12 h-12 rounded-full overflow-hidden">
                            <img
                              src={style.svgDataUri}
                              alt={lang === 'th' ? style.nameTh : style.nameEn}
                              className="w-full h-full object-cover"
                            />
                            {selected && (
                              <span
                                className="absolute bottom-0 right-0 w-4 h-4 rounded-full flex items-center justify-center shadow"
                                style={{ backgroundColor: accentHex, color: accentTextHex }}
                              >
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <span className="text-[9.5px] font-medium text-[var(--ink)] truncate max-w-full">
                            {lang === 'th' ? style.nameTh : style.nameEn.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personal Details + Date of Birth */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="profile-display-name"
                      className="block text-[11px] font-semibold text-[var(--ink)] mb-1"
                    >
                      {lang === 'th' ? 'ชื่อที่แสดงในโปรไฟล์' : 'Your Name'}
                    </label>
                    <input
                      id="profile-display-name"
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      placeholder={lang === 'th' ? 'เช่น คุณอาชาวี' : 'e.g. Archawee'}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[var(--surface-card)] border border-[var(--border)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]/40"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-email"
                      className="block text-[11px] font-semibold text-[var(--ink)] mb-1"
                    >
                      {lang === 'th' ? 'อีเมลของคุณ' : 'Email Address'}
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profileEmail}
                      onChange={(e) => {
                        setFormError(null);
                        setProfileEmail(e.target.value);
                      }}
                      placeholder="you@gentlebubblebyar.com"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[var(--surface-card)] border border-[var(--border)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]/40"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="profile-dob"
                      className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink)] mb-1"
                    >
                      <Calendar className="w-3.5 h-3.5" style={{ color: accentHex }} />
                      <span>
                        {lang === 'th'
                          ? 'วันเกิดของคุณ (ไม่บังคับ · รับของขวัญพิเศษเดือนเกิด)'
                          : 'Date of Birth (Optional · For Complimentary Birthday Treats)'}
                      </span>
                    </label>
                    <input
                      id="profile-dob"
                      data-testid="profile-dob-input"
                      type="date"
                      max={new Date().toISOString().slice(0, 10)}
                      value={dateOfBirth}
                      onChange={(e) => {
                        setFormError(null);
                        setDateOfBirth(e.target.value);
                      }}
                      className="w-full sm:max-w-[240px] px-3 py-2 text-xs rounded-xl bg-[var(--surface-card)] border border-[var(--border)] text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]/40"
                    />
                    <p className="mt-1.5 text-[10.5px] text-[var(--muted)] flex items-start gap-1.5 leading-relaxed">
                      <Lock className="w-3 h-3 mt-0.5 shrink-0" style={{ color: accentHex }} />
                      <span>
                        {lang === 'th'
                          ? 'ข้อมูลวันเกิดเก็บเป็นความลับเฉพาะคุณ เพื่อมอบสิทธิพิเศษในเดือนเกิดเท่านั้น และจะไม่นำไปเปิดเผยหรือจำหน่ายต่อบุคคลภายนอก'
                          : 'Private to your account — used solely to celebrate your birthday month with thoughtful skincare gifts, and never shared or sold.'}
                      </span>
                    </p>
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-red-600 font-medium">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="submit"
                    data-testid="save-profile-btn"
                    className="luxury-3d-pill px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
                    style={{ backgroundColor: accentHex, color: accentTextHex }}
                  >
                    {profileSavedToast ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{lang === 'th' ? 'บันทึกโปรไฟล์แล้วค่ะ' : 'Profile Saved'}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>{lang === 'th' ? 'บันทึกโปรไฟล์ของคุณ' : 'Save My Profile'}</span>
                      </>
                    )}
                  </button>

                  {localAccounts.length > 1 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {localAccounts.slice(0, 3).map((acct) => {
                        const isActive = activeLocalAccount?.accountId === acct.accountId;
                        if (isActive) return null;
                        return (
                          <button
                            key={acct.accountId}
                            type="button"
                            onClick={() => onSwitchLocalAccount(acct.accountId)}
                            className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[10.5px] font-medium text-[var(--ink)] hover:border-[var(--ink)]/35 cursor-pointer"
                          >
                            {lang === 'th' ? `สลับเป็น ${acct.displayName}` : `Switch to ${acct.displayName}`}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </form>

              {/* Privacy & Data Controls: Download My Data + Delete My Account */}
              <div
                data-testid="privacy-data-section"
                className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/75 space-y-3"
              >
                <div className="space-y-0.5">
                  <p
                    className="text-[11px] font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-1.5"
                    style={{ color: accentHex }}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{lang === 'th' ? 'ความเป็นส่วนตัวและข้อมูลของคุณ' : 'Privacy & Your Data'}</span>
                  </p>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {lang === 'th'
                      ? 'คุณเป็นเจ้าของข้อมูลของคุณเสมอ สามารถดาวน์โหลดข้อมูลโปรไฟล์และประวัติ หรือลบบัญชีของคุณได้ทุกเมื่อ'
                      : 'Your personal details always belong to you. Download a copy of your profile and ritual history or close your account anytime.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    data-testid="download-my-data-btn"
                    onClick={handleDownloadMyData}
                    className="luxury-3d-pill px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface-card)] hover:border-[var(--ink)]/35 text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {dataDownloadedToast ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{lang === 'th' ? 'ดาวน์โหลดไฟล์ข้อมูลแล้ว' : 'Data Summary Downloaded'}</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" style={{ color: accentHex }} />
                        <span>{lang === 'th' ? 'ดาวน์โหลดข้อมูลของฉัน' : 'Download My Data'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    data-testid="delete-account-btn"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2 rounded-full border border-red-400/45 bg-red-500/8 hover:bg-red-500/14 text-xs font-semibold text-red-700 dark:text-red-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{lang === 'th' ? 'ลบบัญชีของฉัน' : 'Delete My Account'}</span>
                  </button>
                </div>

                {/* Inline Confirmation Modal for Delete My Account */}
                {showDeleteConfirm && (
                  <div
                    role="alertdialog"
                    aria-modal="true"
                    data-testid="delete-account-confirm-dialog"
                    aria-label={lang === 'th' ? 'ยืนยันการลบบัญชี' : 'Confirm account deletion'}
                    className="p-3.5 rounded-xl border border-red-400/45 bg-[var(--surface-card)] space-y-2.5 shadow-md"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[var(--ink)]">
                          {lang === 'th'
                            ? 'ยืนยันการลบบัญชีและข้อมูลส่วนตัวทั้งหมด?'
                            : 'Are you sure you would like to delete your account?'}
                        </p>
                        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                          {lang === 'th'
                            ? 'การดำเนินการนี้จะลบโปรไฟล์ วันเกิด ประวัติการเข้าชม และคำสั่งซื้อที่บันทึกไว้บนอุปกรณ์นี้อย่างถาวร คุณสามารถดาวน์โหลดข้อมูลเก็บไว้ก่อนได้'
                            : 'This will permanently remove your saved profile, birthday, viewed rituals, and saved order records from this device. You may download a copy first.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(false)}
                        className="px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] cursor-pointer"
                      >
                        {lang === 'th' ? 'ยกเลิก' : 'Keep My Account'}
                      </button>
                      <button
                        type="button"
                        data-testid="confirm-delete-account-btn"
                        onClick={handleConfirmDeleteAccount}
                        className="px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        {lang === 'th' ? 'ยืนยันลบบัญชีถาวร' : 'Yes, Delete Permanently'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : tab === 'viewed' ? (
            historyItems.length === 0 ? (
              <p className="py-10 text-center text-xs text-[var(--muted)]">
                {t.historyEmptyViewed}
              </p>
            ) : (
              <div className="space-y-2.5">
                {historyItems.map((entry) => (
                  <button
                    key={entry.entryId}
                    type="button"
                    onClick={() => {
                      onSelectHistoryItem(entry);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/30 transition-colors cursor-pointer text-left"
                  >
                    <div className="w-12 h-14 rounded-lg overflow-hidden border border-[var(--border)] shrink-0 bg-[var(--surface-card)]">
                      {entry.imageUrl && (
                        <ResilientImage
                          src={entry.imageUrl}
                          alt={entry.title}
                          fallbackTitle={entry.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[var(--ink)] truncate">
                        {entry.title}
                      </p>
                      {entry.subtitle && (
                        <p className="text-[11px] text-[var(--muted)] truncate">
                          {entry.subtitle}
                        </p>
                      )}
                      <p className="text-[10px] text-[var(--muted)] mt-0.5 tabular-figures">
                        {new Date(entry.viewedAtMs).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-US')}
                        {typeof entry.priceThb === 'number' ? ` · ${formatThb(entry.priceThb)}` : ''}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : orderItems.length === 0 ? (
            <p className="py-10 text-center text-xs text-[var(--muted)]">
              {t.historyEmptyOrders}
            </p>
          ) : (
            <div className="space-y-3">
              {orderItems.map((ord) => {
                const payStatus = ord.paymentStatus || 'paid';
                const payBadge = PAYMENT_STATUS_STYLE[payStatus];
                const stageIndex = Math.max(
                  0,
                  ORDER_STAGES.findIndex((s) => s.id === ord.status),
                );
                const summaryTitle =
                  ord.items.length > 0
                    ? ord.items.map((it) => `${it.quantity}× ${it.name}`).join(' · ')
                    : ord.orderNumber;
                return (
                  <div
                    key={ord.orderNumber}
                    className="p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[var(--ink)] tabular-figures">
                            #{ord.orderNumber}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                            style={{
                              backgroundColor: payBadge.bg,
                              color: payBadge.fg,
                              borderColor: payBadge.border,
                            }}
                          >
                            <CreditCard className="w-2.5 h-2.5" />
                            <span>{lang === 'th' ? payBadge.labelTh : payBadge.labelEn}</span>
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[var(--ink)] truncate">
                          {summaryTitle}
                        </p>
                        <p className="text-[11px] text-[var(--muted)]">
                          {ord.paymentMethod} ·{' '}
                          {new Date(ord.createdAtMs).toLocaleDateString(
                            lang === 'th' ? 'th-TH' : 'en-US',
                          )}
                        </p>
                      </div>

                      <span
                        className="text-sm font-bold tabular-figures shrink-0"
                        style={{ color: accentHex }}
                      >
                        {formatThb(ord.totalThb)}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[var(--border)] space-y-2">
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="font-semibold text-[var(--ink)] inline-flex items-center gap-1">
                          {ord.status === 'shipped' ? (
                            <PackageCheck className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Truck className="w-3.5 h-3.5" style={{ color: accentHex }} />
                          )}
                          <span>
                            {lang === 'th'
                              ? `สถานะ: ${ORDER_STAGES[stageIndex].labelTh}`
                              : `Stage: ${ORDER_STAGES[stageIndex].labelEn}`}
                          </span>
                        </span>
                        <span className="text-[10px] text-[var(--muted)] tabular-figures">
                          {stageIndex + 1} / {ORDER_STAGES.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-6 gap-1">
                        {ORDER_STAGES.map((st, idx) => {
                          const done = idx <= stageIndex;
                          return (
                            <div key={st.id} className="space-y-1">
                              <div
                                className="h-1.5 rounded-full transition-colors"
                                style={{
                                  backgroundColor: done ? accentHex : 'var(--border)',
                                  opacity: idx === stageIndex ? 1 : done ? 0.72 : 0.4,
                                }}
                              />
                              <p
                                className={`text-[9px] text-center truncate ${
                                  idx === stageIndex
                                    ? 'font-bold text-[var(--ink)]'
                                    : 'text-[var(--muted)]'
                                }`}
                              >
                                {lang === 'th' ? st.labelTh : st.labelEn}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {(ord.trackingCode || ord.carrier || ord.shippingAddress) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10.5px] text-[var(--muted)]">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 shrink-0" style={{ color: accentHex }} />
                            <span className="truncate">{ord.shippingAddress}</span>
                          </span>
                          {ord.trackingCode ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] bg-[var(--surface-card)] px-2 py-0.5 rounded-full border border-[var(--border)] shrink-0">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>
                                {ord.carrier ? `${ord.carrier}: ` : ''}
                                {ord.trackingCode}
                              </span>
                            </span>
                          ) : (
                            <span className="text-[10px] shrink-0">
                              {ord.carrier || 'GentleBubble Boutique Courier'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
