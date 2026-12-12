import { useEffect, useState } from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, IconButton, InputAdornment, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowForward, ContentCopy, IosShare, LockOutlined, StarsRounded, Visibility, VisibilityOff } from '@mui/icons-material';
import { cardSx } from '../theme/createAppTheme';
interface Props {
  configured: boolean; error?: string | null;
  onCreate: (pin:string,title:string,remember:boolean) => Promise<string>;
  onJoin: (pin:string,remember:boolean) => Promise<string>;
  onEnter: (spaceId:string,remember:boolean) => void;
}
const isValidPin = (pin:string) => /^\d{6}$/.test(pin) && !/^([0-9])\1{5}$/.test(pin) && !['123456','654321','000000'].includes(pin);
export function LandingPage({ configured, error, onCreate, onJoin, onEnter }:Props) {
  const [title,setTitle] = useState('Merin & Gheevar');
  const [createPin,setCreatePin] = useState('');
  const [confirmPin,setConfirmPin] = useState('');
  const [joinPin,setJoinPin] = useState('');
  const [createdPin,setCreatedPin] = useState('');
  const [createdId,setCreatedId] = useState('');
  const [remember,setRemember] = useState(true);
  const [showPin,setShowPin] = useState(false);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [wrongAttempts,setWrongAttempts] = useState(0);
  const [blockedUntil,setBlockedUntil] = useState(0);
  const [now,setNow] = useState(Date.now());
  const coolingDown = blockedUntil > now;
  useEffect(() => { if (!blockedUntil) return; const timer=window.setInterval(()=>setNow(Date.now()),250); return ()=>window.clearInterval(timer); },[blockedUntil]);
  const pinFieldSx = { '& .MuiInputBase-input': { fontSize: 30, fontWeight: 700, letterSpacing: 9, textAlign: 'center', py: 1.6, fontVariantNumeric: 'tabular-nums' }, '& .MuiInputBase-root': { minHeight: 72, borderRadius: 3 } };
  const visibilityAdornment = <InputAdornment position="end"><IconButton aria-label={showPin?'Hide PIN':'Show PIN'} onClick={()=>setShowPin(v=>!v)} edge="end" size="large">{showPin?<VisibilityOff/>:<Visibility/>}</IconButton></InputAdornment>;
  const createSpace = async () => {
    if (!isValidPin(createPin)) { setNotice('Choose a six-digit PIN that is not all the same number or an easy sequence.'); return; }
    if (createPin !== confirmPin) { setNotice('Those PINs do not match. Please enter them again.'); return; }
    setBusy(true); setNotice('');
    try { const id=await onCreate(createPin,title.trim() || 'Merin & Gheevar',remember); setCreatedPin(createPin); setCreatedId(id); }
    catch (e) { setNotice(e instanceof Error ? e.message : 'We could not create your wedding space. Please try again.'); }
    finally { setBusy(false); }
  };
  const joinSpace = async (value=joinPin) => {
    const pin=value.replace(/\D/g,'');
    if (pin.length !== 6 || busy || coolingDown) return;
    setBusy(true); setNotice('');
    try { const id=await onJoin(pin,remember); setWrongAttempts(0); onEnter(id,remember); }
    catch (e) {
      const next=wrongAttempts+1; setWrongAttempts(next);
      if(next>=5){setBlockedUntil(Date.now()+30000);setWrongAttempts(0);setNotice('Too many tries. Please wait 30 seconds, then try again.');}
      else setNotice(e instanceof Error ? e.message : 'That PIN was not recognised. Please check the six numbers and try again.');
    } finally { setBusy(false); }
  };
  const share = async () => {
    const text = `Join the Merin & Gheevar wedding guest list with this six-digit PIN: ${createdPin}. Share this PIN with your family.`;
    if (navigator.share) { try { await navigator.share({ title: title || 'Wedding guest list', text }); } catch { /* dismissed */ } }
    else { try { await navigator.clipboard.writeText(text); setNotice('PIN copied. You can now share it with your family.'); } catch { setNotice('Copy is not available in this browser.'); } }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(createdPin); setNotice('PIN copied.'); } catch { setNotice('Copy is not available in this browser.'); } };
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
        {!createdPin ? <Stack spacing={1.8}>
          <Box><Typography variant="h5" sx={{mb:.5}}>Create a wedding space</Typography><Typography variant="body2" color="text.secondary">Start a shared list and invite your family to help.</Typography></Box>
          <TextField label="Wedding title" value={title} onChange={(e)=>setTitle(e.target.value)} />
          <TextField label="Choose a 6-digit PIN" value={createPin} onChange={e=>setCreatePin(e.target.value.replace(/\D/g,'').slice(0,6))} type={showPin?'text':'password'} inputProps={{inputMode:'numeric',pattern:'[0-9]*',maxLength:6}} InputProps={{endAdornment:visibilityAdornment}} sx={pinFieldSx} />
          <TextField label="Enter the PIN again" value={confirmPin} onChange={e=>setConfirmPin(e.target.value.replace(/\D/g,'').slice(0,6))} type={showPin?'text':'password'} inputProps={{inputMode:'numeric',pattern:'[0-9]*',maxLength:6}} sx={pinFieldSx} />
          <Typography variant="body2" color="text.secondary">Share this PIN with your family.</Typography>
          <FormControlLabel control={<Checkbox checked={remember} onChange={e=>setRemember(e.target.checked)} size="large"/>} label="Remember me on this device" />
          <Button variant="contained" size="large" sx={{minHeight:56,fontSize:16}} endIcon={<ArrowForward />} onClick={()=>void createSpace()} disabled={!configured || busy || createPin.length!==6 || confirmPin.length!==6}>Create wedding space</Button>
        </Stack> : <Stack spacing={1.8}>
          <Box><Typography variant="h5" sx={{mb:.5}}>Your space is ready</Typography><Typography variant="body2" color="text.secondary">Share this PIN with your family.</Typography></Box>
          <Paper variant="outlined" sx={{p:1.8,bgcolor:'action.hover',textAlign:'center',borderRadius:3}}><Typography className="family-code">{createdPin}</Typography></Paper>
          <Stack direction="row" spacing={1}><Button variant="outlined" fullWidth startIcon={<ContentCopy />} onClick={()=>void copy()}>Copy PIN</Button><Button variant="outlined" fullWidth startIcon={<IosShare />} onClick={()=>void share()}>Share PIN</Button></Stack>
          <Button variant="contained" sx={{minHeight:56}} endIcon={<ArrowForward />} onClick={()=>onEnter(createdId,remember)}>Enter wedding space</Button>
        </Stack>}
      </Paper>
      <Paper sx={{ ...cardSx,p:{xs:2.3,sm:3},borderRadius:4 }}>
        <Box className="option-number">02 <span>YOU’VE BEEN INVITED</span></Box>
        <Stack spacing={1.8}>
          <Box><Typography variant="h5" sx={{mb:.5}}>Join with PIN</Typography><Typography variant="body2" color="text.secondary">Enter the six numbers your family shared with you.</Typography></Box>
          <TextField label="6-digit PIN" placeholder="• • • • • •" value={joinPin} onChange={e=>{const value=e.target.value.replace(/\D/g,'').slice(0,6);setJoinPin(value);if(value.length===6)void joinSpace(value);}} type={showPin?'text':'password'} inputProps={{inputMode:'numeric',pattern:'[0-9]*',maxLength:6,autoComplete:'one-time-code'}} InputProps={{endAdornment:visibilityAdornment}} sx={pinFieldSx} />
          <FormControlLabel control={<Checkbox checked={remember} onChange={e=>setRemember(e.target.checked)} size="large"/>} label="Remember me on this device" />
          <Button variant="outlined" size="large" sx={{minHeight:56,fontSize:16}} endIcon={<ArrowForward />} onClick={()=>void joinSpace()} disabled={!configured || busy || joinPin.length!==6 || coolingDown}>Join wedding space</Button>
          {coolingDown&&<Typography color="error" variant="body2">Please wait {Math.ceil((blockedUntil-now)/1000)} seconds before trying again.</Typography>}
        </Stack>
      </Paper>
    </Box>
    {notice && <Alert severity="info" sx={{maxWidth:850,mx:'auto',mt:2,borderRadius:3,fontSize:15}}>{notice}</Alert>}
    <Stack direction="row" justifyContent="center" alignItems="center" spacing={.8} sx={{mt:3,mb:1}}>
      <LockOutlined sx={{fontSize:18,color:'text.secondary'}}/><Typography variant="body2" color="text.secondary">Only people with your family PIN can open this list.</Typography>
    </Stack>
    <Typography variant="caption" color="text.secondary" textAlign="center" display="block">Made with love for the days worth remembering <StarsRounded sx={{fontSize:12,verticalAlign:'middle',color:'secondary.main'}} /></Typography>
  </Box>;
}