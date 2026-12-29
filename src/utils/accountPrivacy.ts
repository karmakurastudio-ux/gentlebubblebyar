export interface AccountExportProfileInput {
  displayName: string;
  email: string;
  avatarId?: string;
  dateOfBirth?: string;
  defaultAddress?: string;
  authProvider: 'google' | 'profile';
}

export interface AccountExportPayload {
  brand: 'GentleBubble by AR';
  exportedAtIso: string;
  profile: AccountExportProfileInput;
  preferences: {
    savedHistory: boolean;
    personalizedRecommendations: boolean;
  };
  wishlistIds: string[];
  viewedRitualsCount: number;
  viewedRituals: Array<{
    title: string;
    subtitle?: string;
    priceThb?: number;
    viewedAtIso: string;
  }>;
  ordersCount: number;
  orders: Array<{
    orderNumber: string;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    totalThb: number;
    shippingAddress: string;
    engravingNote?: string;
    createdAtIso: string;
    items: Array<{ name: string; quantity: number; priceThb: number }>;
  }>;
}

export interface DobValidationResult {
  valid: boolean;
  reason?: 'invalid-format' | 'future-date' | 'out-of-range';
}

/**
 * Validates an optional YYYY-MM-DD Date of Birth value cleanly without external libraries.
 */
export function validateDateOfBirth(
  rawDob: string,
  nowDate: Date = new Date(),
): DobValidationResult {
  const trimmed = rawDob.trim();
  if (!trimmed) {
    return { valid: true };
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return { valid: false, reason: 'invalid-format' };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return { valid: false, reason: 'invalid-format' };
  }

  const todayUtc = Date.UTC(
    nowDate.getUTCFullYear(),
    nowDate.getUTCMonth(),
    nowDate.getUTCDate(),
  );
  if (parsed.getTime() > todayUtc) {
    return { valid: false, reason: 'future-date' };
  }

  if (year < 1900) {
    return { valid: false, reason: 'out-of-range' };
  }

  return { valid: true };
}

export function buildAccountDataExportPayload(input: {
  profile: AccountExportProfileInput;
  savedHistory: boolean;
  personalizedRecommendations: boolean;
  wishlistIds: string[];
  viewedRituals: Array<{
    title: string;
    subtitle?: string;
    priceThb?: number;
    viewedAtMs: number;
  }>;
  orders: Array<{
    orderNumber: string;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    totalThb: number;
    shippingAddress: string;
    engravingNote?: string;
    createdAtMs: number;
    items: Array<{ name: string; quantity: number; priceUsd: number }>;
  }>;
  exportedAt?: Date;
}): AccountExportPayload {
  const exportedAtIso = (input.exportedAt ?? new Date()).toISOString();

  return {
    brand: 'GentleBubble by AR',
    exportedAtIso,
    profile: {
      displayName: input.profile.displayName,
      email: input.profile.email,
      ...(input.profile.avatarId ? { avatarId: input.profile.avatarId } : {}),
      ...(input.profile.dateOfBirth ? { dateOfBirth: input.profile.dateOfBirth } : {}),
      ...(input.profile.defaultAddress ? { defaultAddress: input.profile.defaultAddress } : {}),
      authProvider: input.profile.authProvider,
    },
    preferences: {
      savedHistory: input.savedHistory,
      personalizedRecommendations: input.personalizedRecommendations,
    },
    wishlistIds: [...input.wishlistIds],
    viewedRitualsCount: input.viewedRituals.length,
    viewedRituals: input.viewedRituals.map((entry) => ({
      title: entry.title,
      ...(entry.subtitle ? { subtitle: entry.subtitle } : {}),
      ...(typeof entry.priceThb === 'number' ? { priceThb: entry.priceThb } : {}),
      viewedAtIso: new Date(entry.viewedAtMs).toISOString(),
    })),
    ordersCount: input.orders.length,
    orders: input.orders.map((ord) => ({
      orderNumber: ord.orderNumber,
      status: ord.status,
      paymentMethod: ord.paymentMethod,
      paymentStatus: ord.paymentStatus,
      totalThb: ord.totalThb,
      shippingAddress: ord.shippingAddress,
      ...(ord.engravingNote ? { engravingNote: ord.engravingNote } : {}),
      createdAtIso: new Date(ord.createdAtMs).toISOString(),
      items: ord.items.map((it) => ({
        name: it.name,
        quantity: it.quantity,
        priceThb: it.priceUsd,
      })),
    })),
  };
}
