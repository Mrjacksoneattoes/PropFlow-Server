import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.js";
import proposalRoutes from "./routes/proposals.js";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim()),
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", service: "propflow-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api", proposalRoutes);
app.use(errorHandler);

export default app;
