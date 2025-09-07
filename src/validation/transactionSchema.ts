import { z } from "zod";

export const transactionSchema = z.object({
  id: z.string().uuid(),
  amount: z.number().min(0.01, { message: "Amount must be at least 0.01" }),
  currency: z.string().min(3).max(3),
  type: z.enum(["FUND", "WITHDRAW", "TRANSFER"]),
  status: z.enum(["PENDING", "SUCCESS", "FAILED"]),
  meta: z
    .object({
      note: z.string().max(255).optional(),
    })
    .optional(),
});

export type Transaction = z.infer<typeof transactionSchema>;

export const createTransactionSchema = transactionSchema.omit({
  id: true,
  status: true,
});
export type CreateTransaction = z.infer<typeof createTransactionSchema>;

export const getTransactionSchema = z.object({
  type: z.enum(["FUND", "WITHDRAW", "TRANSFER"]).optional(),
  status: z.enum(["PENDING", "SUCCESS", "FAILED"]).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
