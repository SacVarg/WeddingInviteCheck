import { useMemo, useState } from 'react';
import { Box, Button, Chip, Paper, Stack, TextField, Typography } from '@mui/material';
import { FileDownloadOutlined, GroupsOutlined, PeopleAltOutlined, CheckCircleOutline, MailOutline } from '@mui/icons-material';
import type { Guest, GuestCategory } from '../types';
import { expectedAttendees } from '../utils/guestStats';

interface Props { guests: Guest[]; categories: GuestCategory[]; title: string; }
const statusNames: Record<Guest['status'], string> = {
  not_invited: 'Not invited', invited: 'Invited · awaiting reply', confirmed: 'Confirmed', declined: 'Declined',
};
function Metric({ label, value, note, icon }: { label: string; value: number; note: string; icon: React.ReactNode }) {
  return <Paper sx={{ p: 2.2, borderRadius: 3, minHeight: 124 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography variant="body2" color="text.secondary">{label}</Typography><Box sx={{ color: 'secondary.main' }}>{icon}</Box>
    </Stack>
    <Typography variant="h3" sx={{ mt: 1, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{value.toLocaleString()}</Typography>
    <Typography variant="caption" color="text.secondary">{note}</Typography>
  </Paper>;
}
function exportReport(guests: Guest[], categories: GuestCategory[], title: string) {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const rows = [
    ['Guest / household', 'Category', 'Invited by', 'Invitation status', 'Expected attendees', 'Phone', 'Notes'],
    ...guests.map((guest) => [guest.name, categoryNames.get(guest.category) ?? guest.category, guest.addedBy ?? '', statusNames[guest.status], String(expectedAttendees(guest)), guest.phone ?? '', guest.notes ?? '']),
  ];
  const csv = '\uFEFF' + rows.map((row) => row.map((value) => {
    const text = String(value ?? '');
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a'); link.href = url;
  link.download = (title || 'wedding') .toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-detailed-report.csv';
  document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
export function Reports({ guests, categories, title }: Props) {
  const [query, setQuery] = useState('');
  const expected = guests.reduce((sum, guest) => sum + expectedAttendees(guest), 0);
  const confirmed = guests.filter((guest) => guest.status === 'confirmed');
  const invited = guests.filter((guest) => guest.status === 'invited');
  const declined = guests.filter((guest) => guest.status === 'declined');
  const notInvited = guests.filter((guest) => guest.status === 'not_invited');
  const byInviter = useMemo(() => {
    const map = new Map<string, { entries: number; people: number; confirmed: number }>();
    guests.forEach((guest) => {
      const name = guest.addedBy?.trim() || 'Not recorded';
      const current = map.get(name) ?? { entries: 0, people: 0, confirmed: 0 };
      current.entries += 1; current.people += expectedAttendees(guest);
      if (guest.status === 'confirmed') current.confirmed += expectedAttendees(guest);
      map.set(name, current);
    });
    return [...map.entries()].map(([name, value]) => ({ name, ...value })).sort((a, b) => b.people - a.people);
  }, [guests]);
  const byCategory = categories.map((category) => ({
    name: category.name, entries: guests.filter((guest) => guest.category === category.id).length,
    people: guests.filter((guest) => guest.category === category.id).reduce((sum, guest) => sum + expectedAttendees(guest), 0),
  })).filter((item) => item.entries).sort((a, b) => b.people - a.people);
  const filtered = guests.filter((guest) => [guest.name, guest.addedBy, guest.phone, guest.notes, categoryNames(categories, guest.category), statusNames[guest.status]].some((value) => value?.toLowerCase().includes(query.toLowerCase())));
  return <Stack spacing={2.5}>
    <Box>
      <Typography variant="overline" color="secondary.main" letterSpacing={1.5}>DETAILED ANALYTICS</Typography>
      <Typography variant="h4">Wedding reports</Typography>
      <Typography variant="body2" color="text.secondary">Live reports calculated directly from the shared Firestore guest list.</Typography>
    </Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 1.4 }}>
      <Metric label="Guest records" value={guests.length} note="People or household entries" icon={<GroupsOutlined/>}/>
      <Metric label="Expected attendees" value={expected} note="Sum of expected headcounts" icon={<PeopleAltOutlined/>}/>
      <Metric label="Confirmed attendees" value={confirmed.reduce((sum, guest) => sum + expectedAttendees(guest), 0)} note={confirmed.length + ' confirmed records'} icon={<CheckCircleOutline/>}/>
      <Metric label="Invited · awaiting" value={invited.reduce((sum, guest) => sum + expectedAttendees(guest), 0)} note={invited.length + ' records awaiting reply'} icon={<MailOutline/>}/>
    </Box>
    <Paper sx={{ p: 2.3, borderRadius: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={1}>
        <Box><Typography variant="h6">Invitation status</Typography><Typography variant="caption" color="text.secondary">Record counts and expected people are shown separately.</Typography></Box>
        <Button variant="outlined" startIcon={<FileDownloadOutlined/>} onClick={() => exportReport(guests, categories, title)}>Export detailed CSV</Button>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(4,1fr)' }, gap: 1.2, mt: 2 }}>
        {[['Not invited', notInvited], ['Awaiting reply', invited], ['Confirmed', confirmed], ['Declined', declined]].map(([label, items]) => {
          const list = items as Guest[];
          return <Box key={label as string} sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">{label as string}</Typography>
            <Typography variant="h5">{list.length}</Typography>
            <Typography variant="caption" color="text.secondary">{list.reduce((sum, guest) => sum + expectedAttendees(guest), 0)} expected people</Typography>
          </Box>;
        })}
      </Box>
    </Paper>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5 }}>
      <Paper sx={{ p: 2.3, borderRadius: 3 }}>
        <Typography variant="h6">Who invited whom</Typography>
        <Typography variant="caption" color="text.secondary">Based on the “Invited by” field on each guest record.</Typography>
        <Stack spacing={1.2} sx={{ mt: 2 }}>
          {byInviter.map((row) => <Box key={row.name} sx={{ borderTop: 1, borderColor: 'divider', pt: 1.2 }}>
            <Stack direction="row" justifyContent="space-between" gap={1}><Typography fontWeight={700}>{row.name}</Typography><Chip size="small" label={row.entries + ' records'}/></Stack>
            <Typography variant="body2" color="text.secondary">{row.people} expected people · {row.confirmed} confirmed</Typography>
          </Box>)}
          {!byInviter.length && <Typography color="text.secondary" variant="body2">No guest records yet.</Typography>}
        </Stack>
      </Paper>
      <Paper sx={{ p: 2.3, borderRadius: 3 }}>
        <Typography variant="h6">Family / category breakdown</Typography>
        <Typography variant="caption" color="text.secondary">Expected people and saved guest records by category.</Typography>
        <Stack spacing={1.2} sx={{ mt: 2 }}>
          {byCategory.map((row) => <Box key={row.name} sx={{ borderTop: 1, borderColor: 'divider', pt: 1.2 }}>
            <Stack direction="row" justifyContent="space-between" gap={1}><Typography fontWeight={700}>{row.name}</Typography><Typography fontWeight={700}>{row.people}</Typography></Stack>
            <Typography variant="caption" color="text.secondary">{row.entries} guest records</Typography>
          </Box>)}
          {!byCategory.length && <Typography color="text.secondary" variant="body2">Add categories and guests to see this breakdown.</Typography>}
        </Stack>
      </Paper>
    </Box>
    <Paper sx={{ p: 2.3, borderRadius: 3 }}>
      <Typography variant="h6">Guest-level report</Typography>
      <Typography variant="caption" color="text.secondary">Search guests, inviter, phone, notes or invitation status.</Typography>
      <TextField fullWidth size="small" sx={{ mt: 1.8, mb: 1.5 }} placeholder="Search detailed report…" value={query} onChange={(event) => setQuery(event.target.value)}/>
      <Box sx={{ overflowX: 'auto' }}>
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', minWidth: 620, '& th,& td': { textAlign: 'left', py: 1.1, px: 1, borderBottom: 1, borderColor: 'divider', fontSize: 13 }, '& th': { color: 'text.secondary', fontWeight: 600 } }}>
          <thead><tr><th>Guest / household</th><th>Category</th><th>Invited by</th><th>Status</th><th>Expected</th></tr></thead>
          <tbody>{filtered.map((guest) => <tr key={guest.id}><td>{guest.name}</td><td>{categoryNames(categories, guest.category)}</td><td>{guest.addedBy?.trim() || 'Not recorded'}</td><td>{statusNames[guest.status]}</td><td>{expectedAttendees(guest)}</td></tr>)}</tbody>
        </Box>
      </Box>
      {!filtered.length && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>No matching guest records.</Typography>}
      <Typography variant="caption" color="text.secondary">{filtered.length} of {guests.length} records · totals count expected attendees separately from records.</Typography>
    </Paper>
    <Paper sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
      <Typography variant="subtitle2">Event-wise attendance is not recorded yet</Typography>
      <Typography variant="body2" color="text.secondary">The current Firestore guest model has one overall invitation status and expected headcount, but no per-function attendance fields. This report avoids inventing event totals. The next data-model addition should capture attendance separately for each wedding function.</Typography>
    </Paper>
  </Stack>;
}
function categoryNames(categories: GuestCategory[], id: string) { return categories.find((category) => category.id === id)?.name ?? id; }
