import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";
import { AccountType } from "@prisma/client";
import { SignupDTO, LoginDTO } from "../types/auth";
import { AppError } from "../utils/error";
import { resetPasswordTemplate, welcomeTemplate } from "../emails";
import { sendMail } from "../config/mailer";

const signToken = (id: string) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  const options: jwt.SignOptions = {
    expiresIn: "1h",
  };
  return jwt.sign({ id }, secret, options);
};

export const signup = async (req: Request, res: Response) => {
  try {
    const {
      email,
      password,
      name,
      country,
      countryCode,
      address,
      phone,
      status,
      accountType,
      currency,
    } = req.body as SignupDTO;

    // check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError("User already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          country: country || "NIGERIA",
          countryCode: countryCode || "NG",
          address: address || "Unknown",
          phone: phone || "Unknown",
          status: status || "ACTIVE",
          accountType: (accountType as AccountType) || AccountType.SAVINGS,
        },
      });

      // Create a default wallet for the user
      await tx.wallet.create({
        data: {
          userId: newUser.id,
          currency: currency?.toUpperCase(),
          balance: 0,
        },
      });

      return newUser;
    });

    const token = signToken(user.id);

    // Send welcome email
    await sendMail(
      user.email,
      "Welcome to Lumo 🎉",
      welcomeTemplate(user.name || "User")
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        country: user.country,
        countryCode: user.countryCode,
        address: user.address,
        phone: user.phone,
        status: user.status,
        accountType: user.accountType,
        defaultCurrency: currency.toUpperCase(),
      },
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
    // throw new AppError("Error signing up user", 500);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as LoginDTO;

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = signToken(user.id);

    res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
  }
};

// logout
export const logout = async (req: Request, res: Response) => {
  res.json({
    message: "Logged out successfully. Please discard the token on client.",
  });
};

// forget password
export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;

  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    // throw new AppError("User not found", 404);
    return res.status(404).json({ error: "User not found" });
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenExpiresAt = new Date(Date.now() + 1200000); // 20 minutes

  await prisma.user.update({
    where: { email },
    data: { resetToken, resetTokenExpiresAt },
  });

  // TODO: Send email with reset link
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  await sendMail(
    user.email,
    "Password Reset",
    resetPasswordTemplate(user.name || "User", resetLink)
  );

  res.json({ message: "Password reset link sent to email" });
};

// reset password
export const resetPassword = async (req: Request, res: Response) => {
  const { token, newPassword } = req.body;

  const user = await prisma.user.findFirst({
    where: { resetToken: token, resetTokenExpiresAt: { gte: new Date() } },
  });

  if (!user) {
    return res.status(404).json({ error: "Invalid or expired token" });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiresAt: null,
    },
  });

  res.json({ message: "Password reset successfully" });
};


// get other user details 
export const getUserDetails = async (req: Request, res: Response) => {
  const { userId } = req.params;

  // Check if user exists and get user details with wallet info from the schema
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      wallets: true,
    },
  });

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    country: user.country,
    countryCode: user.countryCode,
    address: user.address,
    phone: user.phone,
    status: user.status,
    accountType: user.accountType,
    currency: user.wallets[0]?.currency || null,
    wallets: user.wallets,
  });
};
