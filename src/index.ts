import express from "express";
import { createServer } from "node:http";
import routes from "./routes/index.ts";

const app = express();
const server = createServer(app);

app.disable("x-powered-by");

app.use(express.json());

app.use("/api/v1", routes);

server.listen(3000, () => {
    console.log("Kanso backend is running on port 3000");
});