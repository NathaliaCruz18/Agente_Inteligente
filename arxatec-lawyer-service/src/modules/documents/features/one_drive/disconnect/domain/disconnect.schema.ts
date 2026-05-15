import z from 'zod';

export const DisconnectOneDriveQuerySchema = z.object({
  microsoft_account_id: z.string().min(1).optional(),
});

export type DisconnectOneDriveQuery = z.infer<typeof DisconnectOneDriveQuerySchema>;
