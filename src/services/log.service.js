import { db } from "../db.js";

/**
 * Save an error log to the database
 * @param {Error} error - The error object
 * @param {string} endpoint - The endpoint that caused the error
 * @param {string|null} userId - Optional user ID
 */
export const saveLog = async (error, endpoint, userId = null) => {
  try {
    await db.query(
      "INSERT INTO logs(error_type, endpoint, user_id, created_at) VALUES($1, $2, $3, NOW())",
      [error.message, endpoint, userId]
    );
  } catch (err) {
    console.error("Failed to save log:", err);
  }
};
