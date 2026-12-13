import { useState } from 'react';
import { Button, Divider, Paper, Stack, TextField, Typography } from '@mui/material';
import { Logout, Add } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
import type { GuestCategory, GuestListLabel } from '../types';
interface Props {
  categories: GuestCategory[]; listLabels: GuestListLabel[];
  onAddCategory: (name:string) => Promise<void>; onAddListLabel: (name:string) => Promise<void>;
  onExport: () => void; onLeave: () => void;
}
export function SettingsPanel({ categories, listLabels, onAddCategory, onAddListLabel, onExport, onLeave }: Props) {
  const [categoryName, setCategoryName] = useState('');
  const [labelName, setLabelName] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const addCategory = async () => {
    if (!categoryName.trim()) return;
    setSaving(true);
    try { await onAddCategory(categoryName); setCategoryName(''); setNotice('Guest category added.'); }
    catch (e) { setNotice(e instanceof Error ? e.message : 'Could not add category.'); }
    finally { setSaving(false); }
  };
  const addLabel = async () => {
    if (!labelName.trim()) return;
    setSaving(true);
    try { await onAddListLabel(labelName); setLabelName(''); setNotice('Custom list label added.'); }
    catch (e) { setNotice(e instanceof Error ? e.message : 'Could not add label.'); }
    finally { setSaving(false); }
  };
  return <Stack spacing={2.5}>
    <Stack spacing={.3}><Typography variant="overline" color="secondary.main" letterSpacing={1.5}>MAKE IT YOURS</Typography><Typography variant="h4">Space settings</Typography><Typography variant="body2" color="text.secondary">Manage shared categories and optional labels for your family’s guest list.</Typography></Stack>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 } }}>
      <Typography variant="h6" sx={{ mb: .5 }}>Guest categories</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>These organise guests into groups such as relatives, neighbours or colleagues.</Typography>
      <Stack direction="row" flexWrap="wrap" useFlexGap spacing={.8} sx={{ mb: 2 }}>{categories.map((c) => <Typography key={c.id} variant="caption" className="category-pill"><span style={{ background: c.color }} />{c.name}</Typography>)}</Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}><TextField label="New guest category" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void addCategory(); } }} /><Button startIcon={<Add />} variant="outlined" onClick={() => void addCategory()} disabled={!categoryName.trim() || saving}>Add category</Button></Stack>
    </Paper>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 } }}>
      <Typography variant="h6" sx={{ mb: .5 }}>Optional list labels</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>Create your own labels, such as “Bride’s list”, “Dad’s guests” or “Office friends”. These labels are optional and never restrict who can edit a guest.</Typography>
      <Stack direction="row" flexWrap="wrap" useFlexGap spacing={.8} sx={{ mb: 2 }}>{listLabels.length ? listLabels.map((label) => <Typography key={label.id} variant="caption" className="category-pill">{label.name}</Typography>) : <Typography variant="caption" color="text.secondary">No custom labels yet.</Typography>}</Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}><TextField label="New custom label" value={labelName} onChange={(e) => setLabelName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void addLabel(); } }} /><Button startIcon={<Add />} variant="outlined" onClick={() => void addLabel()} disabled={!labelName.trim() || saving}>Add label</Button></Stack>
    </Paper>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 } }}>
      <Typography variant="h6" sx={{ mb: .5 }}>Your list, your copy</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>Download a spreadsheet-friendly copy of the complete guest list.</Typography>
      <Button variant="outlined" onClick={onExport}>Export guest list to CSV</Button><Divider sx={{ my: 2.3 }} />
      <Typography variant="h6" sx={{ mb: .5 }}>Leaving this space?</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>This only clears the saved access on this device. It does not delete your shared wedding list.</Typography>
      <Button color="inherit" variant="outlined" startIcon={<Logout />} onClick={onLeave}>Leave wedding space</Button>
    </Paper>
    {notice && <Typography variant="body2" color="text.secondary" role="status">{notice}</Typography>}
  </Stack>;
}