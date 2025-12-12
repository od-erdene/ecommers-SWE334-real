import express from "express";
import { db } from "../db.js";
import { auth } from "../middleware/auth.js";
import { role } from "../middleware/role.js";

const router = express.Router();

/**
 * POST /categories
 * @summary Create a new category
 * @tags Categories
 * @param {object} request.body.required - Category info
 * @param {string} request.body.name.required - Category name
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.post("/", auth, role("admin"), async (req, res) => {
  try {
    const { name } = req.body;
    const result = await db.query(
      "INSERT INTO categories(name) VALUES($1) RETURNING *",
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * @summary Get all categories
 * @tags Categories
 * @return {object} 200 - List of categories
 * @return {object} 500 - server error
 */
router.get("/", async (_, res) => {
  try {
    const result = await db.query("SELECT * FROM categories ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * GET /categories/{id}
 * @summary Get a single category by ID
 * @tags Categories
 * @return {object} 200 - Category details
 * @return {object} 404 - Category not found
 * @return {object} 500 - server error
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query("SELECT * FROM categories WHERE id = $1", [
      id,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * PUT /categories/{id}
 * @summary Update a category by ID
 * @tags Categories
 * @param {integer} id.path.required - Category ID
 * @param {object} request.body.required - Category info
 * @param {string} request.body.name.required - Category name
 * @return {object} 200 - Updated category
 * @return {object} 404 - Category not found
 * @return {object} 500 - server error
 */
router.put("/:id", auth, role("admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const result = await db.query(
      "UPDATE categories SET name = $1 WHERE id = $2 RETURNING *",
      [name, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * delete /categories/{id}
 * @param {integer} id.path.required - Category ID
 * @summary Delete a category by ID
 * @tags Categories
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.delete("/:id", auth, role("admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      "DELETE FROM categories WHERE id = $1 RETURNING *",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json({ message: "Category deleted", category: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
