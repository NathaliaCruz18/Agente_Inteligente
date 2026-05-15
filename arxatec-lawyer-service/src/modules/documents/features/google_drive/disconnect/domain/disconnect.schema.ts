import z from 'zod';

export const DisconnectGoogleDriveQuerySchema = z.object({
  google_account_id: z.string().min(1).optional(),
});

export type DisconnectGoogleDriveQuery = z.infer<typeof DisconnectGoogleDriveQuerySchema>;
