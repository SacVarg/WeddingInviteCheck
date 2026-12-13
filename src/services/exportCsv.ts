import type { Guest, GuestCategory, GuestListLabel } from '../types';
import { expectedAttendees } from '../utils/guestStats';
function escapeCsv(value: string | number | undefined): string {
  const text = String(value ?? '');
  return /[",\\n\\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
export function downloadGuestCsv(guests: Guest[], categories: GuestCategory[], title: string, listLabels: GuestListLabel[] = []): void {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const labelNames = new Map(listLabels.map((label) => [label.id, label.name]));
  const rows: (string | number | undefined)[][] = [
    ['Name', 'Category', 'List label', 'Status', 'Expected attendees', 'Phone', 'Notes'],
    ...guests.map((guest) => [guest.name, categoryNames.get(guest.category) ?? guest.category,
      guest.listLabel ? labelNames.get(guest.listLabel) ?? guest.listLabel : '',
      guest.status === 'invited' ? 'Invited' : 'Not invited', expectedAttendees(guest), guest.phone, guest.notes]),
  ];
  const csv = `\\uFEFF${rows.map((row) => row.map(escapeCsv).join(',')).join('\\r\\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${(title || 'wedding-guest-list').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-guests.csv`;
  document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}