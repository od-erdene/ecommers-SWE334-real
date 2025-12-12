import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = express.Router();
/**
 * POST /auth/signup
 * @summary Register a new user
 * @tags Auth
 * @param {object} request.body.required - User info
 * @param {string} request.body.email.required - User email
 * @param {string} request.body.password.required - User password
 * @param {string} request.body.role - User role (optional)
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.post("/signup", async (req, res) => {
    try {
        const { email, password, role } = req.body;
        const hash = await bcrypt.hash(password, 10);

        await db.query(
            "INSERT INTO users(email, password, role) VALUES($1,$2,$3)",
            [email, hash, role || "user"]
        );

        res.json({ message: "User created" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
/**
 * POST /auth/login
 * @summary Login a user
 * @tags Auth
 * @param {object} request.body.required - User info
 * @param {string} request.body.email.required - User email
 * @param {string} request.body.password.required - User password
 * @return {object} 200 - success response
 * @return {object} 500 - server error
 */
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = (await db.query("SELECT * FROM users WHERE email=$1", [email])).rows[0];
        if (!user) return res.status(400).json({ error: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ error: "Wrong password" });

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "2d" }
        );

        res.json({ token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
