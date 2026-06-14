'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import Swal from 'sweetalert2';
import styles from './line-callback.module.css';

type Status = 'idle' | 'exchanging' | 'success' | 'error';

export default function LineCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string>('กำลังเตรียมการ...');
  const [countdown, setCountdown] = useState<number>(2);
  const hasRun = useRef(false);

  // สร้าง redirectUri จากโดเมนจริง (กัน hardcode)
  const redirectUri = useMemo(() => {
    if (typeof window === 'undefined') return 'http://localhost:3000/line-callback';
    return `${window.location.origin}/line-callback`;
  }, []);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const code = searchParams.get('code');
    const state = searchParams.get('state'); // ใช้ตรวจสอบ/เก็บ log ได้ถ้าต้องการ

    if (!code) {
      setStatus('error');
      setMessage('ไม่พบรหัสยืนยัน (code) จาก LINE');
      Swal.fire({
        icon: 'error',
        title: 'ไม่พบ code จาก LINE',
        text: 'กรุณาลองเข้าสู่ระบบใหม่',
      });
      return;
    }

    // เริ่มแลก code เป็น token
    (async () => {
      try {
        setStatus('exchanging');
        setMessage('กำลังเชื่อมต่อ LINE และยืนยันตัวตน...');

        // ตั้ง timeout กันค้าง
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        const res = await fetch('http://localhost:5000/api/users/login-line', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirectUri, state }),
          signal: controller.signal,
          credentials: 'include',
        }).catch((err) => {
          // แปลง AbortError ให้อ่านง่าย
          if ((err as any).name === 'AbortError') {
            throw new Error('การเชื่อมต่อหมดเวลา (Timeout)');
          }
          throw err;
        });

        clearTimeout(timeout);

        if (!res?.ok) {
          const text = await res?.text();
          throw new Error(text || 'ไม่สามารถเข้าสู่ระบบด้วย LINE ได้');
        }

        const data = await res.json();

        if (data?.token) {
          // เก็บ token ลง cookie (1 วัน)
          Cookies.set('userToken', data.token, {
            expires: 1,
            sameSite: 'lax',
            secure: false, // โปรดเปลี่ยนเป็น true เมื่อรันบน https
          });

          setStatus('success');
          setMessage('เข้าสู่ระบบสำเร็จ กำลังพาไปยังหน้าจองนัด...');
          Swal.fire({
            icon: 'success',
            title: 'เข้าสู่ระบบสำเร็จ',
            timer: 1500,
            showConfirmButton: false,
          });

          // นับถอยหลังย้ายหน้า
          const t = setInterval(() => {
            setCountdown((c) => {
              if (c <= 1) {
                clearInterval(t);
                router.push('/appointment');
              }
              return c - 1;
            });
          }, 1000);
        } else {
          throw new Error(data?.message || 'ไม่สามารถเข้าสู่ระบบด้วย LINE ได้');
        }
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
          <LineLogo />
          <h1 className={styles.title}>เข้าสู่ระบบด้วย LINE</h1>
          <p className={styles.subtitle}>กำลังตรวจสอบข้อมูลเพื่อความปลอดภัย</p>
        </div>

        <div className={styles.content}>
          {status === 'idle' || status === 'exchanging' ? (
            <div className={styles.centerBox}>
              <div className={styles.spinner} />
              <p className={styles.statusText}>{message}</p>
              <p className={styles.tip}>ห้ามปิดหน้านี้ ระบบกำลังดำเนินการ…</p>
            </div>
          ) : null}

          {status === 'success' ? (
            <div className={styles.centerBox}>
              <div className={styles.successMark}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p className={styles.statusText}>{message}</p>
              <button
                className={styles.primaryBtn}
                onClick={() => router.push('/appointment')}
              >
                ไปหน้า “ตารางนัดหมาย” เลย ({countdown})
              </button>
            </div>
          ) : null}

          {status === 'error' ? (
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
                    // รีลองใหม่ (refresh ด้วยการเคลียร์ hasRun)
                    hasRun.current = false;
                    window.location.replace('/userlogin'); // กลับหน้าเข้าสู่ระบบ
                  }}
                >
                  กลับหน้าเข้าสู่ระบบ
                </button>
                <button
                  className={styles.ghostBtn}
                  onClick={() => window.location.reload()}
                >
                  ลองอีกครั้ง
                </button>
              </div>
              <p className={styles.helpText}>
                เคล็ดลับ: ตรวจสอบว่าไม่ได้ปิดการอนุญาต pop-up หรืออินเทอร์เน็ตล้มเหลวระหว่างทาง
              </p>
            </div>
          ) : null}
        </div>

        <div className={styles.footer}>
          <small>ระบบใช้เวลาเพียงไม่กี่วินาทีในการยืนยันตัวตนผ่าน LINE</small>
        </div>
      </div>
    </div>
  );
}

function LineLogo() {
  return (
    <div className={styles.logoWrap} aria-hidden="true">
      {/* LINE bubble (SVG) */}
      <svg viewBox="0 0 36 36">
        <path
          d="M18 3C9.163 3 2 9.268 2 16.96c0 5.274 3.345 9.85 8.278 12.203-.115.878-.736 4.5-4.725 6.837 0 0 5.457.036 9.033-3.019 1.127.18 2.295.275 3.414.275 8.837 0 16-6.268 16-13.96S26.837 3 18 3z"
          className={styles.lineBubble}
        />
        <text x="18" y="21" textAnchor="middle" className={styles.lineText}>
          LINE
        </text>
      </svg>
    </div>
  );
}
