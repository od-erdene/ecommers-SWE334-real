import express from "express";
import { db } from "../db.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /cart
 * @summary Get user cart
 * @tags Cart
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.get("/", auth, async (req, res) => {
  let cart = await db.query("SELECT * FROM carts WHERE user_id=$1", [
    req.user.id,
  ]);

  if (cart.rows.length === 0) {
    cart = await db.query("INSERT INTO carts(user_id) VALUES($1) RETURNING *", [
      req.user.id,
    ]);
  }

  const items = await db.query(
    `SELECT ci.id, ci.quantity, p.name, p.price 
         FROM cart_items ci
         JOIN products p ON ci.product_id = p.id
         WHERE ci.cart_id=$1`,
    [cart.rows[0].id]
  );

  res.json({ cart: cart.rows[0], items: items.rows });
});

// Add item
/**
 * POST /cart/add
 * @summary Add item to user cart
 * @tags Cart
 * @param {object} request.body.required - Item info
 * @param {number} request.body.product_id.required - Product ID
 * @param {number} request.body.quantity.required - Quantity
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.post("/add", auth, async (req, res) => {
  const { product_id, quantity } = req.body;

  const cart = await db.query("SELECT * FROM carts WHERE user_id=$1", [
    req.user.id,
  ]);
  const cartId = cart.rows[0].id;

  await db.query(
    `
        INSERT INTO cart_items(cart_id, product_id, quantity)
        VALUES($1,$2,$3)
        ON CONFLICT (cart_id, product_id)
        DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
    `,
    [cartId, product_id, quantity]
  );

  res.json({ message: "Item added" });
});

// Remove item
/**
 * DELETE /cart/:id
 * @summary Remove item from user cart
 * @tags Cart
 * @param {number} id.path.required - Item ID
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.delete("/:id", auth, async (req, res) => {
  await db.query("DELETE FROM cart_items WHERE id=$1", [req.params.id]);
  res.json({ message: "Item removed" });
});

// update item quantity
/**
 * PUT /cart/:id
 * @summary Update item quantity in user cart
 * @tags Cart
 * @param {number} id.path.required - Item ID
 * @param {number} quantity.body.required - Quantity
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.put("/:id", auth, async (req, res) => {
  const { quantity } = req.body;
  await db.query("UPDATE cart_items SET quantity=$1 WHERE id=$2", [
    quantity,
    req.params.id,
  ]);
  res.json({ message: "Item quantity updated" });
});

export default router;
