import { useMemo, useState } from 'react';
import { Box, Button, Chip, FormControl, IconButton, InputAdornment, InputLabel, MenuItem, Paper, Select, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { Add, Check, DeleteOutline, EditOutlined, GroupsOutlined, Search, UndoOutlined } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
import type { Guest, GuestCategory, GuestListLabel } from '../types';
import { GuestDialog } from './GuestDialog';
interface Props {
  guests: Guest[]; categories: GuestCategory[]; listLabels: GuestListLabel[];
  onSave: (guest: Omit<Guest, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>, existing?: Guest) => Promise<void>;
  onDelete: (guest: Guest) => Promise<void>; onAddCategory: (name: string) => Promise<void>;
  onAddListLabel: (name: string) => Promise<void>; onQuickToggle: (guest: Guest) => Promise<void>;
}
function timestampValue(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (value && typeof value === 'object' && 'seconds' in value) return Number((value as { seconds: number }).seconds) * 1000;
  return 0;
}
const statusLabel: Record<Guest['status'], string> = { not_invited: 'Not invited', invited: 'Invited', confirmed: 'Confirmed', declined: 'Declined' };
function statusColor(status: Guest['status']): 'default' | 'primary' | 'success' | 'error' {
  if (status === 'invited') return 'primary'; if (status === 'confirmed') return 'success';
  if (status === 'declined') return 'error'; return 'default';
}
export function GuestList({ guests, categories, listLabels, onSave, onDelete, onAddCategory, onAddListLabel, onQuickToggle }: Props) {
  const [search, setSearch] = useState(''); const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); const [labelFilter, setLabelFilter] = useState('all');
  const [sort, setSort] = useState('name'); const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Guest | null>(null);
  const categoryNames = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const labelNames = useMemo(() => new Map(listLabels.map((label) => [label.id, label.name])), [listLabels]);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = guests.filter((g) => {
      const textMatch = !query || [g.name, g.phone, g.notes, g.listLabel].some((v) => v?.toLowerCase().includes(query));
      return textMatch && (categoryFilter === 'all' || g.category === categoryFilter)
        && (statusFilter === 'all' || g.status === statusFilter)
        && (labelFilter === 'all' || (g.listLabel ?? '') === labelFilter);
    });
    return result.sort((a, b) => sort === 'largest' ? b.partySize - a.partySize || a.name.localeCompare(b.name)
      : sort === 'recent' ? timestampValue(b.updatedAt) - timestampValue(a.updatedAt) : a.name.localeCompare(b.name));
  }, [guests, search, categoryFilter, statusFilter, labelFilter, sort]);
  const groups = useMemo(() => {
    const map = new Map<string, Guest[]>();
    filtered.forEach((g) => map.set(g.category, [...(map.get(g.category) ?? []), g]));
    return [...map.entries()].sort((a,b) => (categoryNames.get(a[0]) ?? a[0]).localeCompare(categoryNames.get(b[0]) ?? b[0]));
  }, [filtered, categoryNames]);
  const openAdd = () => { setEditing(null); setDialogOpen(true); };
  const openEdit = (guest: Guest) => { setEditing(guest); setDialogOpen(true); };
  return (
    <Stack spacing={2.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={1.5}>
        <Box><Typography variant="overline" color="secondary.main" letterSpacing={1.5}>YOUR PEOPLE</Typography><Typography variant="h4">Guest list</Typography><Typography variant="body2" color="text.secondary">One shared list for the whole family. {guests.length} {guests.length === 1 ? 'entry' : 'entries'} so far.</Typography></Box>
        <Button variant="contained" startIcon={<Add />} onClick={openAdd}>Add guest</Button>
      </Stack>
      <Paper sx={{ ...cardSx, p: { xs: 1.5, sm: 2 }, borderRadius: 3 }}>
        <Stack spacing={1.4}>
          <TextField placeholder="Search names, notes or phone numbers" value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1 }}>
            <FormControl size="small"><InputLabel>Category</InputLabel><Select value={categoryFilter} label="Category" onChange={(e) => setCategoryFilter(e.target.value)}><MenuItem value="all">All categories</MenuItem>{categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}</Select></FormControl>
            <FormControl size="small"><InputLabel>Status</InputLabel><Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}><MenuItem value="all">All statuses</MenuItem><MenuItem value="not_invited">Not invited</MenuItem><MenuItem value="invited">Invited</MenuItem><MenuItem value="confirmed">Confirmed</MenuItem><MenuItem value="declined">Declined</MenuItem></Select></FormControl>
            <FormControl size="small"><InputLabel>List label</InputLabel><Select value={labelFilter} label="List label" onChange={(e) => setLabelFilter(e.target.value)}><MenuItem value="all">All labels</MenuItem><MenuItem value="">No label</MenuItem>{listLabels.map((label) => <MenuItem key={label.id} value={label.id}>{label.name}</MenuItem>)}</Select></FormControl>
            <FormControl size="small"><InputLabel>Sort by</InputLabel><Select value={sort} label="Sort by" onChange={(e) => setSort(e.target.value)}><MenuItem value="name">Name · A to Z</MenuItem><MenuItem value="largest">Largest party</MenuItem><MenuItem value="recent">Recently changed</MenuItem></Select></FormControl>
          </Box>
        </Stack>
      </Paper>
      {groups.length === 0 ? (
        <Paper sx={{ ...cardSx, py: 7, px: 2, textAlign: 'center' }}>
          <Box className="empty-flower">✿</Box>
          <Typography variant="h5" sx={{ mb: .7 }}>{guests.length ? 'No guests match those filters' : 'Your guest list starts here'}</Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mb: 2.5 }}>{guests.length ? 'Try changing your search or filters.' : 'Add the people you would love to celebrate with.'}</Typography>
          {!guests.length && <Button variant="contained" startIcon={<Add />} onClick={openAdd}>Add your first guest</Button>}
        </Paper>
      ) : groups.map(([groupId, items]) => {
        const party = items.reduce((sum,g) => sum + g.partySize,0);
        const invited = items.reduce((sum,g) => sum + g.invitedCount,0);
        const expected = items.reduce((sum,g) => sum + g.expectedCount,0);
        return (
          <Box key={groupId}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.1, px: .5 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Box className="category-dot" sx={{ bgcolor: categories.find((c) => c.id === groupId)?.color ?? 'secondary.main' }} />
                <Typography variant="h6">{categoryNames.get(groupId) ?? groupId}</Typography><Chip size="small" variant="outlined" label={items.length} />
              </Stack>
              <Typography variant="caption" color="text.secondary">{party} people · {invited} invited · {expected} expected</Typography>
            </Stack>
            <Stack spacing={1}>
              {items.map((guest) => (
                <Paper key={guest.id} sx={{ ...cardSx, px: { xs: 1.5, sm: 2 }, py: 1.6, borderRadius: 3 }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.1} alignItems={{ xs: 'stretch', sm: 'center' }}>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap><Typography fontWeight={700}>{guest.name}</Typography><Chip size="small" label={statusLabel[guest.status]} color={statusColor(guest.status)} variant={guest.status === 'not_invited' ? 'outlined' : 'filled'} />{guest.listLabel && <Chip size="small" variant="outlined" color="secondary" label={labelNames.get(guest.listLabel) ?? guest.listLabel} />}</Stack>
                      <Stack direction="row" spacing={1.6} flexWrap="wrap" useFlexGap sx={{ mt: .6 }}>
                        <Typography variant="caption" color="text.secondary"><GroupsOutlined sx={{ fontSize: 13, verticalAlign: 'middle', mr: .3 }} />{guest.partySize} in party</Typography>
                        <Typography variant="caption" color="text.secondary">{guest.invitedCount} invited</Typography>
                        <Typography variant="caption" color="text.secondary">{guest.expectedCount} expected</Typography>
                        {guest.phone && <Typography variant="caption" color="text.secondary">{guest.phone}</Typography>}
                      </Stack>
                      {guest.notes && <Typography variant="body2" color="text.secondary" sx={{ mt: .8 }}>{guest.notes}</Typography>}
                    </Box>
                    <Stack direction="row" spacing={.4} alignItems="center" justifyContent="flex-end">
                      {guest.status === 'not_invited' ? <Tooltip title="Mark as invited"><Button size="small" color="primary" variant="outlined" startIcon={<Check />} onClick={() => void onQuickToggle(guest)}>Invite</Button></Tooltip>
                        : guest.status === 'invited' ? <Tooltip title="Mark as not invited"><IconButton size="small" onClick={() => void onQuickToggle(guest)}><UndoOutlined fontSize="small" /></IconButton></Tooltip> : null}
                      <Tooltip title="Edit guest"><IconButton aria-label={`Edit ${guest.name}`} size="small" onClick={() => openEdit(guest)}><EditOutlined fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Delete guest"><IconButton aria-label={`Delete ${guest.name}`} size="small" color="inherit" onClick={() => { if (window.confirm(`Delete ${guest.name} from the guest list?`)) void onDelete(guest); }}><DeleteOutline fontSize="small" /></IconButton></Tooltip>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Box>
        );
      })}
      <GuestDialog open={dialogOpen} guest={editing} guests={guests} categories={categories} listLabels={listLabels} onClose={() => setDialogOpen(false)} onSave={onSave} onAddCategory={onAddCategory} onAddListLabel={onAddListLabel} />
    </Stack>
  );
}