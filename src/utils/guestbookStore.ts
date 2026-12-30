import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  CURATED_GUESTBOOK_ENTRIES,
  GuestbookDraftInput,
  GuestbookEntry,
  GuestbookMoodId,
  validateGuestbookDraft,
} from './guestbookLogic';

const LOCAL_GUESTBOOK_KEY = 'gentlebubble_guestbook_entries_v1';
const COLLECTION_NAME = 'guestbook_entries';

function loadLocalEntries(): GuestbookEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_GUESTBOOK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestbookEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.note === 'string' &&
        typeof item.visitorName === 'string',
    );
  } catch {
    return [];
  }
}

function saveLocalEntry(entry: GuestbookEntry): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadLocalEntries().filter((item) => item.id !== entry.id);
    window.localStorage.setItem(LOCAL_GUESTBOOK_KEY, JSON.stringify([entry, ...existing].slice(0, 40)));
  } catch {
    // Ignore storage quota restrictions
  }
}

function mergeGuestbookLists(
  remote: GuestbookEntry[],
  local: GuestbookEntry[],
): GuestbookEntry[] {
  const map = new Map<string, GuestbookEntry>();
  for (const item of [...local, ...remote, ...CURATED_GUESTBOOK_ENTRIES]) {
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => Date.parse(b.createdAtIso) - Date.parse(a.createdAtIso))
    .slice(0, 36);
}

export function getInitialGuestbookEntries(): GuestbookEntry[] {
  return mergeGuestbookLists([], loadLocalEntries());
}

export async function fetchGuestbookEntries(): Promise<GuestbookEntry[]> {
  const local = loadLocalEntries();
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(24),
    );
    const snap = await getDocs(q);
    const remote: GuestbookEntry[] = snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawTs = data.createdAt;
      let createdAtIso = new Date().toISOString();
      if (rawTs instanceof Timestamp) {
        createdAtIso = rawTs.toDate().toISOString();
      } else if (typeof rawTs === 'string') {
        createdAtIso = rawTs;
      }
      return {
        id: docSnap.id,
        visitorName: typeof data.visitorName === 'string' ? data.visitorName : 'Guest',
        note: typeof data.note === 'string' ? data.note : '',
        rating: typeof data.rating === 'number' ? data.rating : 5,
        mood: (typeof data.mood === 'string' ? data.mood : 'delighted') as GuestbookMoodId,
        favoriteScent:
          typeof data.favoriteScent === 'string'
            ? data.favoriteScent
            : 'Thai Coconut Milk & 24K Gold',
        createdAtIso,
        source: 'firestore',
      };
    });
    return mergeGuestbookLists(remote.filter((e) => e.note.length > 0), local);
  } catch {
    return mergeGuestbookLists([], local);
  }
}

export async function submitGuestbookEntry(
  draft: GuestbookDraftInput,
  lang: 'en' | 'th',
): Promise<{ ok: boolean; entry?: GuestbookEntry; errorCode?: string }> {
  const validation = validateGuestbookDraft(draft, lang);
  if (!validation.ok || !validation.sanitized) {
    return { ok: false, errorCode: validation.errorCode };
  }

  const entryId = `gb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const nowIso = new Date().toISOString();
  const optimisticEntry: GuestbookEntry = {
    id: entryId,
    visitorName: validation.sanitized.visitorName,
    note: validation.sanitized.note,
    rating: validation.sanitized.rating,
    mood: validation.sanitized.mood,
    favoriteScent: validation.sanitized.favoriteScent,
    createdAtIso: nowIso,
    source: 'local',
  };

  // Persist locally first so visitor sees their note immediately even offline
  saveLocalEntry(optimisticEntry);

  try {
    await setDoc(doc(db, COLLECTION_NAME, entryId), {
      visitorName: validation.sanitized.visitorName,
      note: validation.sanitized.note,
      rating: validation.sanitized.rating,
      mood: validation.sanitized.mood,
      favoriteScent: validation.sanitized.favoriteScent,
      createdAt: serverTimestamp(),
    });
    const syncedEntry: GuestbookEntry = { ...optimisticEntry, source: 'firestore' };
    saveLocalEntry(syncedEntry);
    return { ok: true, entry: syncedEntry };
  } catch {
    // Non-blocking: local guestbook entry is already saved and visible immediately
    return { ok: true, entry: optimisticEntry };
  }
}
