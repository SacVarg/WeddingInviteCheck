import { useEffect, useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Snackbar, Tab, Tabs, TextField, Typography, CssBaseline, ThemeProvider } from '@mui/material';
import { DashboardOutlined, GroupsOutlined, SettingsOutlined } from '@mui/icons-material';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useWeddingData } from './hooks/useWeddingData';
import { isFirebaseConfigured } from './services/firebase';
import { createWedding, deleteGuest, deriveWeddingId, familySpaceExists, saveCategory, saveGuest, weddingExists } from './services/weddingService';
import { downloadGuestCsv } from './services/exportCsv';
import { createAppTheme, cardSx } from './theme/createAppTheme';
import { AppHeader } from './components/AppHeader';
import { Dashboard } from './components/Dashboard';
import { GuestList } from './components/GuestList';
import { LoadingScreen } from './components/LoadingScreen';
import { SettingsPanel } from './components/SettingsPanel';
import { LandingPage } from './pages/LandingPage';
import type { Guest, GuestInput } from './types';
import './styles.css';

const CODE_KEY = 'merin-gheevar-wedding-space-id';
const NAME_KEY = 'merin-gheevar-display-name';
const MODE_KEY = 'merin-gheevar-color-mode';
function readStorage(key:string):string { try{return localStorage.getItem(key)??'';}catch{return '';} }
function writeStorage(key:string,value:string):void { try{localStorage.setItem(key,value);}catch{/* Private browsing may disable storage. */} }
function removeStorage(key:string):void { try{localStorage.removeItem(key);}catch{/* Private browsing may disable storage. */} }

