import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";


export function middleware(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.token;

    if (!token || typeof token !== "string") {
        return res.status(403).json({
            message: "Unauthorized"
        });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded) {
        // @ts-ignore
        req.userId = decoded.userId;
        next();
    } else {
        res.status(403).json({
            message: "Unauthorized"
        })
    }
}