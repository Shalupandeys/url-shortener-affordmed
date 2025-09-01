import React, { useState } from 'react';
import { Container, Typography, Button, Alert, Box } from '@mui/material';
import UrlRow from '../components/UrlRow';
import ResultTable from '../components/ResultTable';
import { urlItemSchema } from '../utils/validation';
import { createShortUrl } from '../services/urlService';

export default function ShortenerPage() {
  const blank = { longUrl: '', validityMins: '', customCode: '' };
  const [rows, setRows] = useState(Array.from({ length: 5 }, () => ({ ...blank })));
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  const setRow = (idx, val) => setRows((r) => r.map((x, i) => (i === idx ? val : x)));

  const handleShorten = async () => {
    setError('');
    const toSend = [];
    // client-side check: duplicate custom codes in rows
    const codes = rows.map((r) => (r.customCode || '').trim()).filter(Boolean);
    const dup = codes.find((c, i) => codes.indexOf(c) !== i);
    if (dup) {
      setError(`Duplicate custom shortcode in form: "${dup}"`);
      return;
    }

    for (const r of rows) {
      if (!r.longUrl || !r.longUrl.trim()) continue; // skip blanks
      const parsed = urlItemSchema.safeParse(r);
      if (!parsed.success) {
        setError(parsed.error.issues[0].message);
        return;
      }
      const payload = {
        longUrl: parsed.data.longUrl,
        validityMins: parsed.data.validityMins ?? 30,
        customCode: parsed.data.customCode || undefined
      };
      toSend.push(payload);
    }

    if (toSend.length === 0) {
      setError('Enter at least one URL to shorten.');
      return;
    }

    // call API in parallel and collect results
    const settled = await Promise.allSettled(toSend.map((p) => createShortUrl(p)));
    const ok = [];
    const errs = [];
    settled.forEach((s, i) => {
      if (s.status === 'fulfilled') ok.push(s.value);
      else errs.push(s.reason?.message || `Error on item ${i + 1}`);
    });

    if (ok.length) {
      setResults((prev) => [...ok, ...prev]);
    }
    if (errs.length) {
      setError(errs.join('; '));
    }
  };

  const handleClear = () => {
    setRows(Array.from({ length: 5 }, () => ({ ...blank })));
    setError('');
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>URL Shortener</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {rows.map((r, i) => (
        <UrlRow key={i} index={i} value={r} onChange={(v) => setRow(i, v)} />
      ))}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button variant="contained" onClick={handleShorten}>Shorten All</Button>
        <Button variant="outlined" onClick={handleClear}>Clear</Button>
      </Box>

      <ResultTable items={results} />
      <Box sx={{ mt: 4 }}>
        <Typography variant="body2">Tip: leave Validity blank to default to 30 minutes.</Typography>
      </Box>
    </Container>
  );
}