function NameDialog({open,onSave}:{open:boolean;onSave:(name:string)=>void}) {
  const [name,setName]=useState('');
  return <Dialog open={open} fullWidth maxWidth="xs" PaperProps={{sx:{borderRadius:4}}}>
    <DialogTitle><Typography variant="overline" color="secondary.main" letterSpacing={1.5}>ONE LITTLE THING</Typography><Typography variant="h5">What should we call you?</Typography></DialogTitle>
    <DialogContent>
      <Typography color="text.secondary" variant="body2" sx={{mb:2}}>Your name appears next to the guests you add or update. It’s just a family label — no account needed.</Typography>
      <TextField autoFocus label="Your name" placeholder="e.g. Bride, Sister, Mom" value={name} onChange={(e)=>setName(e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter'&&name.trim())onSave(name.trim());}} />
    </DialogContent>
    <DialogActions sx={{p:2.5,pt:0}}><Button variant="contained" disabled={!name.trim()} onClick={()=>onSave(name.trim())}>Continue</Button></DialogActions>
  </Dialog>;
}

function LandingRoute({onCreate,onEnter,setupExists}:{onCreate:(pin:string,title:string,remember:boolean)=>Promise<string>;onEnter:(spaceId:string,remember:boolean)=>void;setupExists:boolean}) {
  const navigate=useNavigate();
  const join=async(pin:string,_remember:boolean)=>{
    const id=await deriveWeddingId(pin);
    const found=await weddingExists(id);
    if(!found)throw new Error('We could not find a wedding space with that PIN. Check the six numbers and try again.');
    return id;
  };
  return <LandingPage configured={isFirebaseConfigured} setupExists={setupExists} onCreate={onCreate} onJoin={join}
    onEnter={(spaceId,remember)=>{onEnter(spaceId,remember);navigate('/space');}} />;
}

function WorkspaceRoute({code,name,setName,mode,toggleMode,leave}:{
  code:string;name:string;setName:(name:string)=>void;mode:'light'|'dark';toggleMode:()=>void;leave:()=>void;
}) {
  const data=useWeddingData(code);
  const [tab,setTab]=useState(0); const [snackbar,setSnackbar]=useState('');
  const [nameDialogOpen,setNameDialogOpen]=useState(!name);
  const {guests,categories,title,loading,error}=data;
  const exportCsv=()=>downloadGuestCsv(guests,categories,title);
  const updateGuest=async(guest:GuestInput,existing?:Guest)=>{
    await saveGuest(code,guest,existing,name);
    setSnackbar(existing?'Guest details updated.':'Guest added to your shared list.');
  };
  const removeGuest=async(guest:Guest)=>{
    await deleteGuest(code,guest.id);setSnackbar(`${guest.name} removed from the list.`);
  };
  const addCategory=async(categoryName:string)=>{
    await saveCategory(code,categoryName);setSnackbar('Category added. Everyone can use it now.');
  };
  const quickToggle=async(guest:Guest)=>{
    const inviting=guest.status==='not_invited';
    await saveGuest(code,{
      name:guest.name,category:guest.category,status:inviting?'invited':'not_invited',
      partySize:guest.partySize,invitedCount:inviting?(guest.invitedCount||guest.partySize):0,
      expectedCount:guest.expectedCount,phone:guest.phone,notes:guest.notes,addedBy:guest.addedBy,
    },guest,name);
    setSnackbar(inviting?`${guest.name} marked as invited.`:`${guest.name} marked as not invited.`);
  };
  const saveName=(value:string)=>{
    writeStorage(NAME_KEY,value);setName(value);setNameDialogOpen(false);setSnackbar(`Welcome, ${value}.`);
  };
  if(!code)return <Navigate to="/" replace />;
  return <Box className="workspace-wrap">
    <AppHeader title={title} name={name||'Family'} mode={mode} onModeToggle={toggleMode} onLeave={leave} onExport={exportCsv} onSettings={()=>setTab(2)} />
    <Box className="workspace-content">
      <Box sx={{borderBottom:1,borderColor:'divider',mb:2.8}}>
        <Tabs value={tab} onChange={(_event,value:number)=>setTab(value)} variant="scrollable" allowScrollButtonsMobile>
          <Tab icon={<DashboardOutlined fontSize="small"/>} iconPosition="start" label="Overview"/>
          <Tab icon={<GroupsOutlined fontSize="small"/>} iconPosition="start" label="Guest list"/>
          <Tab icon={<SettingsOutlined fontSize="small"/>} iconPosition="start" label="Settings"/>
        </Tabs>
      </Box>
      {loading?<LoadingScreen label="Bringing your family’s guest list together…"/>:error?<Alert severity="error" sx={{borderRadius:3}}>{error}</Alert>:<>
        {tab===0&&<Dashboard guests={guests} categories={categories}/>}
        {tab===1&&<GuestList guests={guests} categories={categories} editorName={name} onSave={updateGuest} onDelete={removeGuest} onAddCategory={addCategory} onQuickToggle={quickToggle}/>}
        {tab===2&&<SettingsPanel name={name} categories={categories} onNameChange={saveName} onAddCategory={addCategory} onExport={exportCsv} onLeave={leave}/>}
      </>}
    </Box>
    <Box className="workspace-footer"><span>✦</span> Made with love, for Merin & Gheevar <span>✦</span></Box>
    <NameDialog open={nameDialogOpen} onSave={saveName}/>
    <Snackbar open={Boolean(snackbar)} autoHideDuration={2800} onClose={()=>setSnackbar('')} anchorOrigin={{vertical:'bottom',horizontal:'center'}} message={snackbar}/>
  </Box>;
}

function AuthError({message}:{message:string}) {
  return <Box className="landing-wrap"><Paper sx={{...cardSx,maxWidth:560,mx:'auto',p:3.5,textAlign:'center'}}>
    <Typography variant="h4" sx={{mb:1}}>A small setup step</Typography>
    <Alert severity="error" sx={{textAlign:'left',mb:2}}>{message}</Alert>
    <Typography variant="body2" color="text.secondary">In Firebase Console, open Authentication → Sign-in method and enable Anonymous sign-in. Check that this app’s Firebase configuration is correct.</Typography>
  </Paper></Box>;
}

function AppRoutes({mode,toggleMode}:{mode:'light'|'dark';toggleMode:()=>void}) {
  const navigate=useNavigate(); const {ready,error}=useAuth();
  const [code,setCode]=useState(()=>readStorage(CODE_KEY));
  const [setupExists,setSetupExists]=useState<boolean|null>(null);
  useEffect(()=>{let active=true;if(!ready||!isFirebaseConfigured)return;familySpaceExists().then(exists=>{if(active)setSetupExists(exists);}).catch(()=>{if(active)setSetupExists(false);});return()=>{active=false;};},[ready]);
  const [name,setName]=useState(()=>readStorage(NAME_KEY));
  const enter=(value:string,remember:boolean)=>{if(remember)writeStorage(CODE_KEY,value);else removeStorage(CODE_KEY);setCode(value);};
  const leave=()=>{removeStorage(CODE_KEY);setCode('');navigate('/');};
  const create=async(pin:string,title:string,_remember:boolean)=>{
    const id=await deriveWeddingId(pin);
    await createWedding(id,title);
    return id;
  };
  if(!ready)return <LoadingScreen/>;
  if(error)return <AuthError message={error}/>;
  if(isFirebaseConfigured && setupExists===null && !code)return <LoadingScreen label="Checking your family space…"/>;
  return <Routes>
    <Route path="/" element={code&&isFirebaseConfigured?<Navigate to="/space" replace/>:<LandingRoute onCreate={create} onEnter={enter} setupExists={setupExists===true}/>}/>
    <Route path="/space" element={code?<WorkspaceRoute code={code} name={name} setName={setName} mode={mode} toggleMode={toggleMode} leave={leave}/>:<Navigate to="/" replace/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}

export default function App() {
  const [mode,setMode]=useState<'light'|'dark'>(()=>readStorage(MODE_KEY)==='dark'?'dark':'light');
  const theme=createAppTheme(mode);
  const toggleMode=()=>setMode((current)=>{
    const next=current==='light'?'dark':'light';writeStorage(MODE_KEY,next);return next;
  });
  return <ThemeProvider theme={theme}><CssBaseline/><HashRouter><AppRoutes mode={mode} toggleMode={toggleMode}/></HashRouter></ThemeProvider>;
}