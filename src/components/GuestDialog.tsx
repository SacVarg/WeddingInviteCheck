import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, IconButton, InputLabel, MenuItem, Select, Stack, TextField, Typography } from '@mui/material';
import { Add, Close } from '@mui/icons-material';
import type { Guest, GuestCategory, GuestInput, GuestListLabel, GuestStatus } from '../types';
interface Props {
  open: boolean; guest?: Guest | null; guests: Guest[]; categories: GuestCategory[]; listLabels: GuestListLabel[];
  onClose: () => void; onSave: (guest: GuestInput, existing?: Guest) => Promise<void>;
  onAddCategory: (name: string) => Promise<void>; onAddListLabel: (name: string) => Promise<void>;
}
function normaliseName(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = old;
    }
  }
  return row[b.length];
}
function findPossibleDuplicates(name: string, guests: Guest[], editingId?: string): Guest[] {
  const candidate = normaliseName(name);
  if (candidate.length < 3) return [];
  return guests.filter((item) => {
    if (item.id === editingId) return false;
    const existing = normaliseName(item.name);
    if (!existing) return false;
    if (candidate === existing) return true;
    if (Math.min(candidate.length, existing.length) < 5) return false;
    const similarity = 1 - editDistance(candidate, existing) / Math.max(candidate.length, existing.length);
    return similarity >= 0.82;
  }).slice(0, 4);
}
export function GuestDialog({ open, guest, guests, categories, listLabels, onClose, onSave, onAddCategory, onAddListLabel }: Props) {
  const [name, setName] = useState(''); const [category, setCategory] = useState('');
  const [listLabel, setListLabel] = useState('');
  const [status, setStatus] = useState<GuestStatus>('not_invited');
  const [partySize, setPartySize] = useState(1); const [invitedCount, setInvitedCount] = useState(0);
  const [expectedCount, setExpectedCount] = useState(0); const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState(''); const [newCategory, setNewCategory] = useState('');
  const [newListLabel, setNewListLabel] = useState('');
  const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const [duplicateMatches, setDuplicateMatches] = useState<Guest[]>([]);
  const labelNames = useMemo(() => new Map(listLabels.map((label) => [label.id, label.name])), [listLabels]);
  useEffect(() => {
    if (!open) return;
    setName(guest?.name ?? ''); setCategory(guest?.category ?? categories[0]?.id ?? '');
    setListLabel(guest?.listLabel ?? '');
    setStatus(guest?.status ?? 'not_invited'); setPartySize(guest?.partySize ?? 1);
    setInvitedCount(guest?.invitedCount ?? 0); setExpectedCount(guest?.expectedCount ?? 0);
    setPhone(guest?.phone ?? ''); setNotes(guest?.notes ?? '');
    setNewCategory(''); setNewListLabel(''); setError(''); setDuplicateMatches([]);
  }, [open, guest?.id]);
  useEffect(() => { if (open && !category && categories.length) setCategory(categories[0].id); }, [open, category, categories]);
  const addCategory = async () => {
    const clean = newCategory.trim(); if (!clean) return; setSaving(true);
    try {
      await onAddCategory(clean);
      setCategory(clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
      setNewCategory('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not add this category.'); }
    finally { setSaving(false); }
  };
  const addLabel = async () => {
    const clean = newListLabel.trim(); if (!clean) return; setSaving(true);
    try {
      await onAddListLabel(clean);
      setListLabel(clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
      setNewListLabel('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not add this label.'); }
    finally { setSaving(false); }
  };
  const persistGuest = async () => {
    setSaving(true); setError('');
    const size = Math.max(1, Math.floor(Number(partySize) || 1));
    try {
      await onSave({
        name: name.trim(), category, status, partySize: size,
        invitedCount: Math.min(size, Math.max(0, Math.floor(Number(invitedCount) || 0))),
        expectedCount: Math.min(size, Math.max(0, Math.floor(Number(expectedCount) || 0))),
        phone, notes, listLabel,
      }, guest ?? undefined);
      onClose();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save this guest.'); }
    finally { setSaving(false); }
  };
  const submit = async () => {
    if (!name.trim()) { setError('Add a name for this guest or household.'); return; }
    if (!category) { setError('Choose a guest category first.'); return; }
    const matches = findPossibleDuplicates(name, guests, guest?.id);
    if (matches.length) { setDuplicateMatches(matches); setError(''); return; }
    await persistGuest();
  };
  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', pr: 2 }}>
        <Stack sx={{ flex: 1 }} spacing={.3}>
          <Typography variant="overline" color="secondary.main" letterSpacing={1.5}>GUEST DETAILS</Typography>
          <Typography variant="h5">{guest ? 'Edit guest' : 'Add to your list'}</Typography>
        </Stack>
        <IconButton aria-label="Close dialog" onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'divider' }}>
        <Stack spacing={2.1} sx={{ pt: 1 }}>
          <TextField label="Guest or household name" value={name} onChange={(e) => { setName(e.target.value); setDuplicateMatches([]); }} autoFocus placeholder="e.g. The Thomas family" />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <FormControl fullWidth size="small"><InputLabel>Guest category</InputLabel><Select value={category} label="Guest category" onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}</Select></FormControl>
            <FormControl fullWidth size="small"><InputLabel>Invitation status</InputLabel><Select value={status} label="Invitation status" onChange={(e) => setStatus(e.target.value as GuestStatus)}><MenuItem value="not_invited">Not invited</MenuItem><MenuItem value="invited">Invited</MenuItem><MenuItem value="confirmed">Confirmed</MenuItem><MenuItem value="declined">Declined</MenuItem></Select></FormControl>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField fullWidth label="Add a guest category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void addCategory(); } }} />
            <Button aria-label="Add guest category" variant="outlined" onClick={() => void addCategory()} disabled={!newCategory.trim() || saving} sx={{ minWidth: 48, px: 1 }}><Add /></Button>
          </Stack>
          <FormControl fullWidth size="small">
            <InputLabel>List label (optional)</InputLabel>
            <Select value={listLabel} label="List label (optional)" onChange={(e) => setListLabel(e.target.value)}>
              <MenuItem value="">No label</MenuItem>
              {listLabels.map((item) => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}
            </Select>
          </FormControl>
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField fullWidth label="Create a custom list label" value={newListLabel} onChange={(e) => setNewListLabel(e.target.value)} placeholder="e.g. Bride's list, Dad's guests" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void addLabel(); } }} />
            <Button aria-label="Create custom list label" variant="outlined" onClick={() => void addLabel()} disabled={!newListLabel.trim() || saving} sx={{ minWidth: 48, px: 1 }}><Add /></Button>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField type="number" label="Party size" value={partySize} onChange={(e) => setPartySize(Math.max(1, Number(e.target.value)))} inputProps={{ min: 1, step: 1 }} />
            <TextField type="number" label="People invited" value={invitedCount} onChange={(e) => setInvitedCount(Math.max(0, Number(e.target.value)))} inputProps={{ min: 0, step: 1 }} />
            <TextField type="number" label="Expected attendees" value={expectedCount} onChange={(e) => setExpectedCount(Math.max(0, Number(e.target.value)))} inputProps={{ min: 0, step: 1 }} />
          </Stack>
          <TextField label="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Contact number" />
          <TextField label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} multiline minRows={2} placeholder="Dietary notes, family connection, reminders…" />
          {duplicateMatches.length > 0 && <Alert severity="warning">
            <Typography fontWeight={700} sx={{ mb: .5 }}>Possible duplicate{duplicateMatches.length > 1 ? 's' : ''} found</Typography>
            <Typography variant="body2" sx={{ mb: .7 }}>These names are identical or look similar. Check before adding:</Typography>
            {duplicateMatches.map((match) => <Typography key={match.id} variant="body2">• {match.name}{match.phone ? ` · ${match.phone}` : ''}</Typography>)}
            <Typography variant="body2" sx={{ mt: .7 }}>If this is a different person, you can still add it.</Typography>
          </Alert>}
          {error && <Typography variant="body2" color="error.main">{error}</Typography>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
        {duplicateMatches.length > 0
          ? <Button variant="contained" onClick={() => void persistGuest()} disabled={saving}>{saving ? 'Saving…' : 'Add anyway'}</Button>
          : <Button variant="contained" onClick={() => void submit()} disabled={saving}>{saving ? 'Saving…' : guest ? 'Save changes' : 'Add guest'}</Button>}
      </DialogActions>
    </Dialog>
  );
}