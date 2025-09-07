import { z } from "zod";

export const createWalletSchema = z.object({
  currency: z.string().length(3),
});

export const updateWalletSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    currency: z.string().length(3).optional(),
    balance: z.number().min(0).optional(),
  }),
});

export const fundWalletSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().min(3).max(3),
});

export const withdrawWalletSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().min(3).max(3),
});

export const transferWalletSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().min(3).max(3),
  toUserId: z.string().uuid(),
});
