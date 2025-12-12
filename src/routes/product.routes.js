import express from "express";
import { db } from "../db.js";
import { auth } from "../middleware/auth.js";
import { role } from "../middleware/role.js";

const router = express.Router();

// Create product (admin)
/**
 * @route GET /products
 * @group Products - Operations about products
 * @returns {object} 200 - List of products
 */
router.post("/", auth, role("admin"), async (req, res) => {
    const { name, price, stock, category_id, description, image_url } = req.body;
    const result = await db.query(
        `INSERT INTO products(name, price, stock, category_id, description, image_url)
         VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
        [name, price, stock, category_id, description, image_url]
    );
    res.json(result.rows[0]);
});

// Get all products
router.get("/", async (req, res) => {
    const result = await db.query(`
        SELECT p.*, c.name AS category 
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
    `);
    res.json(result.rows);
});

// Get single product
router.get("/:id", async (req, res) => {
    const result = await db.query("SELECT * FROM products WHERE id=$1", [req.params.id]);
    res.json(result.rows[0]);
});

// Update product (admin)
router.put("/:id", auth, role("admin"), async (req, res) => {
    const { name, price, stock, category_id, description, image_url } = req.body;
    const result = await db.query(
        `UPDATE products SET 
            name=$1, price=$2, stock=$3, category_id=$4, 
            description=$5, image_url=$6 
         WHERE id=$7 RETURNING *`,
        [name, price, stock, category_id, description, image_url, req.params.id]
    );
    res.json(result.rows[0]);
});

// Delete product (admin)
router.delete("/:id", auth, role("admin"), async (req, res) => {
    await db.query("DELETE FROM products WHERE id=$1", [req.params.id]);
    res.json({ message: "Product deleted" });
});

export default router;
