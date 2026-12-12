import { useState } from 'react';
import { Button, Divider, Paper, Stack, TextField, Typography } from '@mui/material';
import { ContentCopy, IosShare, Logout, Add } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
import type { GuestCategory } from '../types';
interface Props {
  name: string; code: string; categories: GuestCategory[];
  onNameChange: (name:string) => void; onAddCategory: (name:string) => Promise<void>;
  onExport: () => void; onLeave: () => void;
}
export function SettingsPanel({ name, code, categories, onNameChange, onAddCategory, onExport, onLeave }: Props) {
  const [displayName, setDisplayName] = useState(name);
  const [categoryName, setCategoryName] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const copyCode = async () => {
    try { await navigator.clipboard.writeText(code); setNotice('Family code copied.'); }
    catch { setNotice('Copy is not available in this browser.'); }
  };
  const shareCode = async () => {
    const data = { title: 'Our wedding guest list', text: `Join our shared wedding space with this family code: ${code}` };
    if (navigator.share) { try { await navigator.share(data); } catch { /* dismissed */ } }
    else await copyCode();
  };
  const saveName = () => { if (displayName.trim()) { onNameChange(displayName.trim()); setNotice('Your name has been updated.'); } };
  const addCategory = async () => {
    if (!categoryName.trim()) return;
    setSaving(true);
    try { await onAddCategory(categoryName); setCategoryName(''); setNotice('Category added to your shared list.'); }
    catch (e) { setNotice(e instanceof Error ? e.message : 'Could not add category.'); }
    finally { setSaving(false); }
  };
  return <Stack spacing={2.5}>
    <Stack spacing={.3}><Typography variant="overline" color="secondary.main" letterSpacing={1.5}>MAKE IT YOURS</Typography><Typography variant="h4">Space settings</Typography><Typography variant="body2" color="text.secondary">A few small details for your family’s shared space.</Typography></Stack>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 } }}>
      <Typography variant="h6" sx={{ mb: .5 }}>Your details</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>This name appears beside the guests and changes you add.</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}><TextField label="Your name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} /><Button variant="outlined" onClick={saveName} disabled={!displayName.trim() || displayName.trim() === name}>Save name</Button></Stack>
    </Paper>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 } }}>
      <Typography variant="h6" sx={{ mb: .5 }}>Shared family code</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Anyone with this code can view and edit the same guest list.</Typography>
      <Paper variant="outlined" sx={{ p: 1.8, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center', mb: 1.5 }}><Typography sx={{ fontFamily: 'monospace', fontSize: { xs: 17, sm: 21 }, fontWeight: 700, letterSpacing: { xs: 1.2, sm: 2.2 }, overflowWrap: 'anywhere' }}>{code}</Typography></Paper>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}><Button startIcon={<ContentCopy />} variant="outlined" onClick={() => void copyCode()} fullWidth>Copy code</Button><Button startIcon={<IosShare />} variant="outlined" onClick={() => void shareCode()} fullWidth>Share code</Button></Stack>
    </Paper>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 } }}>
      <Typography variant="h6" sx={{ mb: .5 }}>Guest categories</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>Add categories that make sense for your family. Everyone sees the same choices.</Typography>
      <Stack direction="row" flexWrap="wrap" useFlexGap spacing={.8} sx={{ mb: 2 }}>{categories.map((c) => <Typography key={c.id} variant="caption" className="category-pill"><span style={{ background: c.color }} />{c.name}</Typography>)}</Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}><TextField label="New category name" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void addCategory(); } }} /><Button startIcon={<Add />} variant="outlined" onClick={() => void addCategory()} disabled={!categoryName.trim() || saving}>Add category</Button></Stack>
    </Paper>
    <Paper sx={{ ...cardSx, p: { xs: 2, sm: 2.7 } }}>
      <Typography variant="h6" sx={{ mb: .5 }}>Your list, your copy</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>Download a spreadsheet-friendly copy of the complete guest list.</Typography>
      <Button variant="outlined" onClick={onExport}>Export guest list to CSV</Button><Divider sx={{ my: 2.3 }} />
      <Typography variant="h6" sx={{ mb: .5 }}>Leaving this space?</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.8 }}>This only clears the saved code on this device. It does not delete your shared wedding list.</Typography>
      <Button color="inherit" variant="outlined" startIcon={<Logout />} onClick={onLeave}>Leave wedding space</Button>
    </Paper>
    {notice && <Typography variant="body2" color="text.secondary" role="status">{notice}</Typography>}
  </Stack>;
}