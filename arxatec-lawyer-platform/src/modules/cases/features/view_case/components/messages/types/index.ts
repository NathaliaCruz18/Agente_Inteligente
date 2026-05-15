import type { sendMessageSchema } from "../schemas";
import type z from "zod";

export type SendMessageRequest = z.infer<typeof sendMessageSchema>;
