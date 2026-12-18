import express from "express";
import { createServer } from "node:http";
import { env } from "./config/env.ts";
import { connectDatabase } from "./database/index.ts";
import routes from "./routes/index.ts";

const app = express();
const server = createServer(app);

app.disable("x-powered-by");
app.use(express.json());

app.use("/api", routes);

await connectDatabase();

server.listen(env.PORT, () => {
    console.log(`Kanso backend is running on port ${env.PORT}`);
});