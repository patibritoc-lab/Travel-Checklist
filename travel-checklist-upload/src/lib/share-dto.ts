import { z } from "zod";
const itemSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  done: z.boolean(),
  dueAt: z.string().optional(),
  updatedAt: z.number(),
});

export const createShareBodySchema = z.object({
  tripName: z.string().min(1).max(200),
  items: z.array(itemSchema).max(500),
});

export const putShareBodySchema = z.object({
  token: z.string().min(8),
  items: z.array(itemSchema).max(500),
  tripName: z.string().min(1).max(200).optional(),
});

export type CreateShareBody = z.infer<typeof createShareBodySchema>;
export type PutShareBody = z.infer<typeof putShareBodySchema>;
