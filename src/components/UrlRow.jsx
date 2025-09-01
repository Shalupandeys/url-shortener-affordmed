import React from 'react';
import { Box, TextField } from '@mui/material';

export default function UrlRow({ value, onChange, index }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1, flexWrap: 'wrap' }}>
      <TextField
        label={`Original URL #${index + 1}`}
        value={value.longUrl}
        onChange={(e) => onChange({ ...value, longUrl: e.target.value })}
        required
        fullWidth
        size="small"
      />
      <TextField
        label="Validity (mins)"
        value={value.validityMins ?? ''}
        onChange={(e) => onChange({ ...value, validityMins: e.target.value })}
        type="number"
        size="small"
        sx={{ width: 150 }}
      />
      <TextField
        label="Preferred shortcode"
        value={value.customCode ?? ''}
        onChange={(e) => onChange({ ...value, customCode: e.target.value })}
        size="small"
        sx={{ width: 200 }}
        helperText="Optional — 3–20 chars"
      />
    </Box>
  );
}
