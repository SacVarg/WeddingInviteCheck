import { createTheme, alpha } from '@mui/material/styles';
export function createAppTheme(mode: 'light' | 'dark') {
  const light = mode === 'light';
  const rose = light ? '#a95768' : '#e3a0aa';
  return createTheme({
    palette: {
      mode, primary: { main: rose, contrastText: '#fffaf8' },
      secondary: { main: light ? '#b28b4f' : '#d3b273' },
      background: { default: light ? '#f8f5f0' : '#171514', paper: light ? '#fffdfa' : '#24211f' },
      text: { primary: light ? '#302b29' : '#f4eeea', secondary: light ? '#817671' : '#b7aaa3' },
      divider: light ? '#e9e1da' : '#403936',
      success: { main: light ? '#64836e' : '#9dc1a6' },
      warning: { main: light ? '#b28b4f' : '#d3b273' },
      error: { main: light ? '#b65f63' : '#e39a9d' },
    },
    typography: {
      fontFamily: '"DM Sans", sans-serif',
      h1: { fontFamily: '"Playfair Display", serif', fontWeight: 600, letterSpacing: '-0.035em' },
      h2: { fontFamily: '"Playfair Display", serif', fontWeight: 600, letterSpacing: '-0.03em' },
      h3: { fontFamily: '"Playfair Display", serif', fontWeight: 600, letterSpacing: '-0.02em' },
      h4: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
      h5: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
      h6: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 18 },
    components: {
      MuiCssBaseline: { styleOverrides: {
        body: { backgroundImage: light
          ? 'radial-gradient(circle at 12% 0%, rgba(201,151,142,.10), transparent 28%), radial-gradient(circle at 92% 5%, rgba(193,163,104,.08), transparent 24%)'
          : 'radial-gradient(circle at 12% 0%, rgba(169,87,104,.11), transparent 28%)', minHeight: '100vh' },
        '::selection': { background: alpha(rose, .22) },
      }},
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' }, rounded: { borderRadius: 22 } } },
      MuiButton: { styleOverrides: {
        root: { borderRadius: 999, paddingInline: 20, minHeight: 42, transition: 'transform 180ms ease, box-shadow 180ms ease' },
        containedPrimary: { boxShadow: '0 5px 16px rgba(169,87,104,.18)' },
      }},
      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 13, backgroundColor: light ? '#fffefa' : '#2b2725' } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 48 } } },
      MuiLinearProgress: { styleOverrides: { root: { height: 8, borderRadius: 20, backgroundColor: light ? '#f0e8e1' : '#443a37' } } },
      MuiChip: { styleOverrides: { root: { borderRadius: 999, fontWeight: 600 } } },
    },
  });
}
export const cardSx = {
  border: '1px solid', borderColor: 'divider',
  boxShadow: '0 8px 30px rgba(65,45,38,.045)',
  transition: 'box-shadow 180ms ease, transform 180ms ease',
};