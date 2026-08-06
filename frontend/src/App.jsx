import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRouter from "./api/routes/auth.routes.js";
import collegeRouter from "./api/routes/college.routes.js";
import productRouter from "./api/routes/product.routes.js";
import wishlistRouter from "./api/routes/wishlist.routes.js";
import chatRouter from "./api/routes/chat.routes.js";
import orderRouter from "./api/routes/order.routes.js";
import cookieParser from "cookie-parser";
import adminRoutes from "./api/routes/admin.routes.js";

//  config:
dotenv.config(); //it will return process object

const allowedOrigins = process.env.CLIENT_ORIGINS
  ? process.env.CLIENT_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173", "http://127.0.0.1:5173"];

const app = express();
//  middlewares:
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

//  routes:
app.use("/api/auth", authRouter);
app.use("/api/college", collegeRouter);
app.use("/api/products", productRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/chat", chatRouter);
app.use("/api/orders", orderRouter);
app.use("/api/admin", adminRoutes);




export default app;