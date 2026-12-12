import { Box, CircularProgress, Typography } from '@mui/material';
export function LoadingScreen({ label = 'Preparing your wedding space…' }: { label?: string }) {
  return <Box className="loading-screen"><Box className="loading-flower">✳</Box><CircularProgress size={23} thickness={3} color="primary" /><Typography color="text.secondary" variant="body2">{label}</Typography></Box>;
}