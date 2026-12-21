import express from "express";
import "dotenv/config";
import { connectDB } from "./lib/db.js";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import fs from "fs";
import path from "path";
import job from "./lib/cron.js";
import clerkWebhook from "./webhooks/clerk.webhook.js";
import authRouter from "./routes/auth.route.js";
import messageRouter from "./routes/message.route.js";
import { app, server } from "./lib/socket.js";

const PORT = process.env.PORT;
const CLIENT_URL = process.env.CLIENT_URL?.replace(/\/+$/, "");

const publicDir = path.join(process.cwd(), "public");

// it's important that you don't parse the webhook event data, it should be in the raw format
app.use(
  "/api/webhook/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhook,
);

app.use(express.json());
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(clerkMiddleware());

app.get("/health", (req, res) => res.status(200).json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/messages", messageRouter);

// if the public directory existx, serve the statis file
// this is production build
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get("/{*any}", (req, res, next) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
  });
}

server.listen(PORT, () => {
  connectDB();
  console.log(`server is up and running on port ${PORT}`);
  if (process.env.NODE_ENV === "production") {
    job.start();
  }
});
