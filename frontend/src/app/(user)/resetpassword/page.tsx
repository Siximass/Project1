'use client';

import React, { useState } from 'react';
import styles from './resetpassword.module.css';
import Link from 'next/link';
import Swal from 'sweetalert2';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const API_BASE_URL = 'http://localhost:5000/api/users';

export default function ResetPasswordPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'กรุณากรอกอีเมล',
        confirmButtonColor: '#000066',
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: 'error',
          title: 'ไม่สำเร็จ',
          text: result.message || 'ไม่สามารถส่ง OTP ได้',
          confirmButtonColor: '#000066',
        });
        return;
      }

      Swal.fire({
        icon: 'success',
        title: 'ส่ง OTP แล้ว',
        text: 'กรุณาตรวจสอบอีเมลของคุณ',
        confirmButtonColor: '#000066',
      });

      setStep(2);
    } catch (err) {
      console.error(err);

      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
        confirmButtonColor: '#000066',
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'กรุณากรอก OTP',
        confirmButtonColor: '#000066',
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: 'error',
          title: 'OTP ไม่ถูกต้อง',
          text: result.message || 'กรุณาตรวจสอบ OTP อีกครั้ง',
          confirmButtonColor: '#000066',
        });
        return;
      }

      setResetToken(result.token);

      Swal.fire({
        icon: 'success',
        title: 'ยืนยัน OTP สำเร็จ',
        text: 'กรุณาตั้งรหัสผ่านใหม่',
        confirmButtonColor: '#000066',
      });

      setStep(3);
    } catch (err) {
      console.error(err);

      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
        confirmButtonColor: '#000066',
      });
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;

    if (!passwordRegex.test(password)) {
      Swal.fire({
        icon: 'error',
        title: 'รหัสผ่านไม่ปลอดภัย',
        text: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว และต้องมีทั้งตัวอักษรและตัวเลข',
        confirmButtonColor: '#000066',
      });
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'รหัสผ่านไม่ตรงกัน',
        text: 'กรุณากรอกให้ตรงกันทั้งสองช่อง',
        confirmButtonColor: '#000066',
      });
      return;
    }

    if (!resetToken) {
      Swal.fire({
        icon: 'error',
        title: 'ไม่พบสิทธิ์รีเซ็ตรหัสผ่าน',
        text: 'กรุณายืนยัน OTP ใหม่อีกครั้ง',
        confirmButtonColor: '#000066',
      });
      setStep(2);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: resetToken,
          new_password: password,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: 'error',
          title: 'ไม่สำเร็จ',
          text: result.message || 'ไม่สามารถรีเซ็ตรหัสผ่านได้',
          confirmButtonColor: '#000066',
        });
        return;
      }

      await Swal.fire({
        icon: 'success',
        title: 'รีเซ็ตรหัสผ่านสำเร็จ',
        text: 'คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้แล้ว',
        confirmButtonColor: '#000066',
      });

      window.location.href = '/userlogin';
    } catch (err) {
      console.error(err);

      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
        confirmButtonColor: '#000066',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <form
        className={styles.form}
        onSubmit={
          step === 1 ? requestOtp : step === 2 ? verifyOtp : resetPassword
        }
      >
        <h1 className={styles.title}>รีเซ็ตรหัสผ่าน</h1>

        <div className={styles.stepBox}>
          <span className={step >= 1 ? styles.activeStep : styles.step}>1</span>
          <span className={styles.line}></span>
          <span className={step >= 2 ? styles.activeStep : styles.step}>2</span>
          <span className={styles.line}></span>
          <span className={step >= 3 ? styles.activeStep : styles.step}>3</span>
        </div>

        {step === 1 && (
          <>
            <p className={styles.description}>
              กรอกอีเมลที่ใช้สมัครสมาชิก เพื่อรับรหัส OTP สำหรับตั้งรหัสผ่านใหม่
            </p>

            <input
              type="email"
              placeholder="กรอกอีเมลของคุณ"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={styles.input}
            />

            <button type="submit" className={styles.button} disabled={loading}>
              {loading ? 'กำลังส่ง OTP...' : 'ส่ง OTP'}
            </button>

            <Link href="/userlogin" className={styles.backButton}>
              ย้อนกลับ
            </Link>
          </>
        )}

        {step === 2 && (
          <>
            <p className={styles.description}>
              กรุณากรอก OTP ที่ส่งไปยังอีเมล
              <br />
              <b>{email}</b>
            </p>

            <input
              type="text"
              inputMode="numeric"
              placeholder="กรอก OTP 6 หลัก"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              required
              maxLength={6}
              className={styles.input}
            />

            <button type="submit" className={styles.button} disabled={loading}>
              {loading ? 'กำลังตรวจสอบ...' : 'ยืนยัน OTP'}
            </button>

            <button
              type="button"
              className={styles.backButton}
              onClick={() => {
                setOtp('');
                setStep(1);
              }}
            >
              กลับไปแก้อีเมล
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <p className={styles.description}>
              กรุณาตั้งรหัสผ่านใหม่ของคุณ
            </p>

            <div className={styles.passwordInputWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="รหัสผ่านใหม่"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={styles.input}
              />

              <span
                className={styles.togglePasswordIcon}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <div className={styles.passwordInputWrapper}>
              <input
                type={showConfirm ? 'text' : 'password'}
                placeholder="ยืนยันรหัสผ่านใหม่"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className={styles.input}
              />

              <span
                className={styles.togglePasswordIcon}
                onClick={() => setShowConfirm((prev) => !prev)}
              >
                {showConfirm ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button type="submit" className={styles.button} disabled={loading}>
              {loading ? 'กำลังบันทึก...' : 'เปลี่ยนรหัสผ่าน'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}