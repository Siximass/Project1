'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import Swal from 'sweetalert2';
import styles from './google-callback.module.css';

type Status = 'idle' | 'exchanging' | 'success' | 'error';

export default function GoogleCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string>('กำลังเตรียมการ...');
  const [countdown, setCountdown] = useState<number>(2);
  const hasRun = useRef(false);

  // สร้าง redirectUri อิงโดเมนจริง (ไม่ hardcode localhost)
  const redirectUri = useMemo(() => {
    if (typeof window === 'undefined') return 'http://localhost:3000/google-callback';
    return `${window.location.origin}/google-callback`;
  }, []);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const code = searchParams.get('code');

    if (!code) {
      setStatus('error');
      setMessage('ไม่พบรหัสยืนยัน (code) จาก Google');
      Swal.fire({ icon: 'error', title: 'ไม่พบ code จาก Google', text: 'กรุณาลองเข้าสู่ระบบใหม่' });
      return;
    }

    (async () => {
      try {
        setStatus('exchanging');
        setMessage('กำลังยืนยันตัวตนกับ Google...');

        // กันค้างด้วย timeout
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        const res = await fetch('http://localhost:5000/api/users/login-oauth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            code,
            redirectUri,
            provider: 'google',
          }),
          signal: controller.signal,
        }).catch((err) => {
          if ((err as any).name === 'AbortError') throw new Error('การเชื่อมต่อหมดเวลา (Timeout)');
          throw err;
        });

        clearTimeout(timeout);

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data?.token) {
          throw new Error(data?.message || 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้');
        }

        // เก็บ token 7 วัน (ตั้งค่าเพิ่มความปลอดภัย)
        Cookies.set('userToken', data.token, {
          expires: 7,
          sameSite: 'lax',
          secure: false, // ใช้งานจริงบน https เปลี่ยนเป็น true
        });

        setStatus('success');
        setMessage('เข้าสู่ระบบสำเร็จ กำลังพาไปยังหน้าจองนัด...');
        Swal.fire({ icon: 'success', title: 'เข้าสู่ระบบด้วย Google สำเร็จ', timer: 1500, showConfirmButton: false });

        const t = setInterval(() => {
          setCountdown((c) => {
            if (c <= 1) {
              clearInterval(t);
              router.push('/appointment');
            }
            return c - 1;
          });
        }, 1000);
      } catch (err: any) {
        setStatus('error');
        setMessage(err?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
        Swal.fire({
          icon: 'error',
          title: 'เข้าสู่ระบบล้มเหลว',
          text: err?.message || 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์',
        });
      }
    })();
  }, [redirectUri, router, searchParams]);

  return (
    <div className={styles.page}>
      <div className={styles.bg} />

      <div className={styles.card}>
        <div className={styles.header}>
          <GoogleMark />
          <h1 className={styles.title}>เข้าสู่ระบบด้วย Google</h1>
          <p className={styles.subtitle}>กำลังตรวจสอบข้อมูลเพื่อความปลอดภัย</p>
        </div>

        <div className={styles.content}>
          {(status === 'idle' || status === 'exchanging') && (
            <div className={styles.centerBox}>
              <div className={styles.spinner} />
              <p className={styles.statusText}>{message}</p>
              <p className={styles.tip}>ห้ามปิดหน้านี้ ระบบกำลังดำเนินการ…</p>
            </div>
          )}

          {status === 'success' && (
            <div className={styles.centerBox}>
              <div className={styles.successMark}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p className={styles.statusText}>{message}</p>
              <button className={styles.primaryBtn} onClick={() => router.push('/appointment')}>
                ไปหน้า “ตารางนัดหมาย” เลย ({countdown})
              </button>
            </div>
          )}

          {status === 'error' && (
            <div className={styles.centerBox}>
              <div className={styles.errorMark}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 8v5M12 17h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
                </svg>
              </div>
              <p className={styles.statusText}>{message}</p>
              <div className={styles.btnRow}>
                <button
                  className={styles.primaryBtn}
                  onClick={() => {
                    window.location.replace('/userlogin');
                  }}
                >
                  กลับหน้าเข้าสู่ระบบ
                </button>
                <button className={styles.ghostBtn} onClick={() => window.location.reload()}>
                  ลองอีกครั้ง
                </button>
              </div>
              <p className={styles.helpText}>
                เคล็ดลับ: ตรวจสอบว่าไม่ได้ปิดการอนุญาต pop-up และเครือข่ายอินเทอร์เน็ตปกติ
              </p>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <small>ระบบใช้เวลาเพียงไม่กี่วินาทีในการยืนยันตัวตนผ่าน Google</small>
        </div>
      </div>
    </div>
  );
}

function GoogleMark() {
  // โลโก้ Google แบบ 4 สีในกรอบโกลว์
  return (
    <div className={styles.logoWrap} aria-hidden="true">
      <svg viewBox="0 0 48 48" className={styles.gLogo}>
        <path
          d="M43.611 20.083H24.5v7.834h10.966c-1.39 4.35-5.2 7.488-10.966 7.488-6.69 0-12.117-5.426-12.117-12.117s5.426-12.117 12.117-12.117c3.045 0 5.818 1.133 7.957 2.985l5.549-5.549C34.484 6.155 29.757 4.25 24.5 4.25 13.354 4.25 4.25 13.354 4.25 24.5S13.354 44.75 24.5 44.75c11.084 0 20.25-9.166 20.25-20.25 0-1.347-.147-2.66-.416-3.917z"
          fill="#FFC107"
        />
        <path d="M6.306 14.691l6.438 4.722c1.739-4.19 5.879-7.131 10.756-7.131 3.045 0 5.818 1.133 7.957 2.985l5.549-5.549C34.484 6.155 29.757 4.25 24.5 4.25c-7.84 0-14.53 4.484-18.194 10.441z" fill="#FF3D00" />
        <path d="M24.5 44.75c5.22 0 9.984-1.973 13.57-5.184l-6.249-5.291c-2.043 1.357-4.652 2.157-7.32 2.157-5.754 0-10.562-3.866-11.982-9.08l-6.53 5.033C9.58 40.08 16.448 44.75 24.5 44.75z" fill="#4CAF50" />
        <path d="M43.611 20.083H24.5v7.834h10.966c-.684 2.134-2.103 3.941-4.08 5.021l6.249 5.291C39.522 39.435 44.75 34.772 44.75 24.5c0-1.347-.147-2.66-.416-3.917z" fill="#1976D2" />
      </svg>
    </div>
  );
}
