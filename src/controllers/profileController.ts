import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/error";

export const getProfile = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            throw new AppError("Not authorized", 401);
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.id }
        });

        if (!user) {
            throw new AppError("User not found", 401);
        }

        res.status(200).json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        });
    } catch (err) {
        if (err instanceof AppError) {
            return res.status(err.statusCode).json({ error: err.message });
        }
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const updateProfile = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            throw new AppError("Not authorized", 401);
        }

        const { email, name, role } = req.body;

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: { email, name, role }
        });

        res.status(200).json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        });
    } catch (err) {
        if (err instanceof AppError) {
            return res.status(err.statusCode).json({ error: err.message });
        }
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
};