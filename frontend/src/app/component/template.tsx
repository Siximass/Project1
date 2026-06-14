'use client';

import styles from '@/app/component/template.module.css';
import Image from 'next/image';
// import userPic from '@/public/img/doctorface.jpg'; // ตัวอย่างภาพโปรไฟล์
import { Home, User, Info, Calendar, MessageCircle, HelpCircle, Settings, LogOut } from 'lucide-react';

export default function TemplatePage() {
  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <div className={styles.logoSection}>
          <Image src="/img/logo.png" alt="logo" width={36} height={36} />
          <span className={styles.logoText}>คลินิกหมอปิยะพันธ์</span>
        </div>
        <div className={styles.hamburger}>
          <div className={styles.bar}></div>
          <div className={styles.bar}></div>
          <div className={styles.bar}></div>
        </div>
      </header>

      <aside className={styles.sidebar}>
        <div className={styles.profileSection}>
          {/* <Image src={userPic} alt="user" className={styles.profileImage} /> */}
          <div className={styles.userName}>ชื่อ–นามสกุล</div>
        </div>
        <nav className={styles.navLinks}>
          <a><Home size={20}/> หน้าหลัก</a>
          <a><User size={20}/> บริการ</a>
          <a><Info size={20}/> เกี่ยวกับ</a>
          <a><Calendar size={20}/> นัดหมาย</a>
          <a><MessageCircle size={20}/> ข้อความ</a>
          <a><HelpCircle size={20}/> ช่วยเหลือ</a>
          <a><Settings size={20}/> ตั้งค่า</a>
          <a><LogOut size={20}/> ออกจากระบบ</a>
        </nav>
      </aside>

      <main className={styles.mainContent}>
        {/* เนื้อหาหลักตรงนี้ */}
      </main>

      <footer className={styles.footer}>
        © 2025 คลินิกหมอปิยะพันธ์. All rights reserved.
      </footer>
    </div>
  );
}
