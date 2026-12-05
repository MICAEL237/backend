import { z } from "zod";

export const voteSchema = z.object({
  signalementId: z.string().min(1),
  vote: z.literal(true),
});

export const voteCountParamsSchema = z.object({
  signalementId: z.string().min(1),
});

export type VoteBody = z.infer<typeof voteSchema>;
export type VoteInput = VoteBody & { userId: string };
