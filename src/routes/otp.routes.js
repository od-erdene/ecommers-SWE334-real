import express from "express";
import { sendOTP } from "../services/otp.service.js";
import { db } from "../db.js";

const router = express.Router();

router.post("/verify", async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  try {
    // Check if OTP exists and is not expired
    const result = await db.query(
      "SELECT * FROM otp_codes WHERE email=$1 AND otp=$2 AND expires_at > NOW()",
      [email, otp]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Optional: Delete OTP after successful verification
    await db.query("DELETE FROM otp_codes WHERE email=$1 AND otp=$2", [email, otp]);

    return res.status(200).json({ message: "OTP verified successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/send", async (req, res) => {
  const { email } = req.body;
  try {
    const otp = await sendOTP(email);
    res.status(200).json({ message: "OTP sent successfully", otp });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
});

export default router;
