import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowDownRight,
  BookOpen,
  Feather,
  FlaskConical,
  Gift,
  History,
  Layers,
  LogIn,
  Monitor,
  ScrollText,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DreamPresetId,
  getDreamPreset,
  resolveDreamPresetId,
  SoapLineKey,
} from './data/palette';
import {
  ALL_SOAP_CREATIONS,
  ATELIER_MEDIA,
  MarbleCassetteEdition,
  SOAP_BY_ID,
  SOAP_PRICE_TIERS,
  SoapCreation,
  SoapSizeTier,
} from './data/soaps';
import {
  BATH_BOMB_BY_ID,
  BATH_BOMB_PRICE_TIERS,
  BathBombCreation,
  BathBombMarbleCaseEdition,
  BathBombPackTier,
} from './data/bathBombs';
import {
  ART_ERA_BY_ID,
  ART_ERAS,
  ArtEraId,
  VAULT_PRICING,
  VaultMarbleBoxEdition,
  VaultPairedFormulation,
} from './data/memberVaultCatalog';
import { useLanguage } from './data/i18n';
import type { AmbientNatureTrackId } from './utils/harpAudio';
import {
  DeliveryPreferenceId,
  loadSavedDeliveryPreference,
  loadSavedGiftNote,
  saveDeliveryPreference,
  saveGiftNote,
} from './utils/deliveryOptions';
import { ResilientImage } from './components/ResilientImage';
import { StarfallNightAtmosphere } from './components/StarfallNightAtmosphere';
import { TropicalWildlifeLayer } from './components/TropicalWildlifeLayer';
import { SettingsGearMenu } from './components/SettingsGearMenu';
import { CatalogDiscoveryBar } from './components/CatalogDiscoveryBar';
import { RedesignedLogoMotif } from './components/RedesignedLogoMotif';
import { BrandWordmark } from './components/BrandWordmark';
import { HeroTopSellerCarousel } from './components/HeroTopSellerCarousel';
import type { MobilePriceDisplayMode } from './components/MobilePriceSwitch';
import type { ResolvedMobileRitualKit } from './data/mobileKitCatalog';
import type { BagItem, OrderReceipt } from './components/BagWorkspace';
import { CookieAdBanner } from './components/CookieAdBanner';
import { LazyGallerySection, triggerRevealSection } from './components/LazyGallerySection';
import type { ZoomableImageTarget } from './components/ImageZoomModal';
import { SeoHeadSync } from './components/SeoHeadSync';
import { JungleBirdLottie } from './components/JungleBirdLottie';

const loadHarpEngine = () => import('./utils/harpAudio').then((m) => m.harpEngine);

const FloatingSoapBubblesOverlay = lazy(() =>
  import('./components/FloatingSoapBubblesOverlay').then((m) => ({
    default: m.FloatingSoapBubblesOverlay,
  })),
);
const SmartFrenchScroller = lazy(() =>
  import('./components/SmartFrenchScroller').then((m) => ({
    default: m.SmartFrenchScroller,
  })),
);
const MailingListBanner = lazy(() =>
  import('./components/MailingListBanner').then((m) => ({
    default: m.MailingListBanner,
  })),
);
const VisitorGuestbookSection = lazy(() =>
  import('./components/VisitorGuestbookSection').then((m) => ({
    default: m.VisitorGuestbookSection,
  })),
);
const MobileKitSwipeOverlay = lazy(() =>
  import('./components/MobileKitSwipeOverlay').then((m) => ({
    default: m.MobileKitSwipeOverlay,
  })),
);
const ImageZoomModal = lazy(() =>
  import('./components/ImageZoomModal').then((m) => ({
    default: m.ImageZoomModal,
  })),
);
const MarbleChestBuilderSection = lazy(() =>
  import('./components/MarbleChestBuilderSection').then((m) => ({
    default: m.MarbleChestBuilderSection,
  })),
);

const TopTenDuosSection = lazy(() =>
  import('./components/TopTenDuosSection').then((m) => ({ default: m.TopTenDuosSection })),
);
const GiftSetsSection = lazy(() =>
  import('./components/GiftSetsSection').then((m) => ({ default: m.GiftSetsSection })),
);
const SocialProofSection = lazy(() =>
  import('./components/SocialProofSection').then((m) => ({ default: m.SocialProofSection })),
);
const VisionStorySection = lazy(() =>
  import('./components/VisionStorySection').then((m) => ({ default: m.VisionStorySection })),
);
const ReviewsSection = lazy(() =>
  import('./components/ReviewsSection').then((m) => ({ default: m.ReviewsSection })),
);
const SeoAtelierSection = lazy(() =>
  import('./components/SeoAtelierSection').then((m) => ({ default: m.SeoAtelierSection })),
);
const BathBombsSection = lazy(() =>
  import('./components/BathBombsSection').then((m) => ({ default: m.BathBombsSection })),
);
const BathBombMarbleCasesSection = lazy(() =>
  import('./components/BathBombMarbleCasesSection').then((m) => ({
    default: m.BathBombMarbleCasesSection,
  })),
);
const BathBombNutritionModal = lazy(() =>
  import('./components/BathBombNutritionModal').then((m) => ({
    default: m.BathBombNutritionModal,
  })),
);
const SoapPodiumModal = lazy(() =>
  import('./components/SoapPodiumModal').then((m) => ({ default: m.SoapPodiumModal })),
);
const AccountHistoryModal = lazy(() =>
  import('./components/AccountHistoryModal').then((m) => ({ default: m.AccountHistoryModal })),
);
const MobileBagDrawer = lazy(() =>
  import('./components/BagWorkspace').then((m) => ({ default: m.MobileBagDrawer })),
);
const SecretVaultSection = lazy(() =>
  import('./components/SecretVaultSection').then((m) => ({ default: m.SecretVaultSection })),
);
const LuxuryFruitDuosSection = lazy(() =>
  import('./components/LuxuryFruitDuosSection').then((m) => ({
    default: m.LuxuryFruitDuosSection,
  })),
);
const CategoryTwoArchiveSection = lazy(() =>
  import('./components/CategoryTwoArchiveSection').then((m) => ({
    default: m.CategoryTwoArchiveSection,
  })),
);
const AtelierAdminDashboard = lazy(() =>
  import('./components/AtelierAdminDashboard').then((m) => ({ default: m.AtelierAdminDashboard })),
);
import {
  auth,
  completeGoogleRedirectSignIn,
  getFirebaseIdToken,
  onAuthStateChanged,
  sendPasswordReset,
  signInWithEmailPassword,
  signInWithGooglePopup,
  signOutAccount,
  signUpWithEmailPassword,
  testFirestoreConnection,
  User,
} from './firebase';
import {
  AtelierOrderRecord,
  BASE_ATELIER_SOLD_COUNT,
  clearLocalAccountHistory,
  clearUserHistory,
  CookiePreferences,
  deleteLocalAccount,
  deleteUserProfileFromFirestore,
  fetchLiveOrderTracking,
  getActiveLocalAccount,
  getOrdersForAccount,
  incrementLocalSoldCounts,
  loadCookiePreferences,
  loadLocalAccountHistory,
  loadLocalAccountsDatabase,
  loadLocalAtelierOrders,
  loadLocalItemSoldMap,
  loadUserProfileFromFirestore,
  LocalAccountProfile,
  persistCookiePreferences,
  recordAtelierOrder,
  recordGlobalSoldIncrement,
  recordLocalAccountHistory,
  recordUserHistory,
  recordUserOrder,
  saveLocalAtelierOrders,
  saveUserProfileToFirestore,
  SavedHistoryItem,
  SavedOrderItem,
  signOutLocalAccount,
  subscribeGlobalSoldCounter,
  subscribeUserHistory,
  subscribeUserOrders,
  switchActiveLocalAccount,
  syncCollectorHistoryEdge,
  syncFirebaseCollectorWithEdge,
  syncGoogleUserToLocalAccount,
  trackAdInterestCookie,
  upsertLocalAccount,
} from './services/atelierStoreService';

type CatalogPageMode = 'soaps' | 'bath-bombs' | 'fruit-duos' | 'category-2' | ArtEraId;

const VALID_CATALOG_MODES = new Set<CatalogPageMode>([
  'soaps',
  'bath-bombs',
  'fruit-duos',
  'category-2',
  'medieval',
  'renaissance',
  'baroque',
  'romanticism',
  'enlightenment',
]);

const BAG_STORAGE_KEY = 'gentle_bubble_bag_v9_thb';
const WISHLIST_STORAGE_KEY = 'gentle_bubble_wishlist_v8';
const PRESET_STORAGE_KEY = 'gentle_bubble_preset_v8';
const TV_MODE_STORAGE_KEY = 'gentle_bubble_tv_mode_v1';

