import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { GroupsOutlined, PeopleAltOutlined, CheckCircleOutline, MailOutline } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
import { calculateGuestStats, expectedAttendees } from '../utils/guestStats';
import type { Guest, GuestCategory, GuestListLabel } from '../types';
interface Props { guests: Guest[]; categories: GuestCategory[]; listLabels: GuestListLabel[]; }
function StatCard({ label, value, caption, icon }: { label: string; value: number; caption: string; icon: ReactNode }) {
  return <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.4 }, borderRadius: 3, minHeight: 132 }}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography><Box className="stat-icon">{icon}</Box>
    </Stack>
    <Typography variant="h3" sx={{ lineHeight: 1, mb: .8 }}>{value.toLocaleString()}</Typography>
    <Typography variant="caption" color="text.secondary">{caption}</Typography>
  </Paper>;
}
function BarBreakdown({ title, subtitle, rows }: { title: string; subtitle: string; rows: {label:string;value:number;color?:string}[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.5 }, borderRadius: 3, height: '100%' }}>
    <Typography variant="h6">{title}</Typography><Typography variant="caption" color="text.secondary">{subtitle}</Typography>
    {rows.length ? <Stack spacing={1.8} sx={{ mt: 2.4 }}>{rows.map((row) => <Box key={row.label}>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: .6 }}>
        <Typography variant="body2" noWrap sx={{ maxWidth: '78%' }}>{row.label}</Typography>
        <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.value}</Typography>
      </Stack>
      <Box className="bar-track"><Box className="bar-fill" sx={{ width: `${row.value / max * 100}%`, bgcolor: row.color ?? 'primary.main' }} /></Box>
    </Box>)}</Stack> : <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>Your breakdown will appear once guests are added.</Typography>}
  </Paper>;
}
export function Dashboard({ guests, categories, listLabels }: Props) {
  const stats = calculateGuestStats(guests);
  const categoryRows = categories.map((c) => ({
    label: c.name, value: guests.filter((g) => g.category === c.id).reduce((n,g) => n + expectedAttendees(g),0), color: c.color,
  })).filter((r) => r.value > 0).sort((a,b) => b.value - a.value);
  const sentGuests = guests.filter((guest) => guest.status !== 'not_invited');
  const pendingGuests = guests.filter((guest) => guest.status === 'not_invited');
  const awaitingResponse = guests.filter((guest) => guest.status === 'invited');
  const confirmedGuests = guests.filter((guest) => guest.status === 'confirmed');
  const declinedGuests = guests.filter((guest) => guest.status === 'declined');
  const sentAttendees = sentGuests.reduce((total, guest) => total + expectedAttendees(guest), 0);
  const listLabelRows = listLabels.map((label) => ({
    label: label.name,
    value: guests.filter((guest) => guest.listLabel === label.id).reduce((total, guest) => total + expectedAttendees(guest), 0),
  })).filter((row) => row.value > 0).sort((a,b) => b.value - a.value);
  return <Stack spacing={2.5}>
    <Box><Typography variant="overline" color="secondary.main" letterSpacing={1.5}>A LITTLE OVERVIEW</Typography><Typography variant="h4">The big picture</Typography><Typography variant="body2" color="text.secondary">Your shared wedding guest list at a glance.</Typography></Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 1.4 }}>
      <StatCard label="Guest entries" value={stats.entries} caption="Guests & households" icon={<GroupsOutlined />} />
      <StatCard label="Expected attendees" value={stats.expected} caption="Estimated headcount" icon={<PeopleAltOutlined />} />
      <StatCard label="Confirmed entries" value={stats.confirmed} caption="Guests marked confirmed" icon={<CheckCircleOutline />} />
      <StatCard label="Invited entries" value={stats.invited} caption="Marked as invited" icon={<MailOutline />} />
    </Box>
    <Box><Typography variant="h5" sx={{ mb: .4 }}>Invitation report</Typography><Typography variant="body2" color="text.secondary">A clear view of invitations sent, responses and guests still to invite.</Typography></Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 1.4 }}>
      <StatCard label="Invitations sent" value={sentGuests.length} caption={sentAttendees.toLocaleString() + " expected attendees"} icon={<MailOutline />} />
      <StatCard label="Not yet invited" value={pendingGuests.length} caption="Guest entries still to invite" icon={<GroupsOutlined />} />
      <StatCard label="Confirmed" value={confirmedGuests.length} caption={confirmedGuests.reduce((n,g)=>n+expectedAttendees(g),0).toLocaleString() + " expected attendees"} icon={<CheckCircleOutline />} />
      <StatCard label="Awaiting response" value={awaitingResponse.length} caption={declinedGuests.length + " declined"} icon={<PeopleAltOutlined />} />
    </Box>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.5 }, borderRadius: 3 }}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={1}>
        <Box><Typography variant="h6">Invited guest list</Typography><Typography variant="caption" color="text.secondary">Everyone sent an invitation, including those who have replied.</Typography></Box>
        <Chip color="primary" variant="outlined" label={sentGuests.length + " invited entries"} />
      </Stack>
      {sentGuests.length ? <Stack spacing={0} sx={{ mt: 1.8 }}>
        {sentGuests.slice().sort((a,b)=>a.name.localeCompare(b.name)).map((guest)=> <Box key={guest.id} sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:1.5, py:1.25, borderTop:1, borderColor:"divider" }}>
          <Box sx={{ minWidth:0, flex:1 }}>
            <Typography variant="body2" fontWeight={700} noWrap>{guest.name}</Typography>
            <Typography variant="caption" color="text.secondary">{expectedAttendees(guest)} expected attendees{guest.listLabel ? " · " + (listLabels.find((label)=>label.id===guest.listLabel)?.name ?? guest.listLabel) : ""}</Typography>
          </Box>
          <Chip size="small" label={guest.status==="confirmed"?"Confirmed":guest.status==="declined"?"Declined":"Awaiting response"} color={guest.status==="confirmed"?"success":guest.status==="declined"?"error":"primary"} variant="outlined" />
        </Box>)}
      </Stack> : <Typography variant="body2" color="text.secondary" sx={{ mt:2 }}>No invitations have been sent yet. Mark a guest as invited in the Guest list and they will appear here.</Typography>}
    </Paper>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr .85fr' }, gap: 1.5 }}>
      <BarBreakdown title="By category" subtitle="Expected attendees in each group" rows={categoryRows} />
      <BarBreakdown title="By list label" subtitle="Expected attendees by optional custom label" rows={listLabelRows} />
    </Box>
    {guests.length === 0 && <Paper sx={{ ...cardSx, p: 2.4, borderRadius: 3, textAlign: 'center' }}><Typography variant="h6">A lovely celebration begins with a list.</Typography><Typography variant="body2" color="text.secondary">Head to Guest list to add your first guest or household.</Typography></Paper>}
  </Stack>;
}