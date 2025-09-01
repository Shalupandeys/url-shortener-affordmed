import { z } from 'zod';

export const urlItemSchema = z.object({
  longUrl: z.string().nonempty('URL required').url('Enter a valid URL (include http:// or https://)'),
  validityMins: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v === '' || v == null ? undefined : Number(v)))
    .refine((v) => (v == null || (Number.isInteger(v) && v >= 1)), {
      message: 'Validity must be an integer ≥ 1 minute'
    })
    .optional(),
  customCode: z.string().optional().refine((v) => v === undefined || v === '' || /^[a-zA-Z0-9\-_.]{3,20}$/.test(v), {
    message: 'Custom shortcode 3–20 chars, letters/numbers/._-'
  })
});
