import { useState } from 'react';
import { AppBar, Avatar, Box, Button, IconButton, Menu, MenuItem, Stack, Toolbar, Typography } from '@mui/material';
import { DarkModeOutlined, LightModeOutlined, MoreHoriz, Logout, FileDownloadOutlined, SettingsOutlined } from '@mui/icons-material';
interface Props {
  title: string; name: string; code: string; mode: 'light' | 'dark';
  onModeToggle: () => void; onLeave: () => void; onExport: () => void; onSettings: () => void;
}
export function AppHeader({ title, name, code, mode, onModeToggle, onLeave, onExport, onSettings }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);
  return (
    <AppBar position="sticky" elevation={0} color="transparent" className="app-header">
      <Toolbar disableGutters className="header-toolbar">
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
          <Box className="brand-mark">M<span>&</span>G</Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography className="brand-title" noWrap>{title}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap>THE WEDDING GUEST LIST</Typography>
          </Box>
        </Stack>
        <Box sx={{ flex: 1 }} />
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 13 }}>{name.slice(0,1).toUpperCase()}</Avatar>
          <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' }, mr: .5 }}>{name}</Typography>
          <IconButton aria-label="Toggle color mode" onClick={onModeToggle} size="small">{mode === 'light' ? <DarkModeOutlined /> : <LightModeOutlined />}</IconButton>
          <IconButton aria-label="More options" onClick={(event) => setAnchor(event.currentTarget)} size="small"><MoreHoriz /></IconButton>
        </Stack>
      </Toolbar>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
        <MenuItem onClick={() => { close(); onSettings(); }}><SettingsOutlined fontSize="small" sx={{ mr: 1.5 }} />Space settings</MenuItem>
        <MenuItem onClick={() => { close(); onExport(); }}><FileDownloadOutlined fontSize="small" sx={{ mr: 1.5 }} />Export CSV</MenuItem>
        <MenuItem onClick={() => { close(); onLeave(); }}><Logout fontSize="small" sx={{ mr: 1.5 }} />Leave space</MenuItem>
      </Menu>
      <Box className="header-code"><span>SHARED FAMILY CODE</span><strong>{code}</strong><Button onClick={() => void navigator.clipboard?.writeText(code)} size="small">Copy</Button></Box>
    </AppBar>
  );
}