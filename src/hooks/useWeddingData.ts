import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { DEFAULT_CATEGORIES, categoryId } from '../services/weddingService';
import type { Guest, GuestCategory, GuestListLabel, WeddingSettings } from '../types';
interface WeddingData { guests: Guest[]; categories: GuestCategory[]; listLabels: GuestListLabel[]; title: string; loading: boolean; error: string | null; }
export function useWeddingData(code: string): WeddingData {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [categories, setCategories] = useState<GuestCategory[]>([]);
  const [listLabels, setListLabels] = useState<GuestListLabel[]>([]);
  const [title, setTitle] = useState('Merin & Gheevar');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!db || !code) { setLoading(false); setError('Firebase is not configured.'); return; }
    setLoading(true); setError(null);
    const firestore = db; const base = ['weddings', code] as const;
    const unsubGuests = onSnapshot(collection(firestore, ...base, 'guests'), (snapshot) => {
      const next = snapshot.docs.map((item) => {
        const data = item.data();
        // Older records may have confirmed/declined values. Both now map to the single Invited state.
        const status = data.status === 'not_invited' ? 'not_invited' : data.status === 'invited' || data.status === 'confirmed' || data.status === 'declined' ? 'invited' : 'not_invited';
        return { id: item.id, ...data, status } as Guest;
      });
      next.sort((a, b) => a.name.localeCompare(b.name)); setGuests(next); setLoading(false);
    }, (e) => { setError(e.message); setLoading(false); });
    const unsubCategories = onSnapshot(collection(firestore, ...base, 'categories'), (snapshot) => {
      if (snapshot.empty) {
        void Promise.all(DEFAULT_CATEGORIES.map((category) =>
          setDoc(doc(firestore, ...base, 'categories', categoryId(category.name)), category, { merge: true }),
        )).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Unable to add default categories.'));
        setCategories([]); return;
      }
      const next = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as GuestCategory);
      next.sort((a, b) => a.name.localeCompare(b.name)); setCategories(next);
    }, (e) => setError(e.message));
    const unsubLabels = onSnapshot(collection(firestore, ...base, 'listLabels'), (snapshot) => {
      const next = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as GuestListLabel);
      next.sort((a, b) => a.name.localeCompare(b.name)); setListLabels(next);
    }, (e) => setError(e.message));
    const unsubSettings = onSnapshot(doc(firestore, ...base, 'meta', 'settings'), (snapshot) => {
      const settings = snapshot.data() as WeddingSettings | undefined;
      if (settings?.title) setTitle(settings.title);
    }, (e) => setError(e.message));
    return () => { unsubGuests(); unsubCategories(); unsubLabels(); unsubSettings(); };
  }, [code]);
  return { guests, categories, listLabels, title, loading, error };
}