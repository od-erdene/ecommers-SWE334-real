import { db } from "../db.js";
import { role } from "../middleware/role.js";
import express from "express";
import { auth } from "../middleware/auth.js";
const router = express.Router();

// =================== LOGS ===================

router.get("/logs", auth, role("admin"), async (_, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM logs ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/test", async (req, res) => {
  try {
    const testError = new Error("This is a test log");
    const testEndpoint = "/logs/test";
    const testUserId = 1; // you can change or pass dynamically

    await db.query(
      "INSERT INTO logs(error_type, endpoint, user_id, created_at) VALUES($1, $2, $3, NOW())",
      [testError.message, testEndpoint, testUserId]
    );

    res.json({ message: "Test log saved successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to save test log" });
  }
});

// GET /logs/test-error - force a 500 error
router.get("/test-error", (req, res) => {
  // Simulate an unhandled server error
  throw new Error("This is a test 500 error");
});

export default router;
