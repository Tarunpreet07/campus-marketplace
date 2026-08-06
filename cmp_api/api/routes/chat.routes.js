import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { createChat, getChats, getMessages, updateChatQuantity , sendImageMessage} from "../controllers/chat.controller.js";
import upload from "../middlewares/multer.js"

const router = express.Router();

router.post("/create", protect, createChat);
router.get("/all", protect, getChats);
router.get("/messages/:chatId", protect, getMessages);
router.patch("/update-quantity/:chatId", protect, updateChatQuantity);

// chat.routes.js
router.post("/send-image", protect, upload.single("image"), sendImageMessage);

export default router;