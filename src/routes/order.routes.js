import express from "express";
import { db } from "../db.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// Checkout cart → create order
router.post("/checkout", auth, async (req, res) => {
    const cart = await db.query("SELECT * FROM carts WHERE user_id=$1", [req.user.id]);
    const cartId = cart.rows[0].id;

    const items = await db.query(
        `SELECT ci.product_id, ci.quantity, p.price
         FROM cart_items ci 
         JOIN products p ON ci.product_id = p.id
         WHERE ci.cart_id=$1`,
        [cartId]
    );

    if (items.rows.length === 0) return res.status(400).json({ error: "Cart empty" });

    const total = items.rows.reduce(
        (sum, item) => sum + item.quantity * item.price,
        0
    );

    const order = await db.query(
        "INSERT INTO orders(user_id, total) VALUES($1,$2) RETURNING *",
        [req.user.id, total]
    );

    for (const item of items.rows) {
        await db.query(
            `INSERT INTO order_items(order_id, product_id, quantity, price)
             VALUES($1,$2,$3,$4)`,
            [order.rows[0].id, item.product_id, item.quantity, item.price]
        );
    }

    await db.query("DELETE FROM cart_items WHERE cart_id=$1", [cartId]);

    res.json(order.rows[0]);
});

// Get order history
router.get("/", auth, async (req, res) => {
    const result = await db.query(
        "SELECT * FROM orders WHERE user_id=$1",
        [req.user.id]
    );
    res.json(result.rows);
});

export default router;
