import type { ErrorRequestHandler, RequestHandler } from "express";
import { logger } from "../shared/logger.ts";

export class HttpError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string
    ) {
        super(message);
        this.name = "HttpError";
    }
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
    next(new HttpError(404, `Route not found: ${req.method} ${req.path}`));
};

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
    const requestId = res.locals.requestId;
    const isMalformedJson = error instanceof SyntaxError
        && "body" in error
        && error.status === 400;

    const statusCode = error instanceof HttpError
        ? error.statusCode
        : isMalformedJson
            ? 400
            : 500;

    const message = error instanceof HttpError
        ? error.message
        : isMalformedJson
            ? "Request body contains invalid JSON"
            : "Internal server error";

    if (statusCode >= 500) {
        logger.error("Request failed", {
            requestId,
            method: req.method,
            path: req.path,
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
        });
    } else {
        logger.warn("Request rejected", {
            requestId,
            method: req.method,
            path: req.path,
            statusCode,
            message
        });
    }

    if (res.headersSent) {
        return;
    }

    res.status(statusCode).json({
        error: {
            message,
            requestId
        }
    });
};
