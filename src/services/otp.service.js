import nodemailer from "nodemailer";
import { db } from "../db.js";

export async function sendOTP(email) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Store OTP in DB with 5-minute expiration
  await db.query(
    "INSERT INTO otp_codes(email, otp, expires_at) VALUES($1,$2,NOW() + INTERVAL '5 minutes')",
    [email, otp]
  );

  // Create transporter
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: process.env.MAIL,
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    },
  });

  // Send email
  await transporter.sendMail({
    from: process.env.MAIL,
    to: email,
    subject: "Your OTP Code",
    text: `Your OTP: ${otp}`,
  });

  return otp;
}
