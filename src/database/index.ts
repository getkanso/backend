import mongoose from "mongoose";
import { env } from "../config/env.ts";
import { logger } from "../shared/logger.ts";

mongoose.connection.on("connected", () => {
    logger.info("MongoDB connection established");
});

mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB connection lost");
});

mongoose.connection.on("error", (error) => {
    logger.error("MongoDB connection error", { error: error.message });
});

export async function connectDatabase() {
    await mongoose.connect(env.MONGODB_URI, {
        autoIndex: env.NODE_ENV !== "production",
        bufferCommands: false,
        serverSelectionTimeoutMS: 10_000
    });
}

export async function disconnectDatabase() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}
