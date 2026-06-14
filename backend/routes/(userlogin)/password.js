// routes/(userlogin)/password.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const pool = require("../../tools/db");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_for_local";
const EXPIRE_MIN = Number(process.env.RESET_TOKEN_EXPIRE_MIN || 10);

// อ่านค่าจาก .env รองรับทั้ง SMTP_* และ MAIL_*
const SMTP_HOST = process.env.SMTP_HOST || process.env.MAIL_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT || process.env.MAIL_PORT || 587);
const SMTP_USER = process.env.SMTP_USER || process.env.MAIL_USER;
const SMTP_PASS = process.env.SMTP_PASS || process.env.MAIL_PASS;
const MAIL_FROM = process.env.MAIL_FROM || SMTP_USER;

function genOTP() {
  return String(Math.floor(100000 + Math.random() * 900000)).slice(-6);
}

function makeTransport() {
  const isSSL = SMTP_PORT === 465;

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: isSSL,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

/**
 * POST /api/users/forgot-password/request
 * body { email }
 */
router.post("/forgot-password/request", async (req, res) => {
  const raw = (req.body?.email || "").trim();
  const email = raw.toLowerCase();

  if (!email) {
    return res.status(400).json({ message: "กรุณาระบุอีเมล" });
  }

  let client;

  try {
    client = await pool.connect();
  } catch (e) {
    console.error("forgot-password/request DB connect failed:", e.message);
    return res.status(500).json({ message: "เชื่อมต่อฐานข้อมูลไม่สำเร็จ" });
  }

  try {
    const { rows } = await client.query(
      `
      SELECT user_id, email, password_hash
      FROM clinic.users
      WHERE lower(email) = $1
      LIMIT 1
      `,
      [email]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "ไม่พบบัญชีอีเมลนี้ในระบบ" });
    }

    if (!rows[0].password_hash) {
      return res.status(400).json({
        message:
          "บัญชีนี้ลงทะเบียนด้วย Google/LINE ไม่สามารถรีเซ็ตผ่านอีเมลได้",
      });
    }

    const otp = genOTP();
    const token = jwt.sign(
      {
        uid: rows[0].user_id,
        email,
        action: "pwd_reset",
      },
      JWT_SECRET,
      {
        expiresIn: `${EXPIRE_MIN}m`,
      }
    );

    const expiresAt = new Date(Date.now() + EXPIRE_MIN * 60 * 1000);

    await client.query("BEGIN");

    await client.query(
      `
      DELETE FROM clinic.password_reset_otps
      WHERE lower(email) = $1
      `,
      [email]
    );

    await client.query(
      `
      INSERT INTO clinic.password_reset_otps (email, otp, token, expires_at)
      VALUES ($1, $2, $3, $4)
      `,
      [email, otp, token, expiresAt]
    );

    await client.query("COMMIT");

    console.log(
      `[OTP] Generated for ${email}, OTP=${otp}, expires in ${EXPIRE_MIN}min`
    );
    console.log(
      `[SMTP] Attempting to send via ${SMTP_HOST}:${SMTP_PORT} as ${SMTP_USER}`
    );

    const transporter = makeTransport();

    await transporter.sendMail({
      to: email,
      from: MAIL_FROM,
      subject: "รหัส OTP สำหรับรีเซ็ตรหัสผ่าน",
      html: `
        <p>รหัส OTP ของคุณคือ <b style="font-size:18px">${otp}</b></p>
        <p>รหัสมีอายุ ${EXPIRE_MIN} นาที</p>
      `,
    });

    console.log(`[SMTP] Email sent successfully to ${email}`);

    res.json({
      message: "ส่ง OTP แล้ว",
      email,
    });
  } catch (e) {
    try {
      await client.query("ROLLBACK");
    } catch {}

    console.error("===== forgot-password/request ERROR =====");
    console.error("Email:", email);
    console.error("Error Code:", e.code);
    console.error("Error Message:", e.message);
    console.error("Error Detail:", e.detail || "N/A");
    console.error("Stack:", e.stack);
    console.error("=========================================");

    res.status(500).json({
      message: e.detail || e.message || "เกิดข้อผิดพลาด",
    });
  } finally {
    if (client) client.release();
  }
});

/**
 * POST /api/users/forgot-password/verify
 * body { email, otp }
 */
router.post("/forgot-password/verify", async (req, res) => {
  try {
    const rawEmail = (req.body?.email || "").trim();
    const email = rawEmail.toLowerCase();
    const otp = String(req.body?.otp || "").trim();

    if (!email || !otp) {
      return res.status(400).json({ message: "ข้อมูลไม่ครบ" });
    }

    const r = await pool.query(
      `
      SELECT token, expires_at
      FROM clinic.password_reset_otps
      WHERE lower(email) = $1
        AND otp = $2
      LIMIT 1
      `,
      [email, otp]
    );

    if (!r.rowCount) {
      return res.status(400).json({ message: "OTP ไม่ถูกต้อง" });
    }

    const row = r.rows[0];

    if (new Date(row.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ message: "OTP หมดอายุ" });
    }

    res.json({
      token: row.token,
      email,
    });
  } catch (e) {
    console.error("forgot-password/verify error:", e);
    res.status(500).json({ message: "เกิดข้อผิดพลาด" });
  }
});

/**
 * POST /api/users/forgot-password/reset
 * body { token, new_password }
 */
router.post("/forgot-password/reset", async (req, res) => {
  try {
    const { token, new_password } = req.body || {};

    if (!token || !new_password) {
      return res.status(400).json({ message: "ข้อมูลไม่ครบ" });
    }

    let payload;

    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(400).json({ message: "โทเคนไม่ถูกต้องหรือหมดอายุ" });
    }

    if (payload.action !== "pwd_reset") {
      return res.status(400).json({ message: "โทเคนไม่ถูกต้อง" });
    }

    const email = String(payload.email || "").toLowerCase();

    const check = await pool.query(
      `
      SELECT 1
      FROM clinic.password_reset_otps
      WHERE lower(email) = $1
        AND token = $2
      LIMIT 1
      `,
      [email, token]
    );

    if (!check.rowCount) {
      return res.status(400).json({ message: "ไม่พบสิทธิ์รีเซ็ต" });
    }

    const hash = await bcrypt.hash(new_password, 10);

    await pool.query(
      `
      UPDATE clinic.users
      SET password_hash = $1
      WHERE lower(email) = $2
      `,
      [hash, email]
    );

    await pool.query(
      `
      DELETE FROM clinic.password_reset_otps
      WHERE lower(email) = $1
      `,
      [email]
    );

    res.json({ message: "รีเซ็ตรหัสผ่านสำเร็จ" });
  } catch (e) {
    console.error("forgot-password/reset error:", e);
    res.status(500).json({ message: "เกิดข้อผิดพลาด" });
  }
});

module.exports = router;