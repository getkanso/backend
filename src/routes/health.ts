import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", (_req, res) => {
    res.json({
        status: "ok",
        checks: {
            database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
        }
    });
});

router.get("/live", (_req, res) => {
    res.json({ status: "ok" });
});

router.get("/ready", (_req, res) => {
    const databaseReady = mongoose.connection.readyState === 1;

    res.status(databaseReady ? 200 : 503).json({
        status: databaseReady ? "ok" : "unavailable",
        checks: {
            database: databaseReady ? "connected" : "disconnected"
        }
    });
});

export default router;
