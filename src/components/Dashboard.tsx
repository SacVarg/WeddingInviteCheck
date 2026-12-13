import { useState } from 'react';
import { Box, Chip, Collapse, FormControl, InputLabel, MenuItem, Paper, Pagination, Select, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { ExpandLess, ExpandMore, GroupsOutlined, PeopleAltOutlined, MailOutline } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
import { calculateGuestStats, expectedAttendees } from '../utils/guestStats';
import type { Guest, GuestCategory, GuestListLabel, GuestStatus } from '../types';
interface Props { guests: Guest[]; categories: GuestCategory[]; listLabels: GuestListLabel[]; }
type StatusFilter = 'all' | GuestStatus;
function StatCard({ label, value, caption, icon }: { label: string; value: number; caption: string; icon: ReactNode }) {
  return <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.4 }, borderRadius: 3, minHeight: 132 }}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography><Box className="stat-icon">{icon}</Box>
    </Stack>
    <Typography variant="h3" sx={{ lineHeight: 1, mb: .8 }}>{value.toLocaleString()}</Typography>
    <Typography variant="caption" color="text.secondary">{caption}</Typography>
  </Paper>;
}
function BarBreakdown({ title, subtitle, rows, statusFilter, onStatusFilterChange, showFilter }: {
  title: string; subtitle: string;
  rows: { label: string; value: number; color?: string; guests: Guest[] }[];
  statusFilter: StatusFilter; onStatusFilterChange: (value: StatusFilter) => void; showFilter?: boolean;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const max = Math.max(1, ...rows.map((r) => r.value));
  const toggle = (label: string) => setExpanded((current) => current.includes(label) ? current.filter((item) => item !== label) : [...current, label]);
  const statusLabel = (status: GuestStatus) => status === 'invited' ? 'Invited' : 'Not invited';
  const statusColor = (status: GuestStatus): 'primary' | 'default' => status === 'invited' ? 'primary' : 'default';
  return <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.5 }, borderRadius: 3, height: '100%' }}>
    <Typography variant="h6">{title}</Typography><Typography variant="caption" color="text.secondary">{subtitle}</Typography>
    {showFilter !== false && <FormControl size="small" fullWidth sx={{ mt: 1.8, mb: .4 }}>
      <InputLabel id="category-status-filter-label">Invitation status</InputLabel>
      <Select labelId="category-status-filter-label" value={statusFilter} label="Invitation status" onChange={(event) => onStatusFilterChange(event.target.value as StatusFilter)}>
        <MenuItem value="all">All guests</MenuItem>
        <MenuItem value="not_invited">Not invited</MenuItem>
        <MenuItem value="invited">Invited</MenuItem>
      </Select>
    </FormControl>}
    {rows.length ? <Stack spacing={1.4} sx={{ mt: 1.2 }}>{rows.map((row) => {
      const isExpanded = expanded.includes(row.label);
      const matchingGuests = row.guests.filter((guest) => statusFilter === 'all' || guest.status === statusFilter).slice().sort((a,b) => a.name.localeCompare(b.name));
      const matchingAttendees = matchingGuests.reduce((total, guest) => total + expectedAttendees(guest), 0);
      return <Box key={row.label}>
        <Box component="button" type="button" aria-expanded={isExpanded} onClick={() => toggle(row.label)} sx={{ width: '100%', p: 0, border: 0, bgcolor: 'transparent', color: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: .6 }}>
            <Stack direction="row" spacing={.7} alignItems="center" sx={{ minWidth: 0 }}>
              {isExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
              <Typography variant="body2" noWrap sx={{ maxWidth: '100%' }}>{row.label}</Typography>
            </Stack>
            <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', ml: 1 }}>{row.value}</Typography>
          </Stack>
        </Box>
        <Box className="bar-track"><Box className="bar-fill" sx={{ width: `${row.value / max * 100}%`, bgcolor: row.color ?? 'primary.main' }} /></Box>
        <Collapse in={isExpanded}>
          <Box sx={{ mt: 1, ml: 1.4, pl: 1.4, borderLeft: 2, borderColor: 'divider' }}>
            {matchingGuests.length ? <>
              <Typography variant="caption" color="text.secondary">{matchingGuests.length} guest entries · {matchingAttendees} expected attendees</Typography>
              <Stack spacing={0} sx={{ mt: .5 }}>
                {matchingGuests.map((guest) => <Stack key={guest.id} direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ py: .8, borderTop: 1, borderColor: 'divider' }}>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="body2" fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>{guest.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{expectedAttendees(guest)} expected attendees</Typography>
                  </Box>
                  <Chip size="small" label={statusLabel(guest.status)} color={statusColor(guest.status)} variant="outlined" />
                </Stack>)}
              </Stack>
            </> : <Typography variant="caption" color="text.secondary">No guests in this category match the selected status.</Typography>}
          </Box>
        </Collapse>
      </Box>;
    })}</Stack> : <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>Your breakdown will appear once guests are added.</Typography>}
  </Paper>;
}
export function Dashboard({ guests, categories, listLabels }: Props) {
  const [categoryStatusFilter, setCategoryStatusFilter] = useState<StatusFilter>('all');
  const [invitedPage, setInvitedPage] = useState(1);
  const invitedPageSize = 10;
  const stats = calculateGuestStats(guests);
  const categoryRows = categories.map((category) => {
    const categoryGuests = guests.filter((guest) => guest.category === category.id);
    const matchingGuestCount = categoryGuests.filter((guest) => categoryStatusFilter === 'all' || guest.status === categoryStatusFilter).length;
    return {
      label: category.name,
      // This is a count of guest/household entries, not expected attendees.
      // It follows the selected status filter; zero-count categories are hidden.
      value: matchingGuestCount,
      color: category.color,
      guests: categoryGuests,
    };
  }).filter((row) => row.value > 0).sort((a,b) => b.value - a.value || a.label.localeCompare(b.label));
  const invitedGuests = guests.filter((guest) => guest.status === 'invited');
  const pendingGuests = guests.filter((guest) => guest.status === 'not_invited');
  const invitedPageCount = Math.max(1, Math.ceil(invitedGuests.length / invitedPageSize));
  const visibleInvitedGuests = invitedGuests.slice((invitedPage - 1) * invitedPageSize, invitedPage * invitedPageSize);
  const sentAttendees = invitedGuests.reduce((total, guest) => total + expectedAttendees(guest), 0);
  const listLabelRows = listLabels.map((label) => {
    const labelGuests = guests.filter((guest) => guest.listLabel === label.id);
    return { label: label.name, value: labelGuests.reduce((total, guest) => total + expectedAttendees(guest), 0), guests: labelGuests };
  }).filter((row) => row.guests.length > 0).sort((a,b) => b.value - a.value);
  return <Stack spacing={2.5}>
    <Box><Typography variant="overline" color="secondary.main" letterSpacing={1.5}>A LITTLE OVERVIEW</Typography><Typography variant="h4">The big picture</Typography><Typography variant="body2" color="text.secondary">Your shared wedding guest list at a glance.</Typography></Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 1.4 }}>
      <StatCard label="Guest entries" value={stats.entries} caption="Guests & households" icon={<GroupsOutlined />} />
      <StatCard label="Expected attendees" value={stats.expected} caption="Estimated headcount" icon={<PeopleAltOutlined />} />
      <StatCard label="Invited entries" value={stats.invited} caption="Marked as invited" icon={<MailOutline />} />
      <StatCard label="Not invited" value={stats.notInvited} caption="Still to invite" icon={<GroupsOutlined />} />
    </Box>
    <Box><Typography variant="h5" sx={{ mb: .4 }}>Invitation report</Typography><Typography variant="body2" color="text.secondary">A simple view of who has been invited and who is still to invite.</Typography></Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(2,minmax(0,1fr))' }, gap: 1.4 }}>
      <StatCard label="Invited" value={invitedGuests.length} caption={sentAttendees.toLocaleString() + " expected attendees"} icon={<MailOutline />} />
      <StatCard label="Not invited" value={pendingGuests.length} caption="Guest entries still to invite" icon={<GroupsOutlined />} />
    </Box>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.5 }, borderRadius: 3 }}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={1}>
        <Box><Typography variant="h6">Invited guest list</Typography><Typography variant="caption" color="text.secondary">Everyone marked as invited.</Typography></Box>
        <Chip color="primary" variant="outlined" label={invitedGuests.length + " invited entries"} />
      </Stack>
      {invitedGuests.length ? <Stack spacing={0} sx={{ mt: 1.8 }}>
        {visibleInvitedGuests.slice().sort((a,b)=>a.name.localeCompare(b.name)).map((guest)=> <Box key={guest.id} sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:1.5, py:1.25, borderTop:1, borderColor:"divider" }}>
          <Box sx={{ minWidth:0, flex:1 }}>
            <Typography variant="body2" fontWeight={700} noWrap>{guest.name}</Typography>
            <Typography variant="caption" color="text.secondary">{expectedAttendees(guest)} expected attendees{guest.listLabel ? " · " + (listLabels.find((label)=>label.id===guest.listLabel)?.name ?? guest.listLabel) : ""}</Typography>
          </Box>
          <Chip size="small" label="Invited" color="primary" variant="outlined" />
        </Box>)}
      </Stack> : <Typography variant="body2" color="text.secondary" sx={{ mt:2 }}>No invitations have been sent yet. Mark a guest as invited in the Guest list and they will appear here.</Typography>}
      {invitedGuests.length > invitedPageSize && <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" spacing={1.2} sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">
          Showing {(invitedPage - 1) * invitedPageSize + 1}–{Math.min(invitedPage * invitedPageSize, invitedGuests.length)} of {invitedGuests.length} invited entries
        </Typography>
        <Pagination count={invitedPageCount} page={Math.min(invitedPage, invitedPageCount)} onChange={(_, page) => setInvitedPage(page)} color="primary" size="small" shape="rounded" />
      </Stack>}
    </Paper>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr .85fr' }, gap: 1.5 }}>
      <BarBreakdown title="By category" subtitle="Counts show guest entries matching the selected invitation status" rows={categoryRows} statusFilter={categoryStatusFilter} onStatusFilterChange={setCategoryStatusFilter} />
      <BarBreakdown title="By list label" subtitle="Expected attendees by optional custom label" rows={listLabelRows} statusFilter="all" onStatusFilterChange={() => undefined} showFilter={false} />
    </Box>
    {guests.length === 0 && <Paper sx={{ ...cardSx, p: 2.4, borderRadius: 3, textAlign: 'center' }}><Typography variant="h6">A lovely celebration begins with a list.</Typography><Typography variant="body2" color="text.secondary">Head to Guest list to add your first guest or household.</Typography></Paper>}
  </Stack>;
}
