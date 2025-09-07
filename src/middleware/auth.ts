import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import {prisma } from "../config/prisma";
import { AppError } from "../utils/error";
import { JwtPayload } from "../types/auth";

export const protect = async (req: Request, res: Response, next: NextFunction) =>{
    try {

        let token;
        if(req.headers.authorization && req.headers.authorization.startsWith("Bearer")){
            token = req.headers.authorization.split(" ")[1];
        }

        if(!token){
            throw new AppError("Not authorized", 401);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;

        if(!decoded || !decoded.id){
            throw new AppError("Not authorized", 401);  
        }

        const user = await prisma.user.findUnique({
            where: { id: decoded.id }
        });


        if (!user) {
            throw new AppError("Not authorized", 401);
        }

        req.user = user;
        next();
    } catch (err) {
        if (err instanceof AppError) {
            return res.status(err.statusCode).json({ error: err.message });
        }
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const restrictTo = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ error: "Not authorized" });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: "Forbidden" });
        }

        next();
    };
};