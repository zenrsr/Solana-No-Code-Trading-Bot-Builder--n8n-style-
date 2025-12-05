import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    try {
        const response = jwt.verify(token, JWT_SECRET) as JwtPayload;
        req.userId = response.userId;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Unauthorized" });
    }
}