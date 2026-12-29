import type { Request, Response, NextFunction } from "express";
import { logger } from "../shared/logger.ts";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
    const startedAt = process.hrtime.bigint();

    res.on("finish", () => {
        const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;

        logger.info("HTTP request completed", {
            requestId: res.locals.requestId,
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            durationMs: Number(durationMs.toFixed(2))
        });
    });

    next();
}
