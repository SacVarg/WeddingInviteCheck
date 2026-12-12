import { useEffect, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, IconButton, InputLabel, MenuItem, Select, Stack, TextField, Typography } from '@mui/material';
import { Add, Close } from '@mui/icons-material';
import type { Guest, GuestCategory, GuestInput, GuestStatus } from '../types';
interface Props {
  open: boolean; guest?: Guest | null; categories: GuestCategory[]; addedBy: string;
  onClose: () => void; onSave: (guest: GuestInput, existing?: Guest) => Promise<void>;
  onAddCategory: (name: string) => Promise<void>;
}
export function GuestDialog({ open, guest, categories, addedBy, onClose, onSave, onAddCategory }: Props) {
  const [name, setName] = useState(''); const [category, setCategory] = useState('');
  const [status, setStatus] = useState<GuestStatus>('not_invited');
  const [partySize, setPartySize] = useState(1); const [invitedCount, setInvitedCount] = useState(0);
  const [expectedCount, setExpectedCount] = useState(0); const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState(''); const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    setName(guest?.name ?? ''); setCategory(guest?.category ?? categories[0]?.id ?? '');
    setStatus(guest?.status ?? 'not_invited'); setPartySize(guest?.partySize ?? 1);
    setInvitedCount(guest?.invitedCount ?? 0); setExpectedCount(guest?.expectedCount ?? 0);
    setPhone(guest?.phone ?? ''); setNotes(guest?.notes ?? '');
    setNewCategory(''); setError('');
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
  const submit = async () => {
    if (!name.trim()) { setError('Add a name for this guest or household.'); return; }
    if (!category) { setError('Choose a category first.'); return; }
    setSaving(true); setError('');
    const size = Math.max(1, Math.floor(Number(partySize) || 1));
    try {
      await onSave({
        name: name.trim(), category, status, partySize: size,
        invitedCount: Math.min(size, Math.max(0, Math.floor(Number(invitedCount) || 0))),
        expectedCount: Math.min(size, Math.max(0, Math.floor(Number(expectedCount) || 0))),
        phone, notes, addedBy: guest?.addedBy ?? addedBy,
      }, guest ?? undefined);
      onClose();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save this guest.'); }
    finally { setSaving(false); }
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
          <TextField label="Guest or household name" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="e.g. The Thomas family" />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <FormControl fullWidth size="small"><InputLabel>Category</InputLabel><Select value={category} label="Category" onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}</Select></FormControl>
            <FormControl fullWidth size="small"><InputLabel>Invitation status</InputLabel><Select value={status} label="Invitation status" onChange={(e) => setStatus(e.target.value as GuestStatus)}><MenuItem value="not_invited">Not invited</MenuItem><MenuItem value="invited">Invited</MenuItem><MenuItem value="confirmed">Confirmed</MenuItem><MenuItem value="declined">Declined</MenuItem></Select></FormControl>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField label="Add a category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void addCategory(); } }} />
            <Button aria-label="Add category" variant="outlined" onClick={() => void addCategory()} disabled={!newCategory.trim() || saving} sx={{ minWidth: 48, px: 1 }}><Add /></Button>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField type="number" label="Party size" value={partySize} onChange={(e) => setPartySize(Math.max(1, Number(e.target.value)))} inputProps={{ min: 1, step: 1 }} />
            <TextField type="number" label="People invited" value={invitedCount} onChange={(e) => setInvitedCount(Math.max(0, Number(e.target.value)))} inputProps={{ min: 0, step: 1 }} />
            <TextField type="number" label="Expected attendees" value={expectedCount} onChange={(e) => setExpectedCount(Math.max(0, Number(e.target.value)))} inputProps={{ min: 0, step: 1 }} />
          </Stack>
          <TextField label="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Contact number" />
          <TextField label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} multiline minRows={2} placeholder="Dietary notes, family connection, reminders…" />
          <Typography variant="caption" color="text.secondary">Added by {guest?.addedBy ?? addedBy}. You can update the people counts at any time.</Typography>
          {error && <Typography variant="body2" color="error.main">{error}</Typography>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button variant="contained" onClick={() => void submit()} disabled={saving}>{saving ? 'Saving…' : guest ? 'Save changes' : 'Add guest'}</Button>
      </DialogActions>
    </Dialog>
  );
}