import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { createServer, type Server } from "node:http";
import { createApp } from "./app.ts";

describe("HTTP application", () => {
    let server: Server;
    let baseUrl: string;

    before(async () => {
        server = createServer(createApp());
        await new Promise<void>((resolve) => {
            server.listen(0, "127.0.0.1", resolve);
        });

        const address = server.address();
        assert.ok(address && typeof address !== "string");
        baseUrl = `http://127.0.0.1:${address.port}`;
    });

    after(async () => {
        await new Promise<void>((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    });

    it("returns a successful liveness response", async () => {
        const response = await fetch(`${baseUrl}/health/live`);

        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { status: "ok" });
        assert.ok(response.headers.get("x-request-id"));
    });

    it("returns unavailable when the database is disconnected", async () => {
        const response = await fetch(`${baseUrl}/health/ready`);

        assert.equal(response.status, 503);
        assert.deepEqual(await response.json(), {
            status: "unavailable",
            checks: { database: "disconnected" }
        });
    });

    it("returns a structured 404 response", async () => {
        const response = await fetch(`${baseUrl}/missing`);
        const body = await response.json() as {
            error: { message: string; requestId: string };
        };

        assert.equal(response.status, 404);
        assert.match(body.error.message, /Route not found/);
        assert.equal(body.error.requestId, response.headers.get("x-request-id"));
    });

    it("returns a structured error for malformed JSON", async () => {
        const response = await fetch(`${baseUrl}/api/v1/auth`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{"
        });
        const body = await response.json() as {
            error: { message: string };
        };

        assert.equal(response.status, 400);
        assert.equal(body.error.message, "Request body contains invalid JSON");
    });
});
