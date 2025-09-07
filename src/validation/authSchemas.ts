import { z } from "zod";

export const signupSchema =  z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    name: z.string().min(2).max(100).optional(),
    country: z.string().min(2).max(100).optional(),
    countryCode: z.string().min(2).max(10).optional(),
    address: z.string().min(10).max(200).optional(),
    phone: z.string().min(10).max(15).optional(),
    status: z.string().min(2).max(100).optional(),
    accountType: z.string().min(2).max(100).optional(),
    currency: z.string().min(3).max(3),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6),
});
