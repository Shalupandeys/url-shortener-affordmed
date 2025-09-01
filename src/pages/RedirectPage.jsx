import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, CircularProgress, Typography, Button } from '@mui/material';
import { resolveCode } from '../services/urlService';

export default function RedirectPage() {
  const { code } = useParams();
  const nav = useNavigate();
  const [err, setErr] = useState('');

  useEffect(() => {
    const valid = /^[a-zA-Z0-9\-_.]{3,50}$/.test(code || '');
    if (!valid) {
      setErr('Invalid short code.');
      return;
    }
    (async () => {
      try {
        const referrer = document.referrer || 'direct';
        const { longUrl } = await resolveCode(code, referrer);
        // redirect to the real long URL
        window.location.replace(longUrl);
      } catch (e) {
        setErr(e.message || 'Could not redirect.');
      }
    })();
  }, [code]);

  if (!err) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Redirecting…</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 8, textAlign: 'center' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>{err}</Typography>
      <Button variant="contained" onClick={() => nav('/')}>Go Home</Button>
    </Container>
  );
}
