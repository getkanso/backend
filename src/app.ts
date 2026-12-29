import express from "express";
import { randomUUID } from "node:crypto";
import { logger } from "./shared/logger.ts";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.ts";
import { requestLogger } from "./middleware/request-logger.ts";
import routes from "./routes/index.ts";
import healthRoutes from "./routes/health.ts";

export function createApp() {
    const app = express();

    app.disable("x-powered-by");
    app.use((req, res, next) => {
        const requestId = randomUUID();
        res.locals.requestId = requestId;
        res.setHeader("X-Request-Id", requestId);
        next();
    });
    app.use(express.json({ limit: "1mb" }));
    app.use(requestLogger);

    app.use("/health", healthRoutes);
    app.use("/api", routes);

    app.use(notFoundHandler);
    app.use(errorHandler);

    logger.info("HTTP application configured");

    return app;
}

export default createApp;
