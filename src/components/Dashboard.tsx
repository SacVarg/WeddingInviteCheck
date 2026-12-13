import { Box, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { GroupsOutlined, MailOutline, PeopleAltOutlined, PendingActionsOutlined } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
import { calculateGuestStats } from '../utils/guestStats';
import type { Guest, GuestCategory, GuestListLabel } from '../types';
interface Props { guests: Guest[]; categories: GuestCategory[]; listLabels: GuestListLabel[]; }
function StatCard({ label, value, caption, icon, accent }: { label: string; value: number; caption: string; icon: ReactNode; accent?: boolean }) {
  return <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.4 }, borderRadius: 3, minHeight: 132 }}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography><Box className={`stat-icon ${accent ? 'stat-icon-rose' : ''}`}>{icon}</Box>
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
    label: c.name, value: guests.filter((g) => g.category === c.id).reduce((n,g) => n + g.partySize,0), color: c.color,
  })).filter((r) => r.value > 0).sort((a,b) => b.value - a.value);
  const listLabelRows = listLabels.map((label) => ({
    label: label.name,
    value: guests.filter((guest) => guest.listLabel === label.id).reduce((total, guest) => total + guest.partySize, 0),
  })).filter((row) => row.value > 0).sort((a,b) => b.value - a.value);
  return <Stack spacing={2.5}>
    <Box><Typography variant="overline" color="secondary.main" letterSpacing={1.5}>A LITTLE OVERVIEW</Typography><Typography variant="h4">The big picture</Typography><Typography variant="body2" color="text.secondary">Every person, every invitation, all in one place.</Typography></Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 1.4 }}>
      <StatCard label="Guest entries" value={stats.entries} caption="Guests & households" icon={<GroupsOutlined />} />
      <StatCard label="People invited" value={stats.invited} caption={`Of ${stats.partySize} on your list`} icon={<MailOutline />} accent />
      <StatCard label="Expected to attend" value={stats.expected} caption="Your estimated headcount" icon={<PeopleAltOutlined />} />
      <StatCard label="Still to invite" value={stats.pending} caption="People not yet invited" icon={<PendingActionsOutlined />} />
    </Box>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 }, borderRadius: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1} sx={{ mb: 1.7 }}>
        <Box><Typography variant="h6">Invitation progress</Typography><Typography variant="caption" color="text.secondary">People invited compared with your total guest count</Typography></Box>
        <Typography variant="h5" color="primary.main" sx={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round(stats.progress)}%</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={stats.progress} color="primary" />
      <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}><Typography variant="caption" color="text.secondary">{stats.invited} invited</Typography><Typography variant="caption" color="text.secondary">{stats.partySize} total people</Typography></Stack>
    </Paper>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr .85fr' }, gap: 1.5 }}>
      <BarBreakdown title="By category" subtitle="People on your list in each group" rows={categoryRows} />
      <BarBreakdown title="By list label" subtitle="People grouped by optional custom labels" rows={listLabelRows} />
    </Box>
    {guests.length === 0 && <Paper sx={{ ...cardSx, p: 2.4, borderRadius: 3, textAlign: 'center' }}><Typography variant="h6">A lovely celebration begins with a list.</Typography><Typography variant="body2" color="text.secondary">Head to Guest list to add your first guest or household.</Typography></Paper>}
  </Stack>;
}