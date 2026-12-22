import express, { type NextFunction, type Request, type Response } from "express";
import "dotenv/config";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import job from "./lib/cron.js";
import { connectDB } from "./lib/db.js";
import { app, server } from "./lib/socket.js";
import authRouter from "./routes/auth.route.js";
import messageRouter from "./routes/message.route.js";
import clerkWebhook from "./webhooks/clerk.webhook.js";

const PORT = Number(process.env.PORT) || 5001;
const CLIENT_URL = process.env.CLIENT_URL?.replace(/\/+$/, "");

const publicDir = path.join(process.cwd(), "public");

// Do not parse the webhook event body; signature verification requires the raw payload.
app.use(
  "/api/webhook/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhook,
);

app.use(express.json());
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(clerkMiddleware());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/messages", messageRouter);

// If the public directory exists, serve the built frontend SPA.
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get("/{*any}", (_req: Request, res: Response, next: NextFunction) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

server.listen(PORT, () => {
  connectDB();
  console.log(`server is up and running on port ${PORT}`);
  if (process.env.NODE_ENV === "production") {
    job.start();
  }
});
