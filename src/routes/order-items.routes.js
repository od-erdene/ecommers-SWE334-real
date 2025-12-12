import { db } from "../db.js"
import express from "express";
import { auth } from "../middleware/auth.js";
const router = express.Router();
// =================== ORDER ITEMS ===================
/**
 * @swagger
 * /order-items/order/{order_id}:
 *   get:
 *     summary: Get all items in an order
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Order Items
 *     parameters:
 *       - name: order_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of order items
 */
router.get("/order-items/order/:order_id", auth, async (req, res) => {
  try {
    const { order_id } = req.params;
    const result = await db.query("SELECT * FROM order_items WHERE order_id=$1", [order_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});



export default router;
