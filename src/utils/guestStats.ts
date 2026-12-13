import type { Guest } from '../types';
export function expectedAttendees(guest: Guest): number {
  const saved = Number(guest.expectedCount) || 0;
  return Math.max(0, saved || Number(guest.partySize) || 0);
}
export interface GuestStats { entries: number; expected: number; invited: number; confirmed: number; awaiting: number; }
export function calculateGuestStats(guests: Guest[]): GuestStats {
  return {
    entries: guests.length,
    expected: guests.reduce((total, guest) => total + expectedAttendees(guest), 0),
    invited: guests.filter((guest) => guest.status === 'invited').length,
    confirmed: guests.filter((guest) => guest.status === 'confirmed').length,
    awaiting: guests.filter((guest) => guest.status === 'invited').length,
  };
}