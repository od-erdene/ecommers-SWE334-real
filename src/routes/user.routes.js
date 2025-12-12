import express from "express";
import { db } from "../db.js";
import { auth } from "../middleware/auth.js";
import { role } from "../middleware/role.js";

const router = express.Router();

// GET all users (admin only)
router.get("/", auth, role("admin"), async (req, res) => {
    const result = await db.query("SELECT id, email, role FROM users");
    res.json(result.rows);
});

export default router;
