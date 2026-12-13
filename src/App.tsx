import { useEffect, useState } from 'react';
import { Alert, Box, Paper, Snackbar, Tab, Tabs, Typography, CssBaseline, ThemeProvider } from '@mui/material';
import { AssessmentOutlined, DashboardOutlined, GroupsOutlined, SettingsOutlined } from '@mui/icons-material';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useWeddingData } from './hooks/useWeddingData';
import { isFirebaseConfigured } from './services/firebase';
import { createWedding, deleteGuest, deriveWeddingId, familySpaceExists, saveCategory, saveGuest, saveListLabel, weddingExists } from './services/weddingService';
import { downloadGuestCsv } from './services/exportCsv';
import { createAppTheme, cardSx } from './theme/createAppTheme';
import { AppHeader } from './components/AppHeader';
import { Dashboard } from './components/Dashboard';
import { Reports } from './components/Reports';
import { GuestList } from './components/GuestList';
import { LoadingScreen } from './components/LoadingScreen';
import { SettingsPanel } from './components/SettingsPanel';
import { LandingPage } from './pages/LandingPage';
import type { Guest, GuestInput } from './types';
import './styles.css';

const CODE_KEY = 'merin-gheevar-wedding-space-id';
const MODE_KEY = 'merin-gheevar-color-mode';
function readStorage(key:string):string { try{return localStorage.getItem(key)??'';}catch{return '';} }
function writeStorage(key:string,value:string):void { try{localStorage.setItem(key,value);}catch{/* Private browsing may disable storage. */} }
function removeStorage(key:string):void { try{localStorage.removeItem(key);}catch{/* Private browsing may disable storage. */} }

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

function WorkspaceRoute({code,mode,toggleMode,leave}:{code:string;mode:'light'|'dark';toggleMode:()=>void;leave:()=>void}) {
  const data=useWeddingData(code);
  const [tab,setTab]=useState(0); const [snackbar,setSnackbar]=useState('');
  const {guests,categories,listLabels,title,loading,error}=data;
  const exportCsv=()=>downloadGuestCsv(guests,categories,title,listLabels);
  const updateGuest=async(guest:GuestInput,existing?:Guest)=>{
    await saveGuest(code,guest,existing);
    setSnackbar(existing?'Guest details updated.':'Guest added to your shared list.');
  };
  const removeGuest=async(guest:Guest)=>{
    await deleteGuest(code,guest.id);setSnackbar(`${guest.name} removed from the list.`);
  };
  const addCategory=async(categoryName:string)=>{
    await saveCategory(code,categoryName);setSnackbar('Guest category added.');
  };
  const addListLabel=async(labelName:string)=>{
    await saveListLabel(code,labelName);setSnackbar('Custom list label added. Everyone can use it now.');
  };
  const quickToggle=async(guest:Guest)=>{
    const inviting=guest.status==='not_invited';
    await saveGuest(code,{
      name:guest.name,category:guest.category,status:inviting?'invited':'not_invited',
      expectedCount:Number(guest.expectedCount)||Number(guest.partySize)||0,phone:guest.phone,notes:guest.notes,
      addedBy:guest.addedBy ?? '',listLabel:guest.listLabel ?? '',
    },guest);
    setSnackbar(inviting?`${guest.name} marked as invited.`:`${guest.name} marked as not invited.`);
  };
  if(!code)return <Navigate to="/" replace />;
  return <Box className="workspace-wrap">
    <AppHeader title={title} name="Family" mode={mode} onModeToggle={toggleMode} onLeave={leave} onExport={exportCsv} onSettings={()=>setTab(2)} />
    <Box className="workspace-content">
      <Box sx={{borderBottom:1,borderColor:'divider',mb:2.8}}>
        <Tabs value={tab} onChange={(_event,value:number)=>setTab(value)} variant="scrollable" allowScrollButtonsMobile>
          <Tab icon={<DashboardOutlined fontSize="small"/>} iconPosition="start" label="Overview"/>
          <Tab icon={<GroupsOutlined fontSize="small"/>} iconPosition="start" label="Guest list"/>
          <Tab icon={<AssessmentOutlined fontSize="small"/>} iconPosition="start" label="Reports"/>
          <Tab icon={<SettingsOutlined fontSize="small"/>} iconPosition="start" label="Settings"/>
        </Tabs>
      </Box>
      {loading?<LoadingScreen label="Bringing your family’s guest list together…"/>:error?<Alert severity="error" sx={{borderRadius:3}}>{error}</Alert>:<>
        {tab===0&&<Dashboard guests={guests} categories={categories} listLabels={listLabels}/>}
        {tab===1&&<GuestList guests={guests} categories={categories} listLabels={listLabels} onSave={updateGuest} onDelete={removeGuest} onAddCategory={addCategory} onAddListLabel={addListLabel} onQuickToggle={quickToggle}/>}
        {tab===2&&<Reports guests={guests} categories={categories} title={title}/>}
        {tab===3&&<SettingsPanel categories={categories} listLabels={listLabels} onAddCategory={addCategory} onAddListLabel={addListLabel} onExport={exportCsv} onLeave={leave}/>}
      </>}
    </Box>
    <Box className="workspace-footer"><span>✦</span> Made with love, for Merin & Gheevar <span>✦</span></Box>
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
    <Route path="/space" element={code?<WorkspaceRoute code={code} mode={mode} toggleMode={toggleMode} leave={leave}/>:<Navigate to="/" replace/>}/>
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