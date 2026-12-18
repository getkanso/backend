import mongoose from "mongoose";
import { env } from "../config/env.ts";

export async function connectDatabase() {
    await mongoose.connect(env.MONGODB_URI, {
        autoIndex: env.NODE_ENV !== "production",
        bufferCommands: false
    });

    console.log("MongoDB connected");
}

export async function disconnectDatabase() {
    await mongoose.disconnect();
}