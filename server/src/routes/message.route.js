import express from "express";
import {
  getConversationForSidebar,
  getMessage,
  getUserForSidebar,
  sendMessage,
} from "../controllers/message.controllers.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();

router.use(protectRoute);

router.get("/users", getUserForSidebar);
router.get("/conversations", getConversationForSidebar);
router.get("/:id", getMessage);
router.post("/send/:id", upload.single("media"), sendMessage);

export default router;
