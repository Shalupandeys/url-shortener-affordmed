import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Table, TableHead, TableRow, TableCell, TableBody, Button, Dialog, DialogTitle, DialogContent
} from '@mui/material';
import { listUrls, getUrlStats } from '../services/urlService';

export default function StatsPage() {
  const [items, setItems] = useState([]);
  const [openCode, setOpenCode] = useState(null);
  const [details, setDetails] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await listUrls();
      setItems(res || []);
    })();
  }, []);

  const openDetails = async (code) => {
    setOpenCode(code);
    const d = await getUrlStats(code);
    setDetails(d);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>URL Statistics</Typography>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Short URL</TableCell>
            <TableCell>Original URL</TableCell>
            <TableCell>Created</TableCell>
            <TableCell>Expires</TableCell>
            <TableCell>Clicks</TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map(it => (
            <TableRow key={it.code}>
              <TableCell>{it.shortUrl}</TableCell>
              <TableCell style={{ maxWidth: 400, wordBreak: 'break-all' }}>{it.longUrl}</TableCell>
              <TableCell>{it.createdAt}</TableCell>
              <TableCell>{it.expiresAt}</TableCell>
              <TableCell>{it.clicks || 0}</TableCell>
              <TableCell>
                <Button size="small" onClick={() => openDetails(it.code)}>View Details</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={!!openCode} onClose={() => { setOpenCode(null); setDetails(null); }} maxWidth="md" fullWidth>
        <DialogTitle>Click Details — {openCode}</DialogTitle>
        <DialogContent>
          {details?.clicks?.length ? (
            details.clicks.map((c, i) => (
              <div key={i} style={{ padding: 6, borderBottom: '1px solid #eee' }}>
                {c.ts} • {c.source} • {c.geo || 'Unknown'}
              </div>
            ))
          ) : (
            <div style={{ padding: 6 }}>No clicks yet.</div>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
}
