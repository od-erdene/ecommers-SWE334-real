import express from "express";
import dotenv from "dotenv";
dotenv.config();

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import fileRoutes from "./routes/file.routes.js";
import otpRoutes from "./routes/otp.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import orderRoutes from "./routes/order.routes.js";
import cartItemsRoutes from "./routes/cart-items.routes.js";
import orderItemsRoutes from "./routes/order-items.routes.js";
import logsRoutes from "./routes/logs.routes.js";

import { saveLog } from "./services/log.service.js"; // your saveLog function

const app = express();

app.use(express.json());
app.use("/uploads", express.static("src/uploads"));

// ------------------- ROUTES -------------------
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/files", fileRoutes);
app.use("/otp", otpRoutes);
app.use("/products", productRoutes);
app.use("/categories", categoryRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use("/cart-items", cartItemsRoutes);
app.use("/order-items", orderItemsRoutes);
app.use("/logs", logsRoutes);

// ------------------- ERROR HANDLER -------------------
app.use(async (err, req, res, next) => {
  console.error(err);

  // Capture user ID if you have authentication
  const userId = req.user ? req.user.id : null;

  // Save error log to database
  await saveLog(err, req.originalUrl, userId);

  res.status(500).json({ message: "Internal server error" });
});

// ------------------- START SERVER -------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port", PORT));
