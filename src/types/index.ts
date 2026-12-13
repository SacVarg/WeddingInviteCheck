export type GuestStatus = 'not_invited' | 'invited' | 'confirmed' | 'declined';
export interface Guest {
  id: string; name: string; category: string; status: GuestStatus;
  expectedCount: number;
  /** Legacy fields retained for reading older Firestore records. */
  partySize?: number; invitedCount?: number;
  phone: string; notes: string; addedBy?: string; // Name of the family member who referred / invited this guest
  listLabel?: string; updatedBy?: string; createdAt?: unknown; updatedAt?: unknown;
}
export type GuestInput = Omit<Guest, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>;
export interface GuestCategory { id: string; name: string; color: string; }
export interface GuestListLabel { id: string; name: string; }
export interface WeddingSettings { title: string; createdAt?: unknown; }