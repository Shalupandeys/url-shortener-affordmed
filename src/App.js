import React from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import AppRouter from './routes/Router';

const theme = createTheme({ palette: { mode: 'light' } });

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppRouter />
    </ThemeProvider>
  );
}
