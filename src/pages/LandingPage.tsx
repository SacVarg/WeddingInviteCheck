import { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowForward, ContentCopy, IosShare, LockOutlined, StarsRounded } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
interface Props {
  configured: boolean; error?: string | null;
  onCreate: (code:string,title:string) => Promise<void>; onJoin: (code:string) => Promise<void>; onEnter: (code:string) => void;
}
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateFamilyCode(): string {
  const bytes = new Uint8Array(16); window.crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return token.match(/.{1,4}/g)?.join('-') ?? token;
}
function normalizeCode(value:string):string { return value.toUpperCase().replace(/[^A-Z0-9-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,''); }
export function LandingPage({ configured, error, onCreate, onJoin, onEnter }:Props) {
  const [title,setTitle] = useState('Merin & Gheevar');
  const [joinCode,setJoinCode] = useState('');
  const [createdCode,setCreatedCode] = useState('');
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const createSpace = async () => {
    setBusy(true); setNotice(''); const code = generateFamilyCode();
    try { await onCreate(code,title.trim() || 'Merin & Gheevar'); setCreatedCode(code); }
    catch (e) { setNotice(e instanceof Error ? e.message : 'Could not create your wedding space.'); }
    finally { setBusy(false); }
  };
  const joinSpace = async () => {
    const code = normalizeCode(joinCode);
    if (!code) { setNotice('Enter the family code to continue.'); return; }
    setBusy(true); setNotice('');
    try { await onJoin(code); } catch (e) { setNotice(e instanceof Error ? e.message : 'We could not find that wedding space.'); }
    finally { setBusy(false); }
  };
  const share = async () => {
    const text = `Join our wedding guest list with this family code: ${createdCode}`;
    if (navigator.share) { try { await navigator.share({ title: title || 'Wedding guest list', text }); } catch { /* dismissed */ } }
    else { try { await navigator.clipboard.writeText(text); setNotice('Code copied so you can share it.'); } catch { setNotice('Copy is not available in this browser.'); } }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(createdCode); setNotice('Family code copied.'); } catch { setNotice('Copy is not available in this browser.'); } };
  return <Box className="landing-wrap">
    <Box className="landing-topline"><span>✳</span> A SHARED SPACE FOR YOUR CELEBRATION</Box>
    <Box className="landing-hero">
      <Box className="hero-ornament">✿</Box><Typography className="hero-eyebrow">WITH LOVE, FROM OUR FAMILIES</Typography>
      <Typography variant="h1" className="hero-title">Merin <i>&</i> Gheevar</Typography>
      <Typography className="hero-subtitle">Every name tells a story.<br />Let’s make sure no one is missed.</Typography><Box className="hero-rule"><span>✦</span></Box>
    </Box>
    {!configured && <Alert severity="warning" sx={{ mb:2,borderRadius:3 }}>Firebase needs to be connected before the family can share a list. Add the six environment values described in the README, then rebuild the site.</Alert>}
    {error && <Alert severity="error" sx={{ mb:2,borderRadius:3 }}>{error}</Alert>}
    <Box sx={{ display:'grid',gridTemplateColumns:{xs:'1fr',md:'1fr 1fr'},gap:1.8,maxWidth:850,mx:'auto' }}>
      <Paper sx={{ ...cardSx,p:{xs:2.3,sm:3},borderRadius:4 }}>
        <Box className="option-number">01 <span>START SOMETHING TOGETHER</span></Box>
        {!createdCode ? <Stack spacing={1.8}>
          <Box><Typography variant="h5" sx={{mb:.5}}>Create a wedding space</Typography><Typography variant="body2" color="text.secondary">Start a shared list and invite your family to help.</Typography></Box>
          <TextField label="Wedding title" value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Merin & Gheevar" />
          <Button variant="contained" size="large" endIcon={<ArrowForward />} onClick={()=>void createSpace()} disabled={!configured || busy}>Create wedding space</Button>
        </Stack> : <Stack spacing={1.8}>
          <Box><Typography variant="h5" sx={{mb:.5}}>Your space is ready</Typography><Typography variant="body2" color="text.secondary">Share this code with your family. Keep it somewhere safe.</Typography></Box>
          <Paper variant="outlined" sx={{p:1.8,bgcolor:'action.hover',textAlign:'center',borderRadius:3}}><Typography className="family-code" sx={{overflowWrap:'anywhere'}}>{createdCode}</Typography></Paper>
          <Stack direction="row" spacing={1}><Button variant="outlined" fullWidth startIcon={<ContentCopy />} onClick={()=>void copy()}>Copy</Button><Button variant="outlined" fullWidth startIcon={<IosShare />} onClick={()=>void share()}>Share</Button></Stack>
          <Button variant="contained" endIcon={<ArrowForward />} onClick={()=>onEnter(createdCode)}>Enter wedding space</Button>
        </Stack>}
      </Paper>
      <Paper sx={{ ...cardSx,p:{xs:2.3,sm:3},borderRadius:4 }}>
        <Box className="option-number">02 <span>YOU’VE BEEN INVITED</span></Box>
        <Stack spacing={1.8}>
          <Box><Typography variant="h5" sx={{mb:.5}}>Join with code</Typography><Typography variant="body2" color="text.secondary">Already have a family code? Pick up where everyone else is.</Typography></Box>
          <TextField label="Family code" placeholder="ABCD-EFGH-JKLM-NPQR" value={joinCode} onChange={(e)=>setJoinCode(normalizeCode(e.target.value))} onKeyDown={(e)=>{if(e.key==='Enter')void joinSpace();}} inputProps={{autoCapitalize:'characters',spellCheck:false}} />
          <Button variant="outlined" size="large" endIcon={<ArrowForward />} onClick={()=>void joinSpace()} disabled={!configured || busy || !joinCode.trim()}>Join wedding space</Button>
        </Stack>
      </Paper>
    </Box>
    {notice && <Alert severity="info" sx={{maxWidth:850,mx:'auto',mt:2,borderRadius:3}}>{notice}</Alert>}
    <Stack direction="row" justifyContent="center" alignItems="center" spacing={.8} sx={{mt:3,mb:1}}>
      <LockOutlined sx={{fontSize:15,color:'text.secondary'}}/><Typography variant="caption" color="text.secondary">Private to the people who have your family code</Typography>
    </Stack>
    <Typography variant="caption" color="text.secondary" textAlign="center" display="block">Made with love for the days worth remembering <StarsRounded sx={{fontSize:12,verticalAlign:'middle',color:'secondary.main'}} /></Typography>
  </Box>;
}