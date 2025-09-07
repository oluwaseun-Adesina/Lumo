import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/error";
import { Decimal } from "@prisma/client/runtime/library";

export const createWallet = async (req: Request, res: Response) => {
  const { currency } = req.body;

  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const existingWallet = await prisma.wallet.findFirst({
      where: {
        userId: req.user.id,
        currency,
      },
    });

    if (existingWallet) {
      throw new AppError("Wallet already exists for this currency", 409);
    }

    const wallet = await prisma.wallet.create({
      data: {
        currency,
        userId: req.user.id,
      },
    });

    res.status(201).json(wallet);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create wallet" });
  }
};

export const fundWallet = async (req: Request, res: Response) => {
  const { amount, currency } = req.body;

  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const wallet = await prisma.wallet.findFirst({
      where: {
        userId: req.user.id,
        currency,
      },
    });

    if (!wallet) {
      throw new AppError("Wallet not found", 404);
    }

    //    const updated = await prisma.wallet.update({
    //       where: { id: wallet.id },
    //       data: { balance: wallet.balance.plus(amount) },
    //     });

    const updated = await prisma.$transaction(async (tx) => {
      const updatedWallet = await tx.wallet.update({
        where: { id: wallet.id },
        data: { balance: wallet.balance.plus(amount) },
      });

      await tx.transaction.create({
        data: {
          userId: req.user!.id,
          type: "FUND",
          amount,
          currency,
          status: "SUCCESS",
          meta: { note: "Wallet funded " },
        },
      });

      return updatedWallet;
    });

    res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fund wallet" });
  }
};

export const withdrawWallet = async (req: Request, res: Response) => {
  const { amount, currency } = req.body;
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }
    console.log("got here");
    const wallet = await prisma.wallet.findFirst({
      where: {
        userId: req.user.id,
        currency,
      },
    });
    console.log("Found wallet", wallet);
    if (!wallet) {
      throw new AppError("Wallet not found", 404);
    }
    console.log("After finding wallet");
    if (wallet.balance.lessThan(amount)) {
      throw new AppError("Insufficient funds", 400);
    }

    console.log("After checking wallet balance");

    // const updated = await prisma.wallet.update({
    //     where: { id: wallet.id },
    //     data: { balance: wallet.balance.minus(amount) },
    // });

    const updated = await prisma.$transaction(async (tx) => {
      const updatedWallet = await tx.wallet.update({
        where: { id: wallet.id },
        data: { balance: wallet.balance.minus(amount) },
      });

      await tx.transaction.create({
        data: {
          userId: req.user!.id,
          type: "WITHDRAW",
          amount,
          currency,
          status: "SUCCESS",
          meta: { note: "Wallet withdrawn " },
        },
      });

      return updatedWallet;
    });

    res.status(200).json(updated);
  } catch (error) {
    return res
      .status(500)
      .json({
        message: "Failed to withdraw from wallet",
        details: error instanceof Error ? error.message : error,
      });
  }
};

export const transferWallet = async (req: Request, res: Response) => {
  const { amount, currency, toUserId } = req.body;

  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const senderWallet = await prisma.wallet.findFirst({
      where: {
        userId: req.user.id,
        currency,
      },
    });

    if (!senderWallet) {
      throw new AppError("Wallet not found", 404);
    }

    if (senderWallet.balance.lessThan(amount)) {
      throw new AppError("Insufficient funds", 400);
    }

    const receiverWallet = await prisma.wallet.findFirst({
      where: {
        userId: toUserId,
        currency,
      },
    });

    if (!receiverWallet) {
      throw new AppError("Recipient wallet not found", 404);
    }

    // senderWallet.balance -= amount;
    // receiverWallet.balance += amount;

    // await prisma.wallet.update({
    //     where: { id: senderWallet.id },
    //     data: { balance: senderWallet.balance },
    // });

    // await prisma.wallet.update({
    //     where: { id: receiverWallet.id },
    //     data: { balance: receiverWallet.balance },
    // });

    // const [updatedSender, updatedReceiver] = await prisma.$transaction([
    //     prisma.wallet.update({
    //         where: { id: senderWallet.id },
    //         data: { balance: senderWallet.balance.minus(amount) },
    //     }),
    //     prisma.wallet.update({
    //         where: { id: receiverWallet.id },
    //         data: { balance: receiverWallet.balance.plus(amount) },
    //     }),
    // ]);

    const [updatedSender, updatedReceiver] = await prisma.$transaction(
      async (tx) => {
        const newSender = await tx.wallet.update({
          where: { id: senderWallet.id },
          data: { balance: senderWallet.balance.minus(amount) },
        });

        const newReceiver = await tx.wallet.update({
          where: { id: receiverWallet.id },
          data: { balance: receiverWallet.balance.plus(amount) },
        });

        // log sender transaction
        await tx.transaction.create({
          data: {
            userId: req.user!.id,
            type: "TRANSFER",
            amount,
            currency,
            status: "SUCCESS",
            meta: { note: `Transfer to user ${toUserId}` },
          },
        });

        // log receiver transaction
        await tx.transaction.create({
          data: {
            userId: toUserId,
            type: "TRANSFER",
            amount,
            currency,
            status: "SUCCESS",
            meta: { note: `Transfer from user ${req.user!.id}` },
          },
        });

        return [newSender, newReceiver];
      }
    );

    res
      .status(200)
      .json({ senderWallet: updatedSender, receiverWallet: updatedReceiver });
  } catch (error) {
    return res.status(500).json({ message: "Failed to transfer funds", details: error instanceof Error ? error.message : error});
  }
};

export const getWallets = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }
    const wallets = await prisma.wallet.findMany({
      where: { userId: req.user.id },
    });
    res.status(200).json(wallets);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch wallets" });
  }
};
