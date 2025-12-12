import express from "express";
import { db } from "../db.js";
import { auth } from "../middleware/auth.js";
const router = express.Router();


router.post("/", auth, async (req, res) => {
  try {
    const { cart_id, product_id, quantity } = req.body;
    const result = await db.query(
      "INSERT INTO cart_items(cart_id, product_id, quantity) VALUES($1, $2, $3) RETURNING *",
      [cart_id, product_id, quantity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.put("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const result = await db.query(
      "UPDATE cart_items SET quantity=$1 WHERE id=$2 RETURNING *",
      [quantity, id]
    );
    if (!result.rows.length)
      return res.status(404).json({ error: "Not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      "DELETE FROM cart_items WHERE id=$1 RETURNING *",
      [id]
    );
    if (!result.rows.length)
      return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted", item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.get("/:cart_id", auth, async (req, res) => {
  try {
    const { cart_id } = req.params;
    const result = await db.query("SELECT * FROM cart_items WHERE cart_id=$1", [
      cart_id,
    ]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
