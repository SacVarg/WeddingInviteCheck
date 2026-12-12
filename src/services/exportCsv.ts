import type { Guest, GuestCategory } from '../types';
function escapeCsv(value: string | number): string {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
export function downloadGuestCsv(guests: Guest[], categories: GuestCategory[], title: string): void {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const rows: (string | number)[][] = [
    ['Name', 'Category', 'Status', 'Party size', 'People invited', 'Expected attendees', 'Phone', 'Notes', 'Added by', 'Last changed by'],
    ...guests.map((guest) => [guest.name, categoryNames.get(guest.category) ?? guest.category,
      guest.status.replace('_', ' '), guest.partySize, guest.invitedCount, guest.expectedCount,
      guest.phone, guest.notes, guest.addedBy, guest.updatedBy ?? guest.addedBy]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${(title || 'wedding-guest-list').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-guests.csv`;
  document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}