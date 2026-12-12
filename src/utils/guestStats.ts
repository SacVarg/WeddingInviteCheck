import type { Guest } from '../types';
export interface GuestStats { entries: number; partySize: number; invited: number; expected: number; pending: number; progress: number; }
export function calculateGuestStats(guests: Guest[]): GuestStats {
  const partySize = guests.reduce((total, guest) => total + (Number(guest.partySize) || 0), 0);
  const invited = guests.reduce((total, guest) => total + (Number(guest.invitedCount) || 0), 0);
  const expected = guests.reduce((total, guest) => total + (Number(guest.expectedCount) || 0), 0);
  const pending = guests.filter((guest) => guest.status === 'not_invited')
    .reduce((total, guest) => total + (Number(guest.partySize) || 0), 0);
  return { entries: guests.length, partySize, invited, expected, pending, progress: partySize > 0 ? Math.min(100, invited / partySize * 100) : 0 };
}