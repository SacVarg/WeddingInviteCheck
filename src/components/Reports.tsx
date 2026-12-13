import { useState } from 'react';
import { Box, Button, FormControl, InputLabel, MenuItem, Paper, Select, Stack, TextField, Typography } from '@mui/material';
import { FileDownloadOutlined, GroupsOutlined, PeopleAltOutlined, MailOutline } from '@mui/icons-material';
import type { Guest, GuestCategory } from '../types';
import { expectedAttendees } from '../utils/guestStats';

interface Props { guests: Guest[]; categories: GuestCategory[]; title: string; }
const statusName = (status: Guest['status']) => status === 'invited' ? 'Invited' : 'Not invited';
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
    ['Guest / household', 'Category', 'List label', 'Invitation status', 'Expected attendees', 'Phone', 'Notes'],
    ...guests.map((guest) => [guest.name, categoryNames.get(guest.category) ?? guest.category, guest.listLabel ?? '', statusName(guest.status), String(expectedAttendees(guest)), guest.phone ?? '', guest.notes ?? '']),
  ];
  const csv = '\uFEFF' + rows.map((row) => row.map((value) => {
    const text = String(value ?? '');
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a'); link.href = url;
  link.download = (title || 'wedding').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-detailed-report.csv';
  document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function categoryName(categories: GuestCategory[], id: string) { return categories.find((category) => category.id === id)?.name ?? id; }
export function Reports({ guests, categories, title }: Props) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'invited' | 'not_invited'>('all');
  const expected = guests.reduce((sum, guest) => sum + expectedAttendees(guest), 0);
  const invited = guests.filter((guest) => guest.status === 'invited');
  const notInvited = guests.filter((guest) => guest.status === 'not_invited');
  const byCategory = categories.map((category) => {
    const items = guests.filter((guest) => guest.category === category.id);
    return { name: category.name, entries: items.length, people: items.reduce((sum, guest) => sum + expectedAttendees(guest), 0) };
  }).filter((item) => item.entries).sort((a, b) => b.people - a.people);
  const filtered = guests.filter((guest) =>
    (statusFilter === 'all' || guest.status === statusFilter) &&
    [guest.name, guest.phone, guest.notes, categoryName(categories, guest.category), statusName(guest.status)].some((value) => value?.toLowerCase().includes(query.toLowerCase()))
  );
  return <Stack spacing={2.5}>
    <Box>
      <Typography variant="overline" color="secondary.main" letterSpacing={1.5}>DETAILED ANALYTICS</Typography>
      <Typography variant="h4">Wedding reports</Typography>
      <Typography variant="body2" color="text.secondary">A simple report of invited and not-yet-invited guests from the shared list.</Typography>
    </Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 1.4 }}>
      <Metric label="Guest records" value={guests.length} note="People or household entries" icon={<GroupsOutlined/>}/>
      <Metric label="Expected attendees" value={expected} note="Sum of expected headcounts" icon={<PeopleAltOutlined/>}/>
      <Metric label="Invited" value={invited.length} note={invited.reduce((sum, guest) => sum + expectedAttendees(guest), 0) + ' expected attendees'} icon={<MailOutline/>}/>
      <Metric label="Not invited" value={notInvited.length} note={notInvited.reduce((sum, guest) => sum + expectedAttendees(guest), 0) + ' expected attendees'} icon={<GroupsOutlined/>}/>
    </Box>
    <Paper sx={{ p: 2.3, borderRadius: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={1}>
        <Box><Typography variant="h6">Invitation status</Typography><Typography variant="caption" color="text.secondary">Every guest is either invited or not invited.</Typography></Box>
        <Button variant="outlined" startIcon={<FileDownloadOutlined/>} onClick={() => exportReport(guests, categories, title)}>Export detailed CSV</Button>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(2,1fr)' }, gap: 1.2, mt: 2 }}>
        {[[ 'Invited', invited ], [ 'Not invited', notInvited ]].map(([label, items]) => {
          const list = items as Guest[];
          return <Box key={label as string} sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">{label as string}</Typography>
            <Typography variant="h5">{list.length}</Typography>
            <Typography variant="caption" color="text.secondary">{list.reduce((sum, guest) => sum + expectedAttendees(guest), 0)} expected attendees</Typography>
          </Box>;
        })}
      </Box>
    </Paper>
    <Paper sx={{ p: 2.3, borderRadius: 3 }}>
      <Typography variant="h6">Category breakdown</Typography>
      <Typography variant="caption" color="text.secondary">Expected attendees and saved guest records by category.</Typography>
      <Stack spacing={1.2} sx={{ mt: 2 }}>
        {byCategory.map((row) => <Box key={row.name} sx={{ borderTop: 1, borderColor: 'divider', pt: 1.2 }}>
          <Stack direction="row" justifyContent="space-between" gap={1}><Typography fontWeight={700}>{row.name}</Typography><Typography fontWeight={700}>{row.people}</Typography></Stack>
          <Typography variant="caption" color="text.secondary">{row.entries} guest records</Typography>
        </Box>)}
        {!byCategory.length && <Typography color="text.secondary" variant="body2">Add categories and guests to see this breakdown.</Typography>}
      </Stack>
    </Paper>
    <Paper sx={{ p: 2.3, borderRadius: 3 }}>
      <Typography variant="h6">Guest-level report</Typography>
      <Typography variant="caption" color="text.secondary">Filter by invitation status and search guest details.</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2} sx={{ mt: 1.8, mb: 1.5 }}>
        <FormControl size="small" sx={{ minWidth: { sm: 190 } }}>
          <InputLabel id="guest-report-status-label">Invitation status</InputLabel>
          <Select labelId="guest-report-status-label" value={statusFilter} label="Invitation status" onChange={(event) => setStatusFilter(event.target.value as 'all' | 'invited' | 'not_invited')}>
            <MenuItem value="all">All guests</MenuItem>
            <MenuItem value="invited">Invited</MenuItem>
            <MenuItem value="not_invited">Not invited</MenuItem>
          </Select>
        </FormControl>
        <TextField fullWidth size="small" placeholder="Search detailed report…" value={query} onChange={(event) => setQuery(event.target.value)}/>
      </Stack>
      <Box sx={{ overflowX: 'auto' }}>
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', minWidth: 560, '& th,& td': { textAlign: 'left', py: 1.1, px: 1, borderBottom: 1, borderColor: 'divider', fontSize: 13 }, '& th': { color: 'text.secondary', fontWeight: 600 } }}>
          <thead><tr><th>Guest / household</th><th>Category</th><th>Status</th><th>Expected</th></tr></thead>
          <tbody>{filtered.map((guest) => <tr key={guest.id}><td>{guest.name}</td><td>{categoryName(categories, guest.category)}</td><td>{statusName(guest.status)}</td><td>{expectedAttendees(guest)}</td></tr>)}</tbody>
        </Box>
      </Box>
      {!filtered.length && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>No matching guest records.</Typography>}
      <Typography variant="caption" color="text.secondary">{filtered.length} of {guests.length} records shown · expected attendees are counted separately from records.</Typography>
    </Paper>
    <Paper sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
      <Typography variant="subtitle2">Event-wise attendance is not recorded yet</Typography>
      <Typography variant="body2" color="text.secondary">The current guest list tracks invitation status and expected headcount only. Attendance for individual wedding functions can be added separately if needed.</Typography>
    </Paper>
  </Stack>;
}
