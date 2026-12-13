import { addDoc, collection, deleteDoc, doc, getDoc, runTransaction, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { Guest, GuestInput, GuestCategory } from '../types';

const PIN_HASH_NAMESPACE = 'merin-gheevar-wedding-space-v1:';
export async function deriveWeddingId(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(PIN_HASH_NAMESPACE + pin);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
const SETUP_MARKER_PATH = ['meta', 'setup'] as const;
export const DEFAULT_CATEGORIES = [
  { name: "Bride's Friends", color: '#c77f83' },
  { name: "Sister's Friends", color: '#b98b70' },
  { name: 'Relatives', color: '#9d8eae' },
  { name: 'Family Friends', color: '#8e9f91' },
  { name: 'Neighbours', color: '#c1a15b' },
  { name: 'Colleagues', color: '#8a9daf' },
] as const;
function requireDb() {
  if (!db) throw new Error('Firebase is not configured yet. Add the six VITE_FIREBASE values to your environment.');
  return db;
}
export function categoryId(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
export async function familySpaceExists(): Promise<boolean> {
  const marker = await getDoc(doc(requireDb(), ...SETUP_MARKER_PATH));
  return marker.exists() && marker.data().created === true;
}
export async function createWedding(spaceId: string, title: string): Promise<void> {
  const firestore = requireDb();
  const markerRef = doc(firestore, ...SETUP_MARKER_PATH);
  const settingsRef = doc(firestore, 'weddings', spaceId, 'meta', 'settings');
  await runTransaction(firestore, async (transaction) => {
    const marker = await transaction.get(markerRef);
    if (marker.exists()) throw new Error('A family space already exists. Please enter the PIN you were given.');
    transaction.set(settingsRef, { title: title.trim() || 'Merin & Gheevar', createdAt: serverTimestamp() });
    transaction.set(markerRef, { created: true, createdAt: serverTimestamp() });
  });
  await Promise.all(DEFAULT_CATEGORIES.map((category) =>
    setDoc(doc(firestore, 'weddings', spaceId, 'categories', categoryId(category.name)), category),
  ));
}
export async function weddingExists(spaceId: string): Promise<boolean> {
  const settings = await getDoc(doc(requireDb(), 'weddings', spaceId, 'meta', 'settings'));
  return settings.exists();
}
export async function saveGuest(code: string, guest: GuestInput, existing?: Guest): Promise<void> {
  const firestore = requireDb();
  const guestsRef = collection(firestore, 'weddings', code, 'guests');
  const payload = {
    ...guest, name: guest.name.trim(), category: guest.category.trim(),
    phone: guest.phone.trim(), notes: guest.notes.trim(), listLabel: guest.listLabel?.trim() ?? '',
    updatedAt: serverTimestamp(),
  };
  if (existing) await updateDoc(doc(guestsRef, existing.id), payload);
  else await addDoc(guestsRef, { ...payload, createdAt: serverTimestamp() });
}
export async function deleteGuest(code: string, guestId: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'weddings', code, 'guests', guestId));
}
export async function saveCategory(code: string, name: string): Promise<void> {
  const cleanName = name.trim();
  if (!cleanName) return;
  const id = categoryId(cleanName);
  if (!id) throw new Error('Please enter a category name.');
  const palette = ['#c77f83', '#b98b70', '#9d8eae', '#8e9f91', '#c1a15b', '#8a9daf', '#b77e9e'];
  const category: Omit<GuestCategory, 'id'> = { name: cleanName, color: palette[id.length % palette.length] };
  await setDoc(doc(requireDb(), 'weddings', code, 'categories', id), category);
}
export async function saveListLabel(code: string, name: string): Promise<void> {
  const cleanName = name.trim();
  if (!cleanName) return;
  const id = categoryId(cleanName);
  if (!id) throw new Error('Please enter a valid label name.');
  await setDoc(doc(requireDb(), 'weddings', code, 'listLabels', id), { name: cleanName });
}