import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/auth.middleware.js";
import { isVerifiedUser } from "../controllers/auth.controller.js";
import {
  getDashboardStats,
  getAllUsers,
  deleteUser,
  getAllProducts,
  deleteProduct,
  getAllOrders,
  getAllChats,
  getChatMessages,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.get("/stats", protect, isAdmin, getDashboardStats);
router.get("/users", protect, isAdmin, getAllUsers);
router.delete("/users/:id", protect, isAdmin, deleteUser);
router.get("/products", protect, isAdmin, getAllProducts);
router.delete("/products/:id", protect, isAdmin, deleteProduct);
router.get("/orders", protect, isAdmin, getAllOrders);
router.get("/chats", protect, isAdmin, getAllChats);           // ← ADD
router.get("/chats/:chatId", protect, isAdmin, getChatMessages); // ← ADD
router.post("/admin/verify-user/:id", protect, isAdmin, isVerifiedUser);

export default router;