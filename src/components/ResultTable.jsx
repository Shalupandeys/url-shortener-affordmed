import React from 'react';
import { Table, TableHead, TableRow, TableCell, TableBody, Button, IconButton, Tooltip } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

export default function ResultTable({ items = [] }) {
  if (!items.length) return null;

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Copied to clipboard');
    } catch (e) {
      alert('Copy failed');
    }
  };

  return (
    <Table size="small" sx={{ mt: 2 }}>
      <TableHead>
        <TableRow>
          <TableCell>Short URL</TableCell>
          <TableCell>Original URL</TableCell>
          <TableCell>Expires At</TableCell>
          <TableCell>Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((it) => (
          <TableRow key={it.code}>
            <TableCell>{it.shortUrl}</TableCell>
            <TableCell style={{ maxWidth: 400, wordBreak: 'break-all' }}>{it.longUrl}</TableCell>
            <TableCell>{it.expiresAt}</TableCell>
            <TableCell>
              <Tooltip title="Open">
                <IconButton onClick={() => window.open(it.shortUrl, '_blank')}><OpenInNewIcon /></IconButton>
              </Tooltip>
              <Tooltip title="Copy">
                <IconButton onClick={() => copy(it.shortUrl)}><ContentCopyIcon /></IconButton>
              </Tooltip>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