export default function App() {
  const {
    lang,
    setLang,
    isLangTransitioning,
    t,
    getSoapDisplay,
    getCaseDisplay,
  } = useLanguage();
  const [presetId, setPresetId] = useState<DreamPresetId>(() => {
    try {
      const saved = window.localStorage.getItem(PRESET_STORAGE_KEY);
      return resolveDreamPresetId(saved);
    } catch {
      return 'emerald-jungle';
    }
  });

  const [catalogMode, setCatalogMode] = useState<CatalogPageMode>(() => {
    if (typeof window === 'undefined') return 'soaps';
    try {
      const rawCat = new URLSearchParams(window.location.search).get('category') as CatalogPageMode | null;
      if (rawCat && VALID_CATALOG_MODES.has(rawCat)) return rawCat;
    } catch {
      // Ignore URL parsing issues
    }
    return 'soaps';
  });
  const scrollProgressRef = React.useRef<HTMLDivElement | null>(null);

  const [isAutoTvDetected, setIsAutoTvDetected] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(min-width: 1920px)').matches;
  });
  const [tvManualOverride, setTvManualOverride] = useState<boolean | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(TV_MODE_STORAGE_KEY);
      if (raw === 'true') return true;
      if (raw === 'false') return false;
    } catch {
      // Ignore storage restrictions
    }
    return null;
  });
  const isTvMode = tvManualOverride ?? isAutoTvDetected;

  const [activeLineFilter, setActiveLineFilter] = useState<'parallel' | SoapLineKey>('parallel');
  const [isJungleAudioOn, setIsJungleAudioOn] = useState<boolean>(false);
  const [ambientTrack, setAmbientTrack] = useState<AmbientNatureTrackId>('waterfall-birds');
  const [ambientVolume, setAmbientVolume] = useState<number>(0.2);
  const jungleAudioUserToggledRef = React.useRef<boolean>(false);
  const [deliveryPreference, setDeliveryPreference] = useState<DeliveryPreferenceId>(() =>
    loadSavedDeliveryPreference(),
  );
  const [giftNote, setGiftNote] = useState<string>(() => loadSavedGiftNote());

  const [podiumSoapId, setPodiumSoapId] = useState<string | null>(null);
  const [activeBombNutritionId, setActiveBombNutritionId] = useState<string | null>(null);
  const [heroInspectedVaultPair, setHeroInspectedVaultPair] = useState<VaultPairedFormulation | null>(null);
  const [zoomTarget, setZoomTarget] = useState<ZoomableImageTarget | null>(null);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage restrictions
    }
    return ['bright-coconut-pearl', 'holiday-coronation-royal'];
  });

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage restrictions
    }
    return [];
  });

  const [isBagDrawerOpen, setIsBagDrawerOpen] = useState(false);
  const [bagMounted, setBagMounted] = useState(false);
  const [recentAddedKey, setRecentAddedKey] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [localAccounts, setLocalAccounts] = useState<LocalAccountProfile[]>(() =>
    loadLocalAccountsDatabase(),
  );
  const [activeLocalAccount, setActiveLocalAccount] = useState<LocalAccountProfile | null>(() =>
    getActiveLocalAccount(),
  );
  const [localHistory, setLocalHistory] = useState<SavedHistoryItem[]>(() => {
    const active = getActiveLocalAccount();
    return active ? loadLocalAccountHistory(active.accountId) : [];
  });
  const [localOrders, setLocalOrders] = useState<AtelierOrderRecord[]>(() => {
    const active = getActiveLocalAccount();
    return active ? getOrdersForAccount(active) : [];
  });
  const [savedHistory, setSavedHistory] = useState<SavedHistoryItem[]>([]);
  const [savedOrders, setSavedOrders] = useState<SavedOrderItem[]>([]);
  const [totalSoldCount, setTotalSoldCount] = useState<number>(BASE_ATELIER_SOLD_COUNT);
  const [itemSoldDeltas, setItemSoldDeltas] = useState<Record<string, number>>(() =>
    loadLocalItemSoldMap(),
  );
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences>(() => loadCookiePreferences());
  const [isCookieModalOpen, setIsCookieModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [mobilePriceMode, setMobilePriceMode] = useState<MobilePriceDisplayMode>('upfront');
  const [isMobileKitsOpen, setIsMobileKitsOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#admin' || window.location.search.includes('admin=1');
  });

  const activePreset = getDreamPreset(presetId);
  const isTwilight = activePreset.mode === 'twilight';
  const accentHex = activePreset.accentHex;
  const accentTextHex = activePreset.accentTextHex;

  // Sync Daylight Cloud Cream (:root) vs Pastel Twilight Lavender (.dark)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isTwilight);
    root.style.setProperty('--canvas', activePreset.canvasHex);
    root.style.setProperty('--surface', activePreset.surfaceHex);
    root.style.setProperty('--surface-card', activePreset.surfaceCardHex);
    root.style.setProperty('--border', activePreset.borderHex);
    root.style.setProperty('--ink', activePreset.inkHex);
    root.style.setProperty('--muted', activePreset.mutedHex);
    root.style.setProperty('--accent', activePreset.accentHex);
    root.style.setProperty('--accent-soft', activePreset.accentSoft);

    try {
      window.localStorage.setItem(PRESET_STORAGE_KEY, activePreset.id);
    } catch {
      // Ignore storage restrictions
    }
  }, [activePreset, isTwilight]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(min-width: 1920px)');
    const onChange = (e: MediaQueryListEvent) => setIsAutoTvDetected(e.matches);
    setIsAutoTvDetected(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = scrollProgressRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [catalogMode, isTvMode]);

  // Deferred Firebase connection & auth hydration after first paint to protect LCP & prevent timeout spam
  useEffect(() => {
    let cancelled = false;
    let unsubscribeSold: (() => void) | null = null;
    const unsubscribeAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) setAuthError(null);
    });

    const runIdleCloudInit = () => {
      if (cancelled) return;
      void completeGoogleRedirectSignIn().catch((err) => {
        if (err instanceof Error && err.message) {
          setAuthError(err.message);
        }
      });
      void testFirestoreConnection().then((connected) => {
        if (!cancelled && connected) {
          unsubscribeSold = subscribeGlobalSoldCounter(setTotalSoldCount);
        }
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let rafId = 0;
    let idleId: number | null = null;
    let timerId: number | null = null;
    rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(runIdleCloudInit, { timeout: 2600 });
      } else {
        timerId = window.setTimeout(runIdleCloudInit, 1200);
      }
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      unsubscribeSold?.();
      unsubscribeAuth();
      void loadHarpEngine().then((engine) => {
        engine.stop();
        engine.stopAtmosphere();
        engine.stopJungleSanctuary();
      });
    };
  }, []);

  // Safe first-interaction autoplay for the 20% volume nature soundscape
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleFirstInteraction = (ev: Event) => {
      if (jungleAudioUserToggledRef.current) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-testid="ambient-audio-toggle"]')) {
        return;
      }
      jungleAudioUserToggledRef.current = true;
      setIsJungleAudioOn(true);
      void loadHarpEngine().then((engine) => engine.startJungleSanctuary(ambientVolume, ambientTrack));
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { once: true, passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [ambientTrack, ambientVolume]);

  const refreshLocalAccountState = useCallback(
    (overrideAccount?: LocalAccountProfile | null, overrideUser?: User | null) => {
      const effectiveAccount =
        overrideAccount !== undefined ? overrideAccount : getActiveLocalAccount();
      const effectiveUser = overrideUser !== undefined ? overrideUser : user;
      setLocalAccounts(loadLocalAccountsDatabase());
      setActiveLocalAccount(effectiveAccount);
      setLocalHistory(
        effectiveAccount ? loadLocalAccountHistory(effectiveAccount.accountId) : [],
      );
      setLocalOrders(
        effectiveAccount || effectiveUser
          ? getOrdersForAccount({
              accountId: effectiveAccount?.accountId,
              email: effectiveUser?.email || effectiveAccount?.email,
              uid: effectiveUser?.uid,
            })
          : [],
      );
    },
    [user],
  );

  useEffect(() => {
    if (!user) {
      setSavedHistory([]);
      setSavedOrders([]);
      const active = getActiveLocalAccount();
      setLocalAccounts(loadLocalAccountsDatabase());
      setActiveLocalAccount(active);
      setLocalHistory(active ? loadLocalAccountHistory(active.accountId) : []);
      setLocalOrders(active ? getOrdersForAccount(active) : []);
      return;
    }
    const synced = syncGoogleUserToLocalAccount(user.uid, user.email, user.displayName);
    const active = synced ?? getActiveLocalAccount();
    setLocalAccounts(loadLocalAccountsDatabase());
    setActiveLocalAccount(active);
    setLocalHistory(active ? loadLocalAccountHistory(active.accountId) : []);
    setLocalOrders(
      getOrdersForAccount({
        accountId: active?.accountId,
        email: user.email || active?.email,
        uid: user.uid,
      }),
    );

    const unsubHistory = subscribeUserHistory(user.uid, setSavedHistory);
    const unsubOrders = subscribeUserOrders(user.uid, setSavedOrders);

    let cancelled = false;
    // Hydrate /users/{uid} Firestore cloud profile so returning logins restore avatar, DOB, address & delivery pref
    void loadUserProfileFromFirestore(user.uid)
      .then((cloudProfile) => {
        if (cancelled) return;
        if (cloudProfile) {
          const merged = upsertLocalAccount(
            {
              email: cloudProfile.email || user.email || '',
              displayName: cloudProfile.displayName || user.displayName || undefined,
              avatarId: cloudProfile.avatarId,
              dateOfBirth: cloudProfile.dateOfBirth,
              defaultAddress: cloudProfile.defaultAddress,
              linkedGoogleUid: user.uid,
            },
            true,
          );
          if (merged) {
            setLocalAccounts(loadLocalAccountsDatabase());
            setActiveLocalAccount(merged);
          }
          if (
            cloudProfile.deliveryPreference === 'bangkok-same-day' ||
            cloudProfile.deliveryPreference === 'bangkok-scheduled' ||
            cloudProfile.deliveryPreference === 'nationwide-express'
          ) {
            setDeliveryPreference(cloudProfile.deliveryPreference);
            saveDeliveryPreference(cloudProfile.deliveryPreference);
          }
        } else if (user.email) {
          void saveUserProfileToFirestore(user.uid, {
            displayName: active?.displayName || user.displayName || user.email.split('@')[0],
            email: user.email,
            avatarId: active?.avatarId,
            dateOfBirth: active?.dateOfBirth,
            defaultAddress: active?.defaultAddress,
            deliveryPreference,
          }).catch(() => {});
        }
      })
      .catch(() => {
        // Non-blocking if offline
      });

    void getFirebaseIdToken().then((token) => {
      if (!token || cancelled) return;
      return syncFirebaseCollectorWithEdge(token).then((result) => {
        if (!cancelled && result?.ok) {
          refreshLocalAccountState();
        }
      });
    });

    return () => {
      cancelled = true;
      unsubHistory();
      unsubOrders();
    };
  }, [deliveryPreference, refreshLocalAccountState, user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage restrictions
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage restrictions
    }
  }, [wishlistIds]);

  const handleSelectPreset = (nextId: DreamPresetId) => {
    setPresetId(nextId);
  };

  const handleToggleJungleAudio = () => {
    jungleAudioUserToggledRef.current = true;
    const next = !isJungleAudioOn;
    setIsJungleAudioOn(next);
    void loadHarpEngine().then((engine) => {
      if (next) {
        engine.startJungleSanctuary(ambientVolume, ambientTrack);
      } else {
        engine.stopJungleSanctuary();
      }
    });
  };

  const handleSelectAmbientTrack = (track: AmbientNatureTrackId) => {
    jungleAudioUserToggledRef.current = true;
    setAmbientTrack(track);
    setIsJungleAudioOn(true);
    void loadHarpEngine().then((engine) => {
      engine.startJungleSanctuary(ambientVolume, track);
    });
  };

  const handleChangeAmbientVolume = (vol: number) => {
    const clamped = Math.max(0.05, Math.min(0.8, vol));
    setAmbientVolume(clamped);
    if (isJungleAudioOn) {
      void loadHarpEngine().then((engine) => engine.setAmbientVolume(clamped));
    }
  };

  const handleSelectDeliveryPreference = useCallback(
    (pref: DeliveryPreferenceId) => {
      setDeliveryPreference(pref);
      saveDeliveryPreference(pref);
      if (user?.email) {
        void saveUserProfileToFirestore(user.uid, {
          displayName: activeLocalAccount?.displayName || user.displayName || user.email.split('@')[0],
          email: user.email,
          avatarId: activeLocalAccount?.avatarId,
          dateOfBirth: activeLocalAccount?.dateOfBirth,
          defaultAddress: activeLocalAccount?.defaultAddress,
          deliveryPreference: pref,
        }).catch(() => {});
      }
    },
    [activeLocalAccount, user],
  );

  const handleChangeGiftNote = useCallback((note: string) => {
    setGiftNote(note);
    saveGiftNote(note);
  }, []);

  const heroSpotlightSoap =
    SOAP_BY_ID.get(activePreset.spotlightSoapId) ?? ALL_SOAP_CREATIONS[0];

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems],
  );

  const handleToggleWishlist = useCallback((soapId: string) => {
    setWishlistIds((prev) =>
      prev.includes(soapId) ? prev.filter((id) => id !== soapId) : [...prev, soapId],
    );
  }, []);

  const handleToggleTvMode = useCallback(() => {
    const next = !isTvMode;
    setTvManualOverride(next);
    try {
      window.localStorage.setItem(TV_MODE_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage restrictions
    }
  }, [isTvMode]);

  const handleChangeSpaciousLayout = useCallback((spacious: boolean) => {
    setTvManualOverride(spacious);
    try {
      window.localStorage.setItem(TV_MODE_STORAGE_KEY, String(spacious));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleSelectCatalogMode = useCallback(
    (nextMode: CatalogPageMode) => {
      setCatalogMode(nextMode);
      if (typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          if (nextMode === 'soaps') {
            url.searchParams.delete('category');
          } else {
            url.searchParams.set('category', nextMode);
          }
          window.history.replaceState(null, '', url.toString());
        } catch {
          // Ignore URL state updates
        }
      }
      if (cookiePrefs.adCookies) {
        trackAdInterestCookie(
          nextMode === 'bath-bombs'
            ? 'vitamin_bath_bombs_soak'
            : nextMode === 'soaps'
              ? 'gold_leaf_bar_soaps'
              : nextMode === 'fruit-duos'
                ? 'luxury_fruit_duos_deadsea'
                : nextMode === 'category-2'
                  ? 'atelier_category_two_archive'
                  : `art_era_${nextMode}`,
        );
      }
    },
    [cookiePrefs.adCookies],
  );

  const isEraMode =
    catalogMode === 'medieval' ||
    catalogMode === 'renaissance' ||
    catalogMode === 'baroque' ||
    catalogMode === 'romanticism' ||
    catalogMode === 'enlightenment';
  const activeEraMeta = isEraMode ? (ART_ERA_BY_ID.get(catalogMode) ?? null) : null;

  const getEraBtnLabel = (eraId: ArtEraId) => {
    switch (eraId) {
      case 'medieval':
        return t.modeMedievalBtn;
      case 'renaissance':
        return t.modeRenaissanceBtn;
      case 'baroque':
        return t.modeBaroqueBtn;
      case 'romanticism':
        return t.modeRomanticismBtn;
      case 'enlightenment':
        return t.modeEnlightenmentBtn;
    }
  };

  const handleOpenPodium = useCallback(
    (id: string) => {
      setPodiumSoapId(id);
      const soap = SOAP_BY_ID.get(id);
      if (soap) {
        if (cookiePrefs.adCookies) {
          trackAdInterestCookie(`soap_${soap.line}_${soap.luxuryInlay.type}`);
        }
        if (cookiePrefs.savedHistory) {
          const display = getSoapDisplay(soap);
          const historyPayload = {
            itemId: soap.id,
            itemType: 'soap' as const,
            title: display.name,
            subtitle: `${display.themeLabel} · ${display.scentMood}`,
            imageUrl: soap.imageUrl,
            priceThb: soap.priceUsd,
          };
          if (user) {
            void recordUserHistory(user.uid, historyPayload).catch(() => {});
            void getFirebaseIdToken().then((token) => {
              if (token) void syncCollectorHistoryEdge(token, historyPayload);
            });
          }
          if (activeLocalAccount) {
            setLocalHistory(recordLocalAccountHistory(activeLocalAccount.accountId, historyPayload));
          }
        }
      }
    },
    [activeLocalAccount, cookiePrefs.adCookies, cookiePrefs.savedHistory, getSoapDisplay, user],
  );

  const handleOpenBombNutrition = useCallback(
    (id: string) => {
      setActiveBombNutritionId(id);
      const bomb = BATH_BOMB_BY_ID.get(id);
      if (bomb) {
        if (cookiePrefs.adCookies) {
          trackAdInterestCookie(`bomb_${bomb.line}_${bomb.nutrientFocus}`);
        }
        if (cookiePrefs.savedHistory) {
          const title = lang === 'th' ? bomb.nameTh : bomb.nameEn;
          const soakMood = lang === 'th' ? bomb.soakMoodTh : bomb.soakMoodEn;
          const historyPayload = {
            itemId: bomb.id,
            itemType: 'bath-bomb' as const,
            title,
            subtitle: soakMood,
            imageUrl: bomb.imageUrl,
            priceThb: BATH_BOMB_PRICE_TIERS.single,
          };
          if (user) {
            void recordUserHistory(user.uid, historyPayload).catch(() => {});
            void getFirebaseIdToken().then((token) => {
              if (token) void syncCollectorHistoryEdge(token, historyPayload);
            });
          }
          if (activeLocalAccount) {
            setLocalHistory(recordLocalAccountHistory(activeLocalAccount.accountId, historyPayload));
          }
        }
      }
    },
    [activeLocalAccount, cookiePrefs.adCookies, cookiePrefs.savedHistory, lang, user],
  );

  const handleOpenBagDrawer = useCallback(() => {
    setBagMounted(true);
    setIsBagDrawerOpen(true);
  }, []);

  const handleCloseBagDrawer = useCallback(() => {
    setIsBagDrawerOpen(false);
  }, []);

  const handleClearBag = useCallback(() => {
    setBagItems([]);
  }, []);

  const handleClosePodium = useCallback(() => {
    setPodiumSoapId(null);
  }, []);

  const handleCloseBombModal = useCallback(() => {
    setActiveBombNutritionId(null);
  }, []);

  const handleOrderCompleted = useCallback(
    (completedReceipt: OrderReceipt) => {
      const deltas = completedReceipt.items.map((item) => ({
        id: item.editionId,
        qty: item.quantity,
      }));
      const totalQty = incrementLocalSoldCounts(deltas);
      setItemSoldDeltas(loadLocalItemSoldMap());
      setTotalSoldCount((prev) => prev + totalQty);

      // Persist full itemized production order & auto-link into Local Accounts DB
      void recordAtelierOrder({
        orderNumber: completedReceipt.orderNumber,
        customerUid: user?.uid ?? null,
        customerEmailVerified: Boolean(user?.emailVerified),
        customerName: completedReceipt.customerName,
        customerEmail: completedReceipt.customerEmail,
        shippingAddress: completedReceipt.shippingAddress,
        gpsLabel: completedReceipt.gpsLabel,
        engravingNote: completedReceipt.engravingNote,
        paymentMethod: completedReceipt.paymentMethod,
        paymentStatus: completedReceipt.paymentStatus,
        paymentReference: completedReceipt.paymentReference,
        items: completedReceipt.items.map((it) => ({
          cartKey: it.cartKey,
          editionId: it.editionId,
          name: it.name,
          scentName: it.scentName,
          priceUsd: it.priceUsd,
          quantity: it.quantity,
          giftNote: it.giftNote,
          imageUrl: it.imageUrl,
        })),
        subtotalThb: completedReceipt.subtotalUsd,
        shippingThb: completedReceipt.shippingUsd,
        totalThb: completedReceipt.totalUsd,
      }).then((recorded) => {
        const nextActive = getActiveLocalAccount();
        setLocalAccounts(loadLocalAccountsDatabase());
        setActiveLocalAccount(nextActive);
        setLocalOrders(
          getOrdersForAccount({
            accountId: recorded.accountId || nextActive?.accountId,
            email: user?.email || recorded.customerEmail || nextActive?.email,
            uid: user?.uid,
          }),
        );
      });

      if (user) {
        void recordGlobalSoldIncrement(totalQty, totalSoldCount, true);
        if (cookiePrefs.savedHistory) {
          const firstName = completedReceipt.items[0]?.name ?? 'GentleBubble Atelier';
          const summaryTitle =
            completedReceipt.items.length > 1
              ? `${firstName} +${completedReceipt.items.length - 1}`
              : firstName;
          void recordUserOrder(user.uid, {
            orderNumber: completedReceipt.orderNumber,
            totalThb: completedReceipt.totalUsd,
            itemCount: totalQty,
            summaryTitle,
            paymentMethod: completedReceipt.paymentMethod,
            paymentStatus: completedReceipt.paymentStatus,
            ...(completedReceipt.paymentStatus === 'paid' ? { paidAtMs: Date.now() } : {}),
            paymentReference: completedReceipt.paymentReference,
          }).catch(() => {});
        }
      }
    },
    [cookiePrefs.savedHistory, totalSoldCount, user],
  );

  const handleSelectHistoryItem = useCallback((entry: SavedHistoryItem) => {
    if (entry.itemType === 'bath-bomb') {
      setCatalogMode('bath-bombs');
      setActiveBombNutritionId(entry.itemId);
    } else if (entry.itemType === 'soap') {
      setCatalogMode('soaps');
      setPodiumSoapId(entry.itemId);
    }
  }, []);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithGooglePopup();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google Sign-In could not be completed. Please try again or use your email below.',
      );
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const handleEmailSignIn = useCallback(async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithEmailPassword(email, password);
      return true;
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Could not log in. Please check your email and password.',
      );
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const handleEmailSignUp = useCallback(
    async (displayName: string, email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      setIsSigningIn(true);
      try {
        const createdUser = await signUpWithEmailPassword(email, password, displayName);
        void saveUserProfileToFirestore(createdUser.uid, {
          displayName: displayName || email.split('@')[0],
          email,
          deliveryPreference,
        }).catch(() => {});
        return true;
      } catch (err) {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Could not create your account right now. Please try again.',
        );
        return false;
      } finally {
        setIsSigningIn(false);
      }
    },
    [deliveryPreference],
  );

  const handlePasswordReset = useCallback(async (email: string): Promise<boolean> => {
    setAuthError(null);
    try {
      await sendPasswordReset(email);
      return true;
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Could not send password reset email right now.',
      );
      return false;
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutAccount();
    } catch {
      // Ignore sign out issues
    }
  }, []);

  const handleClearHistory = useCallback(async () => {
    if (user) {
      try {
        await clearUserHistory(user.uid);
      } catch {
        // Ignore error cleanly
      }
    }
    if (activeLocalAccount) {
      clearLocalAccountHistory(activeLocalAccount.accountId);
      setLocalHistory([]);
    }
  }, [activeLocalAccount, user]);

  const handleConnectLocalAccount = useCallback(
    (
      displayName: string,
      email: string,
      extra?: { avatarId?: string; dateOfBirth?: string; defaultAddress?: string },
    ) => {
      const connected = upsertLocalAccount(
        {
          email,
          displayName,
          avatarId: extra?.avatarId,
          dateOfBirth: extra?.dateOfBirth,
          defaultAddress: extra?.defaultAddress,
          ...(user ? { linkedGoogleUid: user.uid } : {}),
        },
        true,
      );
      refreshLocalAccountState(connected);
      if (user) {
        void saveUserProfileToFirestore(user.uid, {
          displayName,
          email: user.email || email,
          avatarId: extra?.avatarId,
          dateOfBirth: extra?.dateOfBirth,
          defaultAddress: extra?.defaultAddress,
          deliveryPreference,
        }).catch(() => {});
      }
    },
    [deliveryPreference, refreshLocalAccountState, user],
  );

  const handleSwitchLocalAccount = useCallback(
    (accountId: string) => {
      const switched = switchActiveLocalAccount(accountId);
      refreshLocalAccountState(switched);
    },
    [refreshLocalAccountState],
  );

  const handleDisconnectLocalAccount = useCallback(() => {
    signOutLocalAccount();
    refreshLocalAccountState(null);
  }, [refreshLocalAccountState]);

  const handleDeleteAccount = useCallback(async () => {
    if (activeLocalAccount) {
      deleteLocalAccount(activeLocalAccount.accountId, activeLocalAccount.email);
    }
    if (user) {
      try {
        await clearUserHistory(user.uid);
        await deleteUserProfileFromFirestore(user.uid);
      } catch {
        // Ignore Firestore cleanup error if offline
      }
      try {
        await signOutAccount();
      } catch {
        // Ignore sign-out errors
      }
    }
    setLocalHistory([]);
    setLocalOrders([]);
    refreshLocalAccountState(null, null);
    setIsAccountModalOpen(false);
  }, [activeLocalAccount, refreshLocalAccountState, user]);

  const mergedHistory = useMemo(() => {
    const byId = new Map<string, SavedHistoryItem>();
    for (const item of [...savedHistory, ...localHistory]) {
      const prev = byId.get(item.entryId);
      if (!prev || item.viewedAtMs > prev.viewedAtMs) {
        byId.set(item.entryId, item);
      }
    }
    return Array.from(byId.values()).sort((a, b) => b.viewedAtMs - a.viewedAtMs);
  }, [localHistory, savedHistory]);

  const mergedOrderItems = useMemo(() => {
    const byOrderNumber = new Map<string, AtelierOrderRecord>();
    for (const ord of localOrders) {
      byOrderNumber.set(ord.orderNumber, ord);
    }
    for (const s of savedOrders) {
      const existing = byOrderNumber.get(s.orderNumber);
      if (existing) {
        byOrderNumber.set(s.orderNumber, {
          ...existing,
          status: s.status ?? existing.status,
          paymentStatus: s.paymentStatus ?? existing.paymentStatus,
          paidAtMs: s.paidAtMs ?? existing.paidAtMs,
          paymentReference: s.paymentReference ?? existing.paymentReference,
          trackingCode: s.trackingCode ?? existing.trackingCode,
          carrier: s.carrier ?? existing.carrier,
          updatedAtMs: Math.max(existing.updatedAtMs, s.createdAtMs),
        });
      } else {
        byOrderNumber.set(s.orderNumber, {
          orderNumber: s.orderNumber,
          accountId: activeLocalAccount?.accountId,
          customerUid: user?.uid,
          customerName: user?.displayName || activeLocalAccount?.displayName || 'Maison Collector',
          customerEmail: user?.email || activeLocalAccount?.email || '',
          shippingAddress: activeLocalAccount?.defaultAddress || '',
          paymentMethod: s.paymentMethod,
          paymentStatus: s.paymentStatus ?? 'paid',
          paidAtMs: s.paidAtMs,
          paymentReference: s.paymentReference,
          trackingCode: s.trackingCode,
          carrier: s.carrier,
          items: [
            {
              cartKey: s.orderNumber,
              editionId: s.orderNumber,
              name: s.summaryTitle,
              scentName: `${s.itemCount} items`,
              priceUsd: s.totalThb,
              quantity: 1,
            },
          ],
          subtotalThb: s.totalThb,
          shippingThb: 0,
          totalThb: s.totalThb,
          status: s.status ?? 'queued',
          completedSteps: [],
          createdAtMs: s.createdAtMs,
          updatedAtMs: s.createdAtMs,
          source: 'firestore',
        });
      }
    }
    return Array.from(byOrderNumber.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [activeLocalAccount, localOrders, savedOrders, user]);

  const handleRefreshOrderTracking = useCallback(async () => {
    const fallbackEmail = activeLocalAccount?.email || user?.email || '';
    const targets = mergedOrderItems.slice(0, 8).filter((o) => o.customerEmail || fallbackEmail);
    if (targets.length === 0) return;

    const updates = await Promise.all(
      targets.map(async (ord) => {
        const tracking = await fetchLiveOrderTracking(
          ord.orderNumber,
          ord.customerEmail || fallbackEmail,
        );
        return tracking ? { orderNumber: ord.orderNumber, tracking } : null;
      }),
    );

    const updateMap = new Map(
      updates
        .filter((u): u is NonNullable<typeof u> => Boolean(u))
        .map((u) => [u.orderNumber, u.tracking]),
    );
    if (updateMap.size === 0) return;

    const currentLocal = loadLocalAtelierOrders();
    const updatedLocal = currentLocal.map((ord) => {
      const patch = updateMap.get(ord.orderNumber);
      return patch ? { ...ord, ...patch } : ord;
    });
    saveLocalAtelierOrders(updatedLocal);
    refreshLocalAccountState();
  }, [activeLocalAccount, mergedOrderItems, refreshLocalAccountState, user]);

  const handleSaveCookiePrefs = useCallback(
    (next: { savedHistory: boolean; adCookies: boolean }) => {
      setCookiePrefs(persistCookiePreferences(next));
    },
    [],
  );

  const highlightRecentItem = useCallback((cartKey: string) => {
    setRecentAddedKey(cartKey);
    window.setTimeout(() => {
      setRecentAddedKey((curr) => (curr === cartKey ? null : curr));
    }, 1100);
  }, []);

  const handleAddSoapToBag = useCallback(
    (soap: SoapCreation, quantity: number, sizeOrSlice: boolean | SoapSizeTier) => {
      const sizeTier: SoapSizeTier =
        typeof sizeOrSlice === 'boolean' ? (sizeOrSlice ? 'small' : 'full') : sizeOrSlice;
      const cartKey = sizeTier === 'full' ? soap.id : `${soap.id}__${sizeTier}`;
      const unitPrice =
        sizeTier === 'small'
          ? soap.slice100gUsd
          : sizeTier === 'mega'
            ? soap.hugeBlockThb ?? SOAP_PRICE_TIERS.mega
            : soap.priceUsd;
      const sizeLabel =
        sizeTier === 'small'
          ? t.sizeSmall
          : sizeTier === 'mega'
            ? t.sizeMega
            : t.sizeFull;
      const display = getSoapDisplay(soap);

      setBagItems((prev) => {
        const existing = prev.find((item) => item.cartKey === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item,
          );
        }
        return [
          ...prev,
          {
            cartKey,
            editionId: soap.id,
            name: `${display.name} (${sizeLabel})`,
            scentName: `${display.scentMood} · ${display.inlayLabel}`,
            priceUsd: unitPrice,
            quantity,
            imageUrl: soap.imageUrl,
            fallbackGradient: soap.fallbackGradient,
          },
        ];
      });

      highlightRecentItem(cartKey);
    },
    [getSoapDisplay, highlightRecentItem, t.sizeFull, t.sizeMega, t.sizeSmall],
  );

  const handleAddBombToBag = useCallback(
    (bomb: BathBombCreation, quantity: number, packTier: BathBombPackTier) => {
      const cartKey = packTier === 'single' ? bomb.id : `${bomb.id}__${packTier}`;
      const unitPrice = BATH_BOMB_PRICE_TIERS[packTier];
      const packLabel =
        packTier === 'single'
          ? t.bathSinglePack
          : packTier === 'duo'
            ? t.bathDuoPack
            : t.bathCofferPack;
      const bombName = lang === 'th' ? bomb.nameTh : bomb.nameEn;
      const waterHueName = lang === 'th' ? bomb.waterHueNameTh : bomb.waterHueNameEn;
      const soakMood = lang === 'th' ? bomb.soakMoodTh : bomb.soakMoodEn;

      setBagItems((prev) => {
        const existing = prev.find((item) => item.cartKey === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item,
          );
        }
        return [
          ...prev,
          {
            cartKey,
            editionId: bomb.id,
            name: `${bombName} (${packLabel})`,
            scentName: `${waterHueName} · ${soakMood}`,
            priceUsd: unitPrice,
            quantity,
            imageUrl: bomb.imageUrl,
            fallbackGradient: bomb.fallbackGradient,
          },
        ];
      });

      highlightRecentItem(cartKey);
    },
    [highlightRecentItem, lang, t.bathCofferPack, t.bathDuoPack, t.bathSinglePack],
  );

  const handleAddGiftSetToBag = useCallback(
    (
      giftSet: MarbleCassetteEdition,
      ribbonFinish: string,
      giftNote: string,
      imageUrl: string,
    ) => {
      const normalizedNote = giftNote.trim();
      const cartKey = `${giftSet.id}__${ribbonFinish}__${normalizedNote || 'none'}`;
      const caseDisplay = getCaseDisplay(giftSet);
      setBagItems((prev) => {
        const existing = prev.find((item) => item.cartKey === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item,
          );
        }
        return [
          ...prev,
          {
            cartKey,
            editionId: giftSet.id,
            name: caseDisplay.name,
            scentName: ribbonFinish,
            priceUsd: giftSet.priceUsd,
            quantity: 1,
            imageUrl,
            fallbackGradient: 'from-[#F1E6D6] via-[#E5D3BD] to-[#C69C60]',
            giftNote: normalizedNote || undefined,
          },
        ];
      });

      highlightRecentItem(cartKey);
    },
    [getCaseDisplay, highlightRecentItem],
  );

  const handleAddBathBombCaseToBag = useCallback(
    (
      bombCase: BathBombMarbleCaseEdition,
      ribbonFinish: string,
      giftNote: string,
      imageUrl: string,
    ) => {
      const normalizedNote = giftNote.trim();
      const cartKey = `${bombCase.id}__${ribbonFinish}__${normalizedNote || 'none'}`;
      const caseTitle = lang === 'th' ? bombCase.titleTh : bombCase.titleEn;

      setBagItems((prev) => {
        const existing = prev.find((item) => item.cartKey === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item,
          );
        }
        return [
          ...prev,
          {
            cartKey,
            editionId: bombCase.id,
            name: caseTitle,
            scentName: ribbonFinish,
            priceUsd: bombCase.priceThb,
            quantity: 1,
            imageUrl,
            fallbackGradient: 'from-[#F1E6D6] via-[#E5D3BD] to-[#C69C60]',
            giftNote: normalizedNote || undefined,
          },
        ];
      });

      highlightRecentItem(cartKey);
    },
    [highlightRecentItem, lang],
  );

  const handleAddVaultToBag = useCallback(
    (item: VaultPairedFormulation, variant: 'bar' | 'bomb' | 'pair') => {
      const cartKey = `${item.id}__${variant}`;
      const unitPrice =
        variant === 'bar'
          ? VAULT_PRICING.barThb
          : variant === 'bomb'
            ? VAULT_PRICING.bombThb
            : VAULT_PRICING.pairedDuoThb;
      const itemLabel =
        variant === 'bar'
          ? `${item.brandName} · ${item.shortBarStamp}`
          : variant === 'bomb'
            ? `${item.brandName} · ${item.shortBombStamp}`
            : `${item.brandName} · Paired Duo (${item.shortBarStamp} + ${item.shortBombStamp})`;
      const emotionalNote = lang === 'th' ? item.emotionalTeaseTh : item.emotionalTeaseEn;
      const goldCoreNote = `${item.goldLeafTone === 'pink-gold' ? t.vaultPinkGoldTag : t.vaultYellowGoldTag} · ${
        item.crystalFinish === 'salt-crystals' ? t.vaultSaltCrystalTag : t.vaultCarvedGrooveTag
      }`;
      const scentLabel = `${emotionalNote} · ${goldCoreNote} · ${
        variant === 'bar' ? item.soapName : variant === 'bomb' ? item.bombName : `${item.soapName} + ${item.bombName}`
      }`;

      setBagItems((prev) => {
        const existing = prev.find((bagItem) => bagItem.cartKey === cartKey);
        if (existing) {
          return prev.map((bagItem) =>
            bagItem.cartKey === cartKey ? { ...bagItem, quantity: bagItem.quantity + 1 } : bagItem,
          );
        }
        return [
          ...prev,
          {
            cartKey,
            editionId: item.id,
            name: itemLabel,
            scentName: scentLabel,
            priceUsd: unitPrice,
            quantity: 1,
            imageUrl: item.imageUrl,
            fallbackGradient: 'from-[#FAF2EA] via-[#EFE0D3] to-[#C8A890]',
          },
        ];
      });

      if (cookiePrefs.savedHistory) {
        const historyPayload = {
          itemId: item.id,
          itemType: variant === 'bomb' ? ('bath-bomb' as const) : ('soap' as const),
          title: itemLabel,
          subtitle: `${emotionalNote} · ${goldCoreNote}`,
          imageUrl: item.imageUrl.slice(0, 480),
          priceThb: unitPrice,
        };
        if (user) {
          void recordUserHistory(user.uid, historyPayload).catch(() => {});
        }
        if (activeLocalAccount) {
          setLocalHistory(recordLocalAccountHistory(activeLocalAccount.accountId, historyPayload));
        }
      }

      highlightRecentItem(cartKey);
    },
    [
      activeLocalAccount,
      cookiePrefs.savedHistory,
      highlightRecentItem,
      lang,
      t.vaultCarvedGrooveTag,
      t.vaultPinkGoldTag,
      t.vaultSaltCrystalTag,
      t.vaultYellowGoldTag,
      user,
    ],
  );

  const handleAddVaultMarbleBoxToBag = useCallback(
    (box: VaultMarbleBoxEdition, ribbonAndLoofahs: string, engravingNote: string) => {
      const normalizedNote = engravingNote.trim();
      const cartKey = `${box.id}__${ribbonAndLoofahs}__${normalizedNote || 'none'}`;
      const boxTitle = lang === 'th' ? box.titleTh : box.titleEn;

      setBagItems((prev) => {
        const existing = prev.find((bagItem) => bagItem.cartKey === cartKey);
        if (existing) {
          return prev.map((bagItem) =>
            bagItem.cartKey === cartKey ? { ...bagItem, quantity: bagItem.quantity + 1 } : bagItem,
          );
        }
        return [
          ...prev,
          {
            cartKey,
            editionId: box.id,
            name: boxTitle,
            scentName: ribbonAndLoofahs,
            priceUsd: box.priceThb,
            quantity: 1,
            imageUrl: box.imageUrl,
            fallbackGradient: 'from-[#F1E6D6] via-[#E5D3BD] to-[#C69C60]',
            giftNote: normalizedNote || undefined,
          },
        ];
      });

      if (cookiePrefs.savedHistory) {
        const historyPayload = {
          itemId: box.id,
          itemType: 'marble-case' as const,
          title: boxTitle.slice(0, 150),
          subtitle: ribbonAndLoofahs.slice(0, 190),
          imageUrl: box.imageUrl.slice(0, 480),
          priceThb: box.priceThb,
        };
        if (user) {
          void recordUserHistory(user.uid, historyPayload).catch(() => {});
        }
        if (activeLocalAccount) {
          setLocalHistory(recordLocalAccountHistory(activeLocalAccount.accountId, historyPayload));
        }
      }

      highlightRecentItem(cartKey);
    },
    [activeLocalAccount, cookiePrefs.savedHistory, highlightRecentItem, lang, user],
  );

  const handleCloseMobileKits = useCallback(() => {
    setIsMobileKitsOpen(false);
    try {
      window.sessionStorage.setItem('gb-mobile-kits-dismissed', '1');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleOrderMobileKit = useCallback(
    (kit: ResolvedMobileRitualKit) => {
      const kitTitle = lang === 'th' ? kit.titleTh : kit.titleEn;
      const soapName = getSoapDisplay(kit.soap).name;
      const bombName = lang === 'th' ? kit.bomb.nameTh : kit.bomb.nameEn;
      const candleName = lang === 'th' ? kit.candle.nameTh : kit.candle.nameEn;
      const loofahName = lang === 'th' ? kit.loofahNameTh : kit.loofahNameEn;
      const chestTitle = lang === 'th' ? kit.chestTitleTh : kit.chestTitleEn;
      const summarySubtitle = `${soapName} + ${bombName} + ${candleName} + ${chestTitle} (${loofahName})`;

      setBagItems((prev) => {
        const existing = prev.find((item) => item.cartKey === kit.id);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === kit.id ? { ...item, quantity: item.quantity + 1 } : item,
          );
        }
        return [
          ...prev,
          {
            cartKey: kit.id,
            editionId: kit.soap.id,
            name: `${kitTitle} (${t.mobileKitsBarLabel} + ${t.mobileKitsBombLabel} + ${t.mobileKitsCandleLabel} + ${t.mobileKitsChestLabel})`,
            scentName: summarySubtitle,
            priceUsd: kit.kitPriceThb,
            quantity: 1,
            imageUrl: kit.marbleChestImageUrl,
            fallbackGradient: kit.soap.fallbackGradient,
          },
        ];
      });

      if (cookiePrefs.savedHistory) {
        const historyPayload = {
          itemId: kit.soap.id,
          itemType: 'soap' as const,
          title: kitTitle,
          subtitle: summarySubtitle.slice(0, 190),
          imageUrl: kit.marbleChestImageUrl,
          priceThb: kit.kitPriceThb,
        };
        if (user) {
          void recordUserHistory(user.uid, historyPayload).catch(() => {});
        }
        if (activeLocalAccount) {
          setLocalHistory(recordLocalAccountHistory(activeLocalAccount.accountId, historyPayload));
        }
      }

      highlightRecentItem(kit.id);
    },
    [
      activeLocalAccount,
      cookiePrefs.savedHistory,
      getSoapDisplay,
      highlightRecentItem,
      lang,
      t.mobileKitsBarLabel,
      t.mobileKitsBombLabel,
      t.mobileKitsCandleLabel,
      t.mobileKitsChestLabel,
      user,
    ],
  );

  const handleAddCustomBundleToBag = useCallback(
    (bundleItem: BagItem) => {
      setBagItems((prev) => {
        const existing = prev.find((item) => item.cartKey === bundleItem.cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === bundleItem.cartKey
              ? { ...item, quantity: item.quantity + bundleItem.quantity }
              : item,
          );
        }
        return [...prev, bundleItem];
      });
      highlightRecentItem(bundleItem.cartKey);
    },
    [highlightRecentItem],
  );

  const handleUpdateBagQuantity = (cartKey: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveBagItem = (cartKey: string) => {
    setBagItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  return (
    <MotionConfig reducedMotion="user">
      <SeoHeadSync catalogMode={catalogMode} lang={lang} />
      <div className="relative min-h-screen overflow-x-clip flex flex-col bg-transparent text-[var(--ink)] transition-colors duration-300">
        {/* Keyboard & Agentic Browsing Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[var(--surface-card)] focus:text-[var(--ink)] focus:border focus:border-[var(--border)] focus:shadow-lg focus:text-xs focus:font-semibold"
        >
          {lang === 'th' ? 'ข้ามไปยังเนื้อหาหลัก' : 'Skip to main content'}
        </a>

        {/* Lightweight GPU-Composited Jungle Backdrop + Animated Tropical Wildlife + Deferred Bubbles */}
        <StarfallNightAtmosphere preset={activePreset} catalogMode={catalogMode} />
        <TropicalWildlifeLayer presetId={activePreset.id} />
        <Suspense fallback={null}>
          <FloatingSoapBubblesOverlay />
        </Suspense>

        {/* Sleek Single-Row Top Bar (52px reserved height -> zero CLS) */}
        <header className="atelier-sticky-header z-40 h-[52px] min-h-[52px] border-b border-[var(--border)] bg-[var(--canvas)]/92 backdrop-blur-md">
          <div className="atelier-container h-[52px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-5">
            <a
              href="#hero"
              aria-label="GentleBubble by AR — Home"
              className="inline-flex items-center gap-1.5 sm:gap-2 text-[var(--ink)] whitespace-nowrap shrink-0 min-w-0"
            >
              <RedesignedLogoMotif variant="original-3d" size={28} className="shrink-0 sm:scale-105" />
              <BrandWordmark
                className="text-sm sm:text-lg lg:text-xl font-medium text-[var(--ink)] truncate"
                accentHex={accentHex}
              />
              <JungleBirdLottie />
            </a>

            <nav
              aria-label="Primary sections"
              className={`hidden lg:flex items-center lg:gap-5 xl:gap-6 text-xs font-medium text-[var(--muted)] transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${isLangTransitioning ? 'opacity-20' : 'opacity-100'}`}
            >
              <a
                href="#collection"
                onClick={() => triggerRevealSection('collection')}
                className="hover:text-[var(--ink)] whitespace-nowrap shrink-0"
              >
                {lang === 'th' ? 'ช้อปทั้งหมด' : 'Shop'}
              </a>
              <a
                href="#marble-builder"
                onClick={() => triggerRevealSection('marble-builder')}
                className="hover:text-[var(--ink)] whitespace-nowrap shrink-0 inline-flex items-center gap-1"
              >
                <Gift className="w-3.5 h-3.5" style={{ color: accentHex }} />
                <span>{lang === 'th' ? 'จัดเซตหีบ 4 ชิ้น' : '4-Piece Builder'}</span>
              </a>
              <a
                href="#atelier"
                onClick={() => triggerRevealSection('atelier')}
                className="hover:text-[var(--ink)] whitespace-nowrap shrink-0"
              >
                {t.navStory}
              </a>
              <a
                href="#guestbook"
                onClick={() => triggerRevealSection('guestbook')}
                className="hover:text-[var(--ink)] whitespace-nowrap shrink-0 inline-flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" style={{ color: accentHex }} />
                <span>{lang === 'th' ? 'สมุดเยี่ยมชม' : 'Guestbook'}</span>
              </a>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Synced Ambient Nature Sound Toggle */}
              <button
                type="button"
                data-testid="ambient-audio-toggle"
                onClick={handleToggleJungleAudio}
                aria-pressed={isJungleAudioOn}
                aria-label={
                  isJungleAudioOn
                    ? lang === 'th'
                      ? 'ปิดเสียงธรรมชาติ'
                      : 'Mute ambient sound'
                    : lang === 'th'
                      ? 'เปิดเสียงธรรมชาติ'
                      : 'Unmute ambient sound'
                }
                title={
                  isJungleAudioOn
                    ? `${Math.round(ambientVolume * 100)}%`
                    : lang === 'th'
                      ? 'ปิดเสียง'
                      : 'Muted'
                }
                className="luxury-3d-pill h-8 px-2 sm:px-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[11px] font-semibold text-[var(--ink)] cursor-pointer inline-flex items-center gap-1.5 shrink-0"
              >
                {isJungleAudioOn ? (
                  <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 shrink-0 text-[var(--muted)]" />
                )}
                <span className="hidden xl:inline tabular-figures">
                  {isJungleAudioOn
                    ? `${Math.round(ambientVolume * 100)}%`
                    : lang === 'th'
                      ? 'ปิดเสียง'
                      : 'Muted'}
                </span>
              </button>

              {/* Compact EN / ไทย Language Switch */}
              <button
                type="button"
                data-testid="header-lang-toggle"
                onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
                aria-label={lang === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'}
                className="luxury-3d-pill h-8 px-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[11px] font-semibold text-[var(--ink)] cursor-pointer inline-flex items-center justify-center shrink-0"
              >
                {lang === 'th' ? 'EN' : 'ไทย'}
              </button>

              {/* Visible Firebase Log In / Sign Up & Member Account Button */}
              <button
                type="button"
                data-testid="header-account-btn"
                onClick={() => {
                  setAuthError(null);
                  setIsAccountModalOpen(true);
                }}
                aria-label={
                  user || activeLocalAccount
                    ? user?.displayName || activeLocalAccount?.displayName || t.historyBtn
                    : lang === 'th'
                      ? 'เข้าสู่ระบบ / สมัครสมาชิก'
                      : 'Log In / Sign Up'
                }
                className="luxury-3d-pill h-8 px-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[11px] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              >
                {user || activeLocalAccount ? (
                  <>
                    <History className="w-3.5 h-3.5" style={{ color: accentHex }} />
                    <span className="hidden sm:inline max-w-[92px] truncate">
                      {user?.displayName || activeLocalAccount?.displayName || t.historyBtn}
                    </span>
                    {mergedOrderItems.length > 0 && (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[9px] font-bold tabular-figures"
                        style={{ backgroundColor: accentHex, color: accentTextHex }}
                      >
                        {mergedOrderItems.length}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5" style={{ color: accentHex }} />
                    <span className="hidden sm:inline">
                      {lang === 'th' ? 'เข้าสู่ระบบ' : 'Log In / Sign Up'}
                    </span>
                  </>
                )}
              </button>

              {/* Spacious Slide-Over Settings Drawer */}
              <SettingsGearMenu
                presetId={presetId}
                activePreset={activePreset}
                accentHex={accentHex}
                accentTextHex={accentTextHex}
                isSoundOn={isJungleAudioOn}
                ambientTrack={ambientTrack}
                ambientVolume={ambientVolume}
                deliveryPreference={deliveryPreference}
                isSpaciousLayout={isTvMode}
                onSelectPreset={handleSelectPreset}
                onToggleSound={handleToggleJungleAudio}
                onSelectAmbientTrack={handleSelectAmbientTrack}
                onChangeAmbientVolume={handleChangeAmbientVolume}
                onSelectDeliveryPreference={handleSelectDeliveryPreference}
                onChangeSpaciousLayout={handleChangeSpaciousLayout}
                onOpenAccount={() => {
                  setAuthError(null);
                  setIsAccountModalOpen(true);
                }}
                accountLabel={
                  user?.displayName ||
                  activeLocalAccount?.displayName ||
                  (lang === 'th' ? 'เข้าสู่ระบบ / สมัครสมาชิก' : 'Log In / Sign Up')
                }
              />

              <button
                type="button"
                data-testid="header-bag-btn"
                onClick={handleOpenBagDrawer}
                className="luxury-3d-pill h-8 px-3 sm:px-3.5 rounded-full text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0 tabular-figures inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: accentHex,
                  color: accentTextHex,
                }}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>
                  {t.bagBtn} ({totalBagCount})
                </span>
              </button>
            </div>
          </div>
          <div
            ref={scrollProgressRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left opacity-75"
            style={{
              backgroundColor: accentHex,
              transform: 'scaleX(0)',
              willChange: 'transform',
            }}
          />
        </header>

        {/* Balanced 1440px Editorial Gallery with smooth faded language transition */}
        <main
          id="main-content"
          className={`relative z-10 flex-1 min-w-0 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${isLangTransitioning ? 'opacity-15' : 'opacity-100'}`}
          style={{ willChange: isLangTransitioning ? 'opacity' : 'auto' }}
        >
          {/* Wide Full-Width Horizontal Soap & Era Tab Strip (Zero Floating Dropdowns) */}
          <nav
            aria-label={lang === 'th' ? 'หมวดหมู่สบู่และยุคศิลปะ' : 'Soap & Art Era collections'}
            data-testid="wide-collection-tabs"
            className="relative z-30 min-h-[42px] border-b border-[var(--border)] bg-[var(--surface-card)]/94 backdrop-blur-md shadow-xs"
          >
            <div className="atelier-container min-h-[42px] py-1.5 flex items-center">
              <div
                role="tablist"
                aria-label="Collection Mode"
                className="no-scrollbar w-full flex flex-nowrap items-center justify-start xl:justify-between gap-2 sm:gap-2.5 overflow-x-auto whitespace-nowrap snap-x py-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  data-testid="tab-soaps"
                  aria-selected={catalogMode === 'soaps'}
                  onClick={() => handleSelectCatalogMode('soaps')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 snap-start"
                  style={{
                    backgroundColor: catalogMode === 'soaps' ? accentHex : 'transparent',
                    color: catalogMode === 'soaps' ? accentTextHex : 'var(--ink)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.modeSoapsBtn}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  data-testid="tab-bath-bombs"
                  aria-selected={catalogMode === 'bath-bombs'}
                  onClick={() => handleSelectCatalogMode('bath-bombs')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 snap-start"
                  style={{
                    backgroundColor: catalogMode === 'bath-bombs' ? accentHex : 'transparent',
                    color: catalogMode === 'bath-bombs' ? accentTextHex : 'var(--ink)',
                  }}
                >
                  <ScrollText className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.modeBathBombsBtn}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  data-testid="tab-fruit-duos"
                  aria-selected={catalogMode === 'fruit-duos'}
                  onClick={() => handleSelectCatalogMode('fruit-duos')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 snap-start"
                  style={{
                    backgroundColor: catalogMode === 'fruit-duos' ? accentHex : 'transparent',
                    color: catalogMode === 'fruit-duos' ? accentTextHex : 'var(--ink)',
                  }}
                >
                  <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.modeFruitDuosBtn}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  data-testid="tab-category-2"
                  aria-selected={catalogMode === 'category-2'}
                  onClick={() => handleSelectCatalogMode('category-2')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 snap-start"
                  style={{
                    backgroundColor: catalogMode === 'category-2' ? accentHex : 'transparent',
                    color: catalogMode === 'category-2' ? accentTextHex : 'var(--ink)',
                  }}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.modeCategoryTwoBtn}</span>
                </button>

                <span aria-hidden="true" className="h-4 w-px bg-[var(--border)] shrink-0 mx-0.5" />

                {ART_ERAS.map((era) => {
                  const selected = catalogMode === era.id;
                  return (
                    <button
                      key={era.id}
                      type="button"
                      role="tab"
                      data-testid={`tab-era-${era.id}`}
                      aria-selected={selected}
                      onClick={() => handleSelectCatalogMode(era.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 snap-start"
                      style={{
                        backgroundColor: selected ? accentHex : 'transparent',
                        color: selected ? accentTextHex : 'var(--ink)',
                      }}
                    >
                      <span>{getEraBtnLabel(era.id)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* COMPACT ABOVE-THE-FOLD HERO + FIRST FULL ROW OF MACRO SOAP CARDS */}
          <section
            id="hero"
            aria-labelledby="hero-heading"
            className="relative border-b border-[var(--border)] bg-transparent overflow-hidden"
          >
            <div className="atelier-container py-2 sm:py-2.5 lg:py-3">
              <div className="hero-landscape-grid grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 items-start">
                {/* Compact Translucent Warm-Cream Editorial Strip (Reserved min-height -> zero CLS) */}
                <div className="hero-landscape-col-copy md:col-span-12">
                  <motion.div
                    key={catalogMode}
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="hero-landscape-card luxury-3d-card min-h-[104px] sm:min-h-[96px] lg:min-h-[88px] px-3.5 py-2.5 sm:px-5 sm:py-3 bg-[var(--surface-card)]/93 backdrop-blur-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-4"
                  >
                    <div className="space-y-0.5 sm:space-y-1 max-w-2xl min-w-0">
                      <p
                        className="text-[10px] font-semibold tracking-[0.14em] uppercase truncate"
                        style={{ color: accentHex }}
                      >
                        {activeEraMeta
                          ? lang === 'th'
                            ? activeEraMeta.periodTagTh.split('·')[0].trim()
                            : activeEraMeta.periodTagEn.split('·')[0].trim()
                          : catalogMode === 'fruit-duos'
                            ? t.fruitDuosEyebrow
                            : catalogMode === 'category-2'
                              ? t.categoryTwoEyebrow
                              : lang === 'th'
                                ? 'เมซงความหอมละมุน · กรุงเทพฯ'
                                : t.heroAtelierLabel}
                      </p>

                      <h1
                        id="hero-heading"
                        className="marshmallow-text font-serif text-xl sm:text-2xl lg:text-[1.65rem] xl:text-[1.85rem] leading-[1.14] tracking-tight text-[var(--ink)]"
                      >
                        <span>
                          {activeEraMeta
                            ? lang === 'th'
                              ? activeEraMeta.heroLine1Th
                              : activeEraMeta.heroLine1En
                            : catalogMode === 'bath-bombs'
                              ? t.bathHeroLine1
                              : catalogMode === 'fruit-duos'
                                ? t.fruitDuosHeading
                                : catalogMode === 'category-2'
                                  ? t.categoryTwoHeading
                                  : t.heroLine1}
                        </span>{' '}
                        <span className="rainbow-sparkle-text">
                          {activeEraMeta
                            ? lang === 'th'
                              ? activeEraMeta.heroLine2Th
                              : activeEraMeta.heroLine2En
                            : catalogMode === 'bath-bombs'
                              ? t.bathHeroLine2
                              : catalogMode === 'fruit-duos'
                                ? lang === 'th'
                                  ? 'มะม่วง · สตรอว์เบอร์รี · เดดซี'
                                  : 'Mango · Strawberry · Sea Mineral'
                                : catalogMode === 'category-2'
                                  ? lang === 'th'
                                    ? 'สบู่ก้อน & บาธบอมบ์ครบชุด'
                                    : 'Complete Soaps & Bath Bombs'
                                  : t.heroLine2}
                        </span>
                      </h1>

                      <p className="hidden sm:block text-xs sm:text-[13px] text-[var(--muted)] line-clamp-1">
                        {activeEraMeta
                          ? lang === 'th'
                            ? activeEraMeta.heroSummaryTh
                            : activeEraMeta.heroSummaryEn
                          : catalogMode === 'bath-bombs'
                            ? t.bathHeroSummary
                            : catalogMode === 'fruit-duos'
                              ? t.fruitDuosSub
                              : catalogMode === 'category-2'
                                ? t.categoryTwoSub
                                : t.heroSummary}
                      </p>
                    </div>

                    {/* Focused Editorial CTAs */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                      <a
                        href={activeEraMeta ? '#secret-vault' : '#collection'}
                        onClick={() =>
                          triggerRevealSection(activeEraMeta ? '#secret-vault' : '#collection')
                        }
                        className="luxury-3d-pill inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                        style={{ backgroundColor: accentHex, color: accentTextHex }}
                      >
                        <span>
                          {activeEraMeta
                            ? t.vaultExploreEraBtn
                            : catalogMode === 'bath-bombs'
                              ? t.bathExploreBtn
                              : catalogMode === 'fruit-duos'
                                ? t.modeFruitDuosBtn
                                : catalogMode === 'category-2'
                                  ? t.modeCategoryTwoBtn
                                  : t.explore30}
                        </span>
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      </a>

                      <a
                        href="#marble-builder"
                        className="luxury-3d-pill inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-[var(--border)] bg-[var(--surface-card)] hover:bg-[var(--surface)] text-[var(--ink)] text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Gift className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                        <span>{lang === 'th' ? 'จัดเซตหีบ 4 ชิ้น (-15%)' : 'Build 4-Pc Chest (-15%)'}</span>
                      </a>

                      <button
                        type="button"
                        data-testid="open-mobile-kits-btn"
                        onClick={() => setIsMobileKitsOpen(true)}
                        className="luxury-3d-pill sm:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Sparkles className="w-3 h-3 shrink-0" style={{ color: accentHex }} />
                        <span>{t.mobileKitsOpenBtn}</span>
                      </button>
                    </div>
                  </motion.div>
                </div>

                {/* Full-Width 3-Card Macro Soap Row — Fits 100% Above the Fold */}
                <div className="hero-landscape-col-carousel md:col-span-12">
                  <HeroTopSellerCarousel
                    mode={catalogMode}
                    primarySpotlightId={heroSpotlightSoap.id}
                    accentHex={accentHex}
                    accentTextHex={accentTextHex}
                    wishlistIds={wishlistIds}
                    itemSoldDeltas={itemSoldDeltas}
                    totalSold={totalSoldCount}
                    mobilePriceMode={mobilePriceMode}
                    onChangeMobilePriceMode={setMobilePriceMode}
                    onToggleWishlist={handleToggleWishlist}
                    onOpenPodium={handleOpenPodium}
                    onOpenBombNutrition={handleOpenBombNutrition}
                    onZoomImage={setZoomTarget}
                    onInspectVaultPair={(pair) => {
                      setHeroInspectedVaultPair(pair);
                      triggerRevealSection('#secret-vault');
                    }}
                    onAddSoapToBag={handleAddSoapToBag}
                    onAddBombToBag={handleAddBombToBag}
                    onAddVaultToBag={handleAddVaultToBag}
                    deliveryPreference={deliveryPreference}
                    onChangeDeliveryPreference={handleSelectDeliveryPreference}
                    giftNote={giftNote}
                    onChangeGiftNote={handleChangeGiftNote}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ANIMATED LIVE SEARCH BAR WITH SMART DROP-UP / DROP-DOWN SUGGESTIONS */}
          <div id="formula-finder">
            <CatalogDiscoveryBar
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              onInspectSoap={handleOpenPodium}
              onInspectBomb={handleOpenBombNutrition}
              onAddSoapToBag={(soap) => handleAddSoapToBag(soap, 1, 'full')}
              onAddBombToBag={(bomb) => handleAddBombToBag(bomb, 1, 'single')}
            />
          </div>

          {/* TV DISPLAY SHOWROOM BANNER */}
          {isTvMode && (
            <section className="relative z-10 border-b border-[var(--border)] bg-[var(--surface-card)]/90 backdrop-blur-md">
              <div className="atelier-container py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Monitor className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--ink)] truncate">
                      {t.tvModeBannerTitle}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] truncate">
                      {t.tvModeBannerSubtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleTvMode}
                  className="px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--ink)]/35 cursor-pointer shrink-0"
                >
                  {t.tvModeToggleLabel}
                </button>
              </div>
            </section>
          )}

          {/* SECTION 2: TV Panoramic Showroom OR 6-Set Featured Category / Fruit Duos / Category 2 / Art Era */}
          {isTvMode ? (
            <div className="space-y-0">
              <Suspense fallback={null}>
                <TopTenDuosSection
                  isTvMode
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                  wishlistIds={wishlistIds}
                  itemSoldDeltas={itemSoldDeltas}
                  activeLineFilter={activeLineFilter}
                  onChangeLineFilter={setActiveLineFilter}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenPodium={handleOpenPodium}
                  onOpenBombNutrition={handleOpenBombNutrition}
                  onZoomImage={setZoomTarget}
                  onAddToBag={handleAddSoapToBag}
                  onAddMarbleSuiteToBag={handleAddGiftSetToBag}
                />
              </Suspense>
              <Suspense fallback={null}>
                <GiftSetsSection
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                  onOpenPodium={handleOpenPodium}
                  onZoomImage={setZoomTarget}
                  onAddGiftSetToBag={handleAddGiftSetToBag}
                />
              </Suspense>
              <Suspense fallback={null}>
                <LuxuryFruitDuosSection
                  isTvMode
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                  wishlistIds={wishlistIds}
                  itemSoldDeltas={itemSoldDeltas}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenPodium={handleOpenPodium}
                  onZoomImage={setZoomTarget}
                  onOpenBombNutrition={handleOpenBombNutrition}
                  onAddToBag={handleAddSoapToBag}
                  onAddMarbleSuiteToBag={handleAddGiftSetToBag}
                />
              </Suspense>
              <Suspense fallback={null}>
                <BathBombsSection
                  isTvMode
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                  wishlistIds={wishlistIds}
                  itemSoldDeltas={itemSoldDeltas}
                  activeLineFilter={activeLineFilter}
                  onChangeLineFilter={setActiveLineFilter}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenNutritionModal={handleOpenBombNutrition}
                  onZoomImage={setZoomTarget}
                  onAddBombToBag={handleAddBombToBag}
                  onAddBombMarbleSuiteToBag={handleAddBathBombCaseToBag}
                />
              </Suspense>
              <Suspense fallback={null}>
                <BathBombMarbleCasesSection
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                  onOpenNutritionModal={handleOpenBombNutrition}
                  onZoomImage={setZoomTarget}
                  onAddBombCaseToBag={handleAddBathBombCaseToBag}
                />
              </Suspense>
              <Suspense fallback={null}>
                <CategoryTwoArchiveSection
                  isTvMode
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                  wishlistIds={wishlistIds}
                  itemSoldDeltas={itemSoldDeltas}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenPodium={handleOpenPodium}
                  onOpenBombNutrition={handleOpenBombNutrition}
                  onZoomImage={setZoomTarget}
                  onAddSoapToBag={handleAddSoapToBag}
                  onAddBombToBag={handleAddBombToBag}
                  onAddMarbleSuiteToBag={handleAddGiftSetToBag}
                />
              </Suspense>
              <Suspense fallback={null}>
                <SecretVaultSection
                  isTvMode
                  activeEra={isEraMode ? catalogMode : 'medieval'}
                  user={user}
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                  wishlistIds={wishlistIds}
                  itemSoldDeltas={itemSoldDeltas}
                  externalInspectedPair={heroInspectedVaultPair}
                  onClearExternalInspectedPair={() => setHeroInspectedVaultPair(null)}
                  onSelectEra={(era) => handleSelectCatalogMode(era)}
                  onSignIn={handleSignIn}
                  onToggleWishlist={handleToggleWishlist}
                  onZoomImage={setZoomTarget}
                  onAddVaultToBag={handleAddVaultToBag}
                  onAddVaultMarbleBoxToBag={handleAddVaultMarbleBoxToBag}
                />
              </Suspense>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {catalogMode === 'soaps' ? (
                <motion.div
                  key="mode-soaps"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div id="collection">
                    <TopTenDuosSection
                      isTvMode={false}
                      accentHex={accentHex}
                      accentTextHex={accentTextHex}
                      wishlistIds={wishlistIds}
                      itemSoldDeltas={itemSoldDeltas}
                      activeLineFilter={activeLineFilter}
                      onChangeLineFilter={setActiveLineFilter}
                      onOpenCategoryTwo={() => {
                        handleSelectCatalogMode('category-2');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onToggleWishlist={handleToggleWishlist}
                      onOpenPodium={handleOpenPodium}
                      onOpenBombNutrition={handleOpenBombNutrition}
                      onZoomImage={setZoomTarget}
                      onAddToBag={handleAddSoapToBag}
                    />
                  </div>

                  <LazyGallerySection id="gifting" minHeightClass="min-h-[540px]" rootMargin="420px 0px">
                    <GiftSetsSection
                      accentHex={accentHex}
                      accentTextHex={accentTextHex}
                      onOpenPodium={handleOpenPodium}
                      onZoomImage={setZoomTarget}
                      onAddGiftSetToBag={handleAddGiftSetToBag}
                    />
                  </LazyGallerySection>
                </motion.div>
              ) : catalogMode === 'bath-bombs' ? (
                <motion.div
                  key="mode-bath-bombs"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div id="collection">
                    <BathBombsSection
                      isTvMode={false}
                      accentHex={accentHex}
                      accentTextHex={accentTextHex}
                      wishlistIds={wishlistIds}
                      itemSoldDeltas={itemSoldDeltas}
                      activeLineFilter={activeLineFilter}
                      onChangeLineFilter={setActiveLineFilter}
                      onOpenCategoryTwo={() => {
                        handleSelectCatalogMode('category-2');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onToggleWishlist={handleToggleWishlist}
                      onOpenNutritionModal={handleOpenBombNutrition}
                      onZoomImage={setZoomTarget}
                      onAddBombToBag={handleAddBombToBag}
                    />
                  </div>

                  <LazyGallerySection id="gifting" minHeightClass="min-h-[540px]" rootMargin="420px 0px">
                    <BathBombMarbleCasesSection
                      accentHex={accentHex}
                      accentTextHex={accentTextHex}
                      onOpenNutritionModal={handleOpenBombNutrition}
                      onZoomImage={setZoomTarget}
                      onAddBombCaseToBag={handleAddBathBombCaseToBag}
                    />
                  </LazyGallerySection>
                </motion.div>
              ) : catalogMode === 'fruit-duos' ? (
                <motion.div
                  key="mode-fruit-duos"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div id="collection">
                    <Suspense fallback={null}>
                      <LuxuryFruitDuosSection
                        isTvMode={false}
                        accentHex={accentHex}
                        accentTextHex={accentTextHex}
                        wishlistIds={wishlistIds}
                        itemSoldDeltas={itemSoldDeltas}
                        onToggleWishlist={handleToggleWishlist}
                        onOpenPodium={handleOpenPodium}
                        onZoomImage={setZoomTarget}
                        onOpenBombNutrition={handleOpenBombNutrition}
                        onAddToBag={handleAddSoapToBag}
                        onAddMarbleSuiteToBag={handleAddGiftSetToBag}
                      />
                    </Suspense>
                  </div>

                  <LazyGallerySection id="gifting" minHeightClass="min-h-[540px]" rootMargin="420px 0px">
                    <GiftSetsSection
                      accentHex={accentHex}
                      accentTextHex={accentTextHex}
                      onOpenPodium={handleOpenPodium}
                      onZoomImage={setZoomTarget}
                      onAddGiftSetToBag={handleAddGiftSetToBag}
                    />
                  </LazyGallerySection>
                </motion.div>
              ) : catalogMode === 'category-2' ? (
                <motion.div
                  key="mode-category-2"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div id="collection">
                    <Suspense fallback={null}>
                      <CategoryTwoArchiveSection
                        isTvMode={false}
                        accentHex={accentHex}
                        accentTextHex={accentTextHex}
                        wishlistIds={wishlistIds}
                        itemSoldDeltas={itemSoldDeltas}
                        onToggleWishlist={handleToggleWishlist}
                        onOpenPodium={handleOpenPodium}
                        onOpenBombNutrition={handleOpenBombNutrition}
                        onZoomImage={setZoomTarget}
                        onAddSoapToBag={handleAddSoapToBag}
                        onAddBombToBag={handleAddBombToBag}
                        onAddMarbleSuiteToBag={handleAddGiftSetToBag}
                      />
                    </Suspense>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`mode-era-${catalogMode}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div id="collection">
                    <Suspense fallback={null}>
                      <SecretVaultSection
                        isTvMode={false}
                        activeEra={catalogMode}
                        user={user}
                        accentHex={accentHex}
                        accentTextHex={accentTextHex}
                        wishlistIds={wishlistIds}
                        itemSoldDeltas={itemSoldDeltas}
                        externalInspectedPair={heroInspectedVaultPair}
                        onClearExternalInspectedPair={() => setHeroInspectedVaultPair(null)}
                        onSelectEra={(era) => handleSelectCatalogMode(era)}
                        onSignIn={handleSignIn}
                        onToggleWishlist={handleToggleWishlist}
                        onZoomImage={setZoomTarget}
                        onAddVaultToBag={handleAddVaultToBag}
                        onAddVaultMarbleBoxToBag={handleAddVaultMarbleBoxToBag}
                      />
                    </Suspense>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* INTERACTIVE 4-PIECE MARBLE CHEST BUNDLE BUILDER WITH LIVE 15% SAVINGS (Deferred) */}
          <LazyGallerySection id="marble-builder" minHeightClass="min-h-[620px]" rootMargin="420px 0px">
            <MarbleChestBuilderSection
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              onAddCustomBundleToBag={handleAddCustomBundleToBag}
              onOpenBagDrawer={handleOpenBagDrawer}
            />
          </LazyGallerySection>

          {/* SECTION 3: Instagram Tagged Social Proof Mentions */}
          <LazyGallerySection id="social-proof" minHeightClass="min-h-[340px]" rootMargin="440px 0px">
            <SocialProofSection accentHex={accentHex} accentTextHex={accentTextHex} />
          </LazyGallerySection>

          {/* SECTION 4: Maison Heritage, Founder Story & Custom Stamp */}
          <LazyGallerySection id="atelier" minHeightClass="min-h-[420px]" rootMargin="440px 0px">
            <VisionStorySection accentHex={accentHex} isTwilight={isTwilight} />
          </LazyGallerySection>

          {/* SECTION 5: Collector Voices */}
          <LazyGallerySection id="reviews" minHeightClass="min-h-[300px]" rootMargin="440px 0px">
            <ReviewsSection accentHex={accentHex} />
          </LazyGallerySection>

          {/* SECTION 6: AI Ritual Summary, Botanical Guide & Mailing List */}
          <LazyGallerySection id="botanical-guide" minHeightClass="min-h-[300px]" rootMargin="440px 0px">
            <SeoAtelierSection
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              activeMode={catalogMode}
              onSelectMode={handleSelectCatalogMode}
            />
          </LazyGallerySection>
          {/* SECTION 7: Visitor Guestbook & Community Wall */}
          <LazyGallerySection id="guestbook" minHeightClass="min-h-[340px]" rootMargin="440px 0px">
            <VisitorGuestbookSection accentHex={accentHex} accentTextHex={accentTextHex} />
          </LazyGallerySection>

          <LazyGallerySection id="mailing-list" minHeightClass="min-h-[220px]" rootMargin="420px 0px">
            <MailingListBanner
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              userEmail={user?.email}
              userUid={user?.uid}
              adCookiesAccepted={cookiePrefs.adCookies}
            />
          </LazyGallerySection>

          {/* Clean Maison Footer & Single Non-Duplicated Archival Correspondence Banner */}
          <footer className="relative z-10 border-t border-[var(--border)] bg-transparent pt-8 pb-16 sm:pt-10 sm:pb-16">
            <div className="atelier-container space-y-5">
              {/* Boxed Frosted Quick-Jump Footer Strip */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/94 backdrop-blur-md px-5 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs font-medium text-[var(--muted)]">{t.originLocation}</span>

                <nav
                  aria-label={lang === 'th' ? 'ลิงก์ท้ายหน้า' : 'Footer navigation'}
                  className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--muted)]"
                >
                  <a
                    href="#collection"
                    onClick={() => triggerRevealSection('collection')}
                    className="hover:text-[var(--ink)] transition-colors"
                  >
                    {lang === 'th' ? 'คอลเลกชัน' : 'Collections'}
                  </a>
                  <a
                    href="#gifting"
                    onClick={() => triggerRevealSection('gifting')}
                    className="hover:text-[var(--ink)] transition-colors"
                  >
                    {t.navCases}
                  </a>
                  <a
                    href="#social-proof"
                    onClick={() => triggerRevealSection('social-proof')}
                    className="hover:text-[var(--ink)] transition-colors"
                  >
                    {t.scrollerTypeSocial}
                  </a>
                  <a
                    href="#atelier"
                    onClick={() => triggerRevealSection('atelier')}
                    className="hover:text-[var(--ink)] transition-colors"
                  >
                    {t.navStory}
                  </a>
                  <a
                    href="#reviews"
                    onClick={() => triggerRevealSection('reviews')}
                    className="hover:text-[var(--ink)] transition-colors"
                  >
                    {t.navReviews}
                  </a>
                  <a
                    href="#guestbook"
                    onClick={() => triggerRevealSection('guestbook')}
                    className="hover:text-[var(--ink)] transition-colors"
                  >
                    {lang === 'th' ? 'สมุดเยี่ยมชม' : 'Guestbook'}
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsAccountModalOpen(true)}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    {user || activeLocalAccount ? t.historyBtn : lang === 'th' ? 'เข้าสู่ระบบ / สมัครสมาชิก' : 'Log In / Sign Up'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCookieModalOpen(true)}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    {t.cookieManageFooter}
                  </button>
                </nav>
              </div>

              {/* Clear 2-Column Archival Correspondence Banner (Blush Cameo & Victorian Filigree Adaptation) */}
              <div className="luxury-3d-card relative overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
                {/* Left Column: Blush Cameo Medallion + Lace Monogram 'A' Seal over Archival Parchment */}
                <div className="md:col-span-5 relative aspect-[16/10] md:aspect-auto md:min-h-[235px] overflow-hidden bg-[#F7ECE5] flex items-center justify-center p-5">
                  <ResilientImage
                    src={ATELIER_MEDIA.featherLetterBorderUrl}
                    alt="Official archival parchment stationery border with white ostrich feather quill and GentleBubble by AR seal"
                    fallbackTitle="GentleBubble by AR Correspondence"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-[#FBF4EE]/75 via-[#F1DCD7]/55 to-[#E4C2B9]/65"
                  />

                  {/* Corner Rose-Gold Filigree Flourishes (adapted botanical filigree framing) */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    className="pointer-events-none absolute top-2.5 left-2.5 w-11 h-11 text-[#B9896B]/65"
                    fill="none"
                  >
                    <path
                      d="M6 76 C6 34, 34 6, 76 6 M14 54 C16 26, 26 16, 54 14 M22 28 C30 22, 38 24, 42 30 C35 34, 28 32, 22 28 Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <circle cx="14" cy="14" r="2.2" fill="#FFFDF9" stroke="currentColor" strokeWidth="1" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    className="pointer-events-none absolute bottom-2.5 right-2.5 w-11 h-11 text-[#B9896B]/65 rotate-180"
                    fill="none"
                  >
                    <path
                      d="M6 76 C6 34, 34 6, 76 6 M14 54 C16 26, 26 16, 54 14 M22 28 C30 22, 38 24, 42 30 C35 34, 28 32, 22 28 Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <circle cx="14" cy="14" r="2.2" fill="#FFFDF9" stroke="currentColor" strokeWidth="1" />
                  </svg>

                  {/* Beaded Oval Cameo Frame housing the Victorian Lace 'A' Crest for Archawee (AR) */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="relative w-36 h-44 sm:w-40 sm:h-48 rounded-full p-2.5 bg-gradient-to-b from-[#FAF3EB] via-[#F2D9D4] to-[#E6C3BC] shadow-[0_14px_30px_-10px_rgba(116,74,64,0.34),inset_0_2px_4px_rgba(255,255,255,0.9)] border-2 border-[#D4AD7D]">
                      {/* Subtle Dotted Bead Ring */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[3px] rounded-full border-[2.5px] border-dotted border-[#FFFDF8]/95"
                      />
                      <div className="relative w-full h-full rounded-full overflow-hidden bg-gradient-to-b from-[#FDF9F5] to-[#F6E6E2] border border-[#C99B72]/55 flex items-center justify-center p-3">
                        <img
                          src="/assets/aistudio/Victorian_Lace_Alphabet_Clipart_Printable__1__16758b81.jpg"
                          alt="Victorian lace and rose-gold filigree A monogram crest adapted for GentleBubble by AR"
                          width={160}
                          height={192}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain mix-blend-multiply scale-105"
                        />
                      </div>
                    </div>

                    {/* Blush Satin Cameo Bow Crest Label (Adapted for Maison AR) */}
                    <div className="-mt-3 relative z-20 inline-flex items-center px-4 py-1 rounded-full bg-gradient-to-r from-[#E9C1B8] via-[#F5DDD8] to-[#E9C1B8] border border-[#C99B72] shadow-sm text-[10.5px] font-serif italic font-semibold tracking-wider text-[#4C322B]">
                      <span>Maison A · R</span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Archival Correspondence Dispatch framed with Ribbon & Rose Watermark */}
                <div className="md:col-span-7 relative p-5 sm:p-7 bg-[var(--surface-card)] flex flex-col justify-between gap-4 border-t md:border-t-0 md:border-l border-[var(--border)] overflow-hidden">
                  <img
                    src="/assets/aistudio/802485227409076504_6ba34077.jpg"
                    alt=""
                    aria-hidden="true"
                    width={176}
                    height={176}
                    loading="lazy"
                    decoding="async"
                    className="pointer-events-none select-none absolute -right-4 -bottom-4 w-44 h-44 object-contain opacity-[0.12] mix-blend-multiply dark:mix-blend-soft-light"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 80 80"
                    className="pointer-events-none absolute top-3 right-3 w-8 h-8 text-[#C59876]/45"
                    fill="none"
                  >
                    <path
                      d="M72 48 C72 22, 58 8, 32 8 M62 34 C60 18, 52 14, 42 12"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <circle cx="64" cy="16" r="1.8" fill="currentColor" />
                  </svg>

                  <div className="space-y-2 pr-6">
                    <p
                      className="text-[11px] font-semibold tracking-[0.14em] uppercase"
                      style={{ color: accentHex }}
                    >
                      {t.footerDispatchTag}
                    </p>
                    <h3 className="font-serif text-xl sm:text-2xl font-medium text-[var(--ink)] leading-snug balance-text">
                      {t.footerBannerTitle}
                    </h3>
                    <p className="text-sm text-[var(--muted)] leading-relaxed max-w-2xl">
                      {t.footerBannerDesc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                      <Feather className="w-3.5 h-3.5" style={{ color: accentHex }} />
                      <BrandWordmark className="text-sm font-medium text-[var(--ink)]" accentHex={accentHex} />
                    </span>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface)]/80"
                        aria-label="Savonnerie Artisanale Signature"
                      >
                        <span
                          aria-hidden="true"
                          className="inline-flex h-3 w-4 rounded-[2px] overflow-hidden border border-[var(--border)] shrink-0"
                        >
                          <span className="w-1/3 h-full bg-[#F5EBE0]" />
                          <span className="w-1/3 h-full bg-[#DFB4AC]" />
                          <span className="w-1/3 h-full bg-[#92735F]" />
                        </span>
                        <span className="font-serif italic text-[11.5px] text-[var(--ink)]">
                          {t.frenchMotto}
                        </span>
                      </span>
                      <span className="font-serif italic text-xs tracking-wide" style={{ color: accentHex }}>
                        {t.frenchTag}
                      </span>
                    </div>

                    <span className="font-cursive text-lg text-[var(--ink)]">
                      {t.cursiveTagline}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </main>

        {/* Quiet Slide-Over Concierge Bag Drawer (Code-split until opened) */}
        {bagMounted && (
          <Suspense fallback={null}>
            <MobileBagDrawer
              isOpen={isBagDrawerOpen}
              onClose={handleCloseBagDrawer}
              items={bagItems}
              wishlistIds={wishlistIds}
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              recentAddedKey={recentAddedKey}
              activeAccountEmail={user?.email || activeLocalAccount?.email || undefined}
              activeAccountName={user?.displayName || activeLocalAccount?.displayName || undefined}
              activeAccountAddress={activeLocalAccount?.defaultAddress}
              onUpdateQuantity={handleUpdateBagQuantity}
              onRemoveItem={handleRemoveBagItem}
              onClearBag={handleClearBag}
              onToggleWishlist={handleToggleWishlist}
              onOpenPodium={(id) => {
                setIsBagDrawerOpen(false);
                handleOpenPodium(id);
              }}
              onOpenBombNutrition={(id) => {
                setIsBagDrawerOpen(false);
                handleOpenBombNutrition(id);
              }}
              onAddSoapToBag={handleAddSoapToBag}
              onAddBombToBag={handleAddBombToBag}
              onOrderCompleted={handleOrderCompleted}
              deliveryPreference={deliveryPreference}
              onChangeDeliveryPreference={handleSelectDeliveryPreference}
              giftNote={giftNote}
              onChangeGiftNote={handleChangeGiftNote}
            />
          </Suspense>
        )}

        {/* Sensory Inspection Dialog (Bar Soaps) */}
        {podiumSoapId && (
          <Suspense fallback={null}>
            <SoapPodiumModal
              soapId={podiumSoapId}
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              wishlistIds={wishlistIds}
              onClose={handleClosePodium}
              onSelectSoapId={handleOpenPodium}
              onToggleWishlist={handleToggleWishlist}
              onZoomImage={setZoomTarget}
              onAddToBag={handleAddSoapToBag}
            />
          </Suspense>
        )}

        {/* Multi-Vitamin & Mineral Nutrition Facts Dialog (Bath Bombs) */}
        {activeBombNutritionId && (
          <Suspense fallback={null}>
            <BathBombNutritionModal
              bombId={activeBombNutritionId}
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              wishlistIds={wishlistIds}
              onClose={handleCloseBombModal}
              onToggleWishlist={handleToggleWishlist}
              onZoomImage={setZoomTarget}
              onAddBombToBag={handleAddBombToBag}
            />
          </Suspense>
        )}

        {/* Interactive Craft Detail Zoom Lightbox (Code-split until opened) */}
        {zoomTarget && (
          <Suspense fallback={null}>
            <ImageZoomModal
              target={zoomTarget}
              accentHex={accentHex}
              onClose={() => setZoomTarget(null)}
            />
          </Suspense>
        )}

        {/* Member Account Login, Sign Up, Profile, Avatars, DOB, Saved History & GDPR Privacy Controls */}
        {isAccountModalOpen && (
          <Suspense fallback={null}>
            <AccountHistoryModal
              isOpen={isAccountModalOpen}
              user={user}
              activeLocalAccount={activeLocalAccount}
              localAccounts={localAccounts}
              historyItems={mergedHistory}
              orderItems={mergedOrderItems}
              wishlistIds={wishlistIds}
              cookiePrefs={cookiePrefs}
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              onClose={() => setIsAccountModalOpen(false)}
              onSignIn={handleSignIn}
              onEmailSignIn={handleEmailSignIn}
              onEmailSignUp={handleEmailSignUp}
              onPasswordReset={handlePasswordReset}
              onSignOut={handleSignOut}
              onClearHistory={handleClearHistory}
              onSelectHistoryItem={handleSelectHistoryItem}
              onConnectLocalAccount={handleConnectLocalAccount}
              onSwitchLocalAccount={handleSwitchLocalAccount}
              onDisconnectLocalAccount={handleDisconnectLocalAccount}
              onDeleteAccount={handleDeleteAccount}
              onRefreshTracking={handleRefreshOrderTracking}
              isSigningIn={isSigningIn}
              authError={authError}
            />
          </Suspense>
        )}

        {/* Cookie Consent & Personalized Ad Preferences */}
        <CookieAdBanner
          preferences={cookiePrefs}
          isModalOpen={isCookieModalOpen}
          accentHex={accentHex}
          accentTextHex={accentTextHex}
          onSavePreferences={handleSaveCookiePrefs}
          onCloseModal={() => setIsCookieModalOpen(false)}
          onOpenModal={() => setIsCookieModalOpen(true)}
        />

        {/* PIN-Protected Atelier Admin Maker & Production Workbench */}
        {isAdminOpen && (
          <Suspense fallback={null}>
            <AtelierAdminDashboard
              isOpen={isAdminOpen}
              user={user}
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              onClose={() => setIsAdminOpen(false)}
              onSignInAdminGoogle={handleSignIn}
            />
          </Suspense>
        )}

        {/* Ready-Made Mobile Finger-Swipe 6-Set Trio Ritual Deck (Code-split until opened) */}
        {isMobileKitsOpen && (
          <Suspense fallback={null}>
            <MobileKitSwipeOverlay
              isOpen={isMobileKitsOpen}
              accentHex={accentHex}
              accentTextHex={accentTextHex}
              totalBagCount={totalBagCount}
              priceMode={mobilePriceMode}
              onChangePriceMode={setMobilePriceMode}
              onCloseEnterFullSite={handleCloseMobileKits}
              onOrderKit={handleOrderMobileKit}
              onOpenBagDrawer={() => {
                handleCloseMobileKits();
                handleOpenBagDrawer();
              }}
              onZoomImage={setZoomTarget}
            />
          </Suspense>
        )}

        {/* French Tricolor Bell-Pinch Smart Scroller (Code-split & desktop xl-only) */}
        <Suspense fallback={null}>
          <SmartFrenchScroller
            catalogMode={catalogMode}
            activeLineFilter={activeLineFilter}
            accentHex={accentHex}
            accentTextHex={accentTextHex}
            onSelectCatalogMode={handleSelectCatalogMode}
            onSelectLineFilter={setActiveLineFilter}
          />
        </Suspense>
      </div>
    </MotionConfig>
  );
}
