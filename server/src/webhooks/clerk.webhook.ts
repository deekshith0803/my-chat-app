import express, { type Request, type Response } from "express";
import { verifyWebhook, type WebhookEvent } from "@clerk/backend/webhooks";
import User from "../models/user.model.js";

const router = express.Router();

router.post("/", async (req: Request, res: Response): Promise<void> => {
  const signingSecret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
  if (!signingSecret) {
    res.status(503).json({ message: "webhook secret is not provided" });
    return;
  }

  let evt: WebhookEvent;
  try {
    // Clerk's verifier expects a Web Request with the raw body; express.raw gives a Buffer.
    const payload = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : String(req.body);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === "string") {
        headers.set(key, value);
      } else if (Array.isArray(value)) {
        for (const item of value) headers.append(key, item);
      }
    }

    const request = new Request("http://internal/webhooks/clerk", {
      method: "POST",
      headers,
      body: payload,
    });

    // throws if the signature is wrong or the body was tampered with; only then do we trust evt.
    evt = await verifyWebhook(request, { signingSecret });
  } catch (error) {
    console.error("Error verifying Clerk webhook:", error);
    res.status(400).json({ message: "Webhook verification failed" });
    return;
  }

  try {
    if (evt.type === "user.created" || evt.type === "user.updated") {
      const u = evt.data;

      const email =
        u.email_addresses?.find((e) => e.id === u.primary_email_address_id)
          ?.email_address ?? u.email_addresses?.[0]?.email_address;

      const fullName =
        [u.first_name, u.last_name].filter(Boolean).join(" ") ||
        u.username ||
        email?.split("@")[0];

      await User.findOneAndUpdate(
        { clerkId: u.id },
        { clerkId: u.id, email, fullName, profilePic: u.image_url },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      );
    } else if (evt.type === "user.deleted") {
      if (evt.data.id) await User.findOneAndDelete({ clerkId: evt.data.id });
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error handling Clerk webhook:", error);
    res.status(500).json({ message: "Webhook processing failed" });
  }
});

export default router;
