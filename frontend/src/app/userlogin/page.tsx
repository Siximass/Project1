'use client';

import { useState, useEffect } from 'react';
import styles from './userlogin.module.css';
import ReCAPTCHA from 'react-google-recaptcha';
import { FcGoogle } from 'react-icons/fc';
import { FaLine, FaEye, FaEyeSlash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '';
const USER_HOME_PATH = process.env.NEXT_PUBLIC_USER_HOME_PATH || '/appointment';
const ADMIN_HOME_PATH = process.env.NEXT_PUBLIC_ADMIN_HOME_PATH || '/admins';

export default function LoginPage() {
  const [hasMounted, setHasMounted] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const [province, setProvince] = useState('');
  const [provinces, setProvinces] = useState<string[]>([]);

  const [showPassword, setShowPassword] = useState(false);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const router = useRouter();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      setIsSignUp(false);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetch(`${API_BASE}/api/provinces`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Province API error: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        const names = Array.isArray(data)
          ? data
              .map((item: any) => {
                if (typeof item === 'string') return item;
                return item.name_th || item.name || item.province_name || '';
              })
              .filter(Boolean)
          : [];

        setProvinces(names);
      })
      .catch((err) => {
        console.error('Fetch provinces error:', err);
        setProvinces([]);
      });
  }, []);

  if (!hasMounted) return null;

  const readResponseJson = async (res: Response) => {
    try {
      return await res.json();
    } catch {
      return {};
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE}/api/google/login`;
  };

  const handleLineLogin = () => {
    window.location.href = `${API_BASE}/api/line/login`;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const data: Record<string, any> = Object.fromEntries(formData.entries());

    const password = data.password as string;
    const confirmPassword = data.confirm_password as string;
    const email = data.email as string;

    if (RECAPTCHA_SITE_KEY && !captchaToken) {
      Swal.fire({
        icon: 'error',
        title: 'กรุณายืนยันตัวตน',
        text: 'โปรดยืนยันว่าไม่ใช่บอท',
      });
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'รหัสผ่านไม่ตรงกัน',
        text: 'กรุณากรอกให้ตรงกัน',
      });
      return;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;
    if (!passwordRegex.test(password)) {
      Swal.fire({
        icon: 'error',
        title: 'รหัสผ่านไม่ถูกต้อง',
        text: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว และมีตัวอักษรและตัวเลข',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: 'error',
        title: 'อีเมลไม่ถูกต้อง',
        text: 'กรุณากรอกอีเมลที่ถูกต้อง',
      });
      return;
    }

    data.province = province;
    data.captcha = captchaToken || '';
    delete data.confirm_password;

    try {
      const res = await fetch(`${API_BASE}/api/users/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      const result = await readResponseJson(res);

      if (res.ok) {
        Swal.fire({
          icon: 'success',
          title: 'สมัครสมาชิกสำเร็จ',
          text: 'กรุณาเข้าสู่ระบบ',
          timer: 1800,
          showConfirmButton: false,
        });

        setTimeout(() => {
          setIsSignUp(false);
          form.reset();
          setProvince('');
          setCaptchaToken(null);
        }, 1800);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'สมัครไม่สำเร็จ',
          text: result.error || result.message || 'สมัครสมาชิกไม่สำเร็จ',
        });
      }
    } catch (err) {
      console.error('Register error:', err);
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้',
      });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/api/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });

      const result = await readResponseJson(res);

      if (res.ok) {
        const remember = (
          document.getElementById('rememberMe') as HTMLInputElement | null
        )?.checked;

        const role = result.user?.role || result.user?.user_role;

        if (role === 'user') {
          Cookies.set('userToken', result.token, {
            expires: remember ? 7 : 1,
            sameSite: 'lax',
          });

          Swal.fire({
            icon: 'success',
            title: 'เข้าสู่ระบบสำเร็จ',
            text: `ยินดีต้อนรับ ${
              result.user?.username || result.user?.email || ''
            }`,
            timer: 1500,
            showConfirmButton: false,
          });

          setTimeout(() => {
            router.push(USER_HOME_PATH);
          }, 1600);
        } else {
          Cookies.set('adminToken', result.token, {
            expires: remember ? 7 : 1,
            sameSite: 'lax',
          });

          Swal.fire({
            icon: 'success',
            title: 'เข้าสู่ระบบสำเร็จ',
            text: `ยินดีต้อนรับ ${
              result.user?.username || result.user?.email || ''
            }`,
            timer: 1500,
            showConfirmButton: false,
          });

          setTimeout(() => {
            router.push(ADMIN_HOME_PATH);
          }, 1600);
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'เข้าสู่ระบบไม่สำเร็จ',
          text: result.error || result.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
        });
      }
    } catch (err) {
      console.error('Login error:', err);
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
      });
    }
  };

  const loginForm = (
    <form className={styles.formStyle} onSubmit={handleLogin}>
      <h1 className={styles.formTitle}>เข้าสู่ระบบ</h1>

      <input
        type="text"
        name="username"
        placeholder="อีเมล หรือ Username"
        required
        className={styles.formInput}
        value={loginUsername}
        onChange={(e) => setLoginUsername(e.target.value)}
      />

      <div className={styles.passwordInputWrapper}>
        <input
          type={showPassword ? 'text' : 'password'}
          name="password"
          placeholder="รหัสผ่าน"
          required
          className={styles.formInput}
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
        />

        <span
          className={styles.togglePasswordIcon}
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      <div className={styles.rememberMeContainer}>
        <input
          type="checkbox"
          id="rememberMe"
          className={styles.rememberMeCheckbox}
        />
        <label htmlFor="rememberMe" className={styles.rememberMeLabel}>
          จดจำการเข้าสู่ระบบ
        </label>
      </div>

      <Link href="/resetpassword" className={styles.forgotPasswordLink}>
        ลืมรหัสผ่าน?
      </Link>

      <div className={styles.socialLoginButtons}>
        <button
          type="button"
          onClick={handleGoogleLogin}
          className={styles.iconCircleButton}
        >
          <FcGoogle size={40} />
        </button>

        <button
          type="button"
          onClick={handleLineLogin}
          className={styles.iconCircleButton}
        >
          <FaLine size={40} color="#06C755" />
        </button>
      </div>

      <button type="submit" className={styles.formButton}>
        Login
      </button>
    </form>
  );

  const registerForm = (
    <form
      id="registerForm"
      className={styles.formStyle}
      onSubmit={handleRegister}
    >
      <h1 className={styles.formTitle}>สมัครสมาชิก</h1>

      <select name="title" required className={styles.formInput}>
        <option value="">เลือกคำนำหน้า</option>
        <option value="นาย">นาย</option>
        <option value="นางสาว">นางสาว</option>
        <option value="นาง">นาง</option>
        <option value="เด็กชาย">เด็กชาย</option>
        <option value="เด็กหญิง">เด็กหญิง</option>
      </select>

      <input
        name="first_name"
        placeholder="ชื่อจริง"
        required
        className={styles.formInput}
      />

      <input
        name="last_name"
        placeholder="นามสกุล"
        required
        className={styles.formInput}
      />

      <input
        type="text"
        name="national_id"
        placeholder="เลขบัตรประชาชน"
        pattern="\d{13}"
        maxLength={13}
        required
        className={styles.formInput}
        onInput={(e) => {
          const t = e.currentTarget;
          t.value = t.value.replace(/\D/g, '').slice(0, 13);
        }}
      />

      <input
        type="tel"
        name="phone"
        placeholder="เบอร์โทรศัพท์"
        required
        className={styles.formInput}
        inputMode="numeric"
        maxLength={10}
        pattern="[0-9]{10}"
        title="กรุณากรอกเบอร์โทรศัพท์เป็นตัวเลข 10 หลัก"
        onInput={(e) => {
          const t = e.currentTarget;
          t.value = t.value.replace(/\D/g, '').slice(0, 10);
        }}
      />

      <textarea
        name="address"
        placeholder="ที่อยู่"
        rows={3}
        required
        className={styles.formInput}
      />

      <select
        name="province"
        value={province}
        onChange={(e) => setProvince(e.target.value)}
        required={provinces.length > 0}
        className={styles.formInput}
      >
        <option value="">
          {provinces.length > 0 ? 'เลือกจังหวัด' : 'ไม่พบข้อมูลจังหวัด'}
        </option>

        {provinces.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      <input
        type="date"
        name="birth_date"
        required
        className={styles.formInput}
      />

      <input
        type="email"
        name="email"
        placeholder="อีเมล"
        required
        className={styles.formInput}
      />

      <div className={styles.passwordInputWrapper}>
        <input
          type={showPassword ? 'text' : 'password'}
          name="password"
          placeholder="รหัสผ่าน (อย่างน้อย 6 ตัว มีตัวอักษรและตัวเลข)"
          required
          className={styles.formInput}
        />

        <span
          className={styles.togglePasswordIcon}
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      <input
        type={showPassword ? 'text' : 'password'}
        name="confirm_password"
        placeholder="ยืนยันรหัสผ่าน"
        required
        className={styles.formInput}
      />

      {RECAPTCHA_SITE_KEY && (
        <ReCAPTCHA
          sitekey={RECAPTCHA_SITE_KEY}
          onChange={(token) => setCaptchaToken(token)}
        />
      )}

      <button
        type="submit"
        className={`${styles.formButton} ${styles.btnOval}`}
      >
        สมัครสมาชิก
      </button>
    </form>
  );

  return (
    <div
      className={`${styles.container} ${
        isSignUp && !isMobile ? styles.containerRightPanelActive : ''
      }`}
    >
      {isMobile ? (
        <div className={styles.mobileWrapper}>
          <div className={styles.toggleButtons}>
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className={styles.formButton}
              style={{
                marginRight: '10px',
                backgroundColor: isSignUp ? '#aaa' : '#000066',
              }}
            >
              เข้าสู่ระบบ
            </button>

            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className={styles.formButton}
              style={{
                backgroundColor: isSignUp ? '#000066' : '#aaa',
              }}
            >
              สมัครสมาชิก
            </button>
          </div>

          <div className={styles.formContainer}>
            {isSignUp ? registerForm : loginForm}
          </div>
        </div>
      ) : (
        <>
          <div className={`${styles.formContainer} ${styles.signUpContainer}`}>
            {registerForm}
          </div>

          <div className={`${styles.formContainer} ${styles.signInContainer}`}>
            {loginForm}
          </div>

          <div className={styles.overlayContainer}>
            <div className={styles.overlay}>
              <div className={`${styles.overlayPanel} ${styles.overlayLeft}`}>
                <p className={styles.formTitle}>
                  หากมีบัญชีอยู่แล้ว
                  <br />
                  กรุณาเข้าสู่ระบบ
                </p>

                <button
                  type="button"
                  className={`${styles.formButton} ${styles.ghostButton}`}
                  onClick={() => setIsSignUp(false)}
                >
                  Login
                </button>
              </div>

              <div className={`${styles.overlayPanel} ${styles.overlayRight}`}>
                <h1 className={styles.formTitle}>สมัครสมาชิก</h1>

                <button
                  type="button"
                  className={`${styles.formButton} ${styles.ghostButton}`}
                  onClick={() => setIsSignUp(true)}
                >
                  Register
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}