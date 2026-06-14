'use client';
import styles from '@/app/component/template.module.css';
import { Home, User, Info, Calendar, MessageCircle, HelpCircle, Settings, LogOut, Menu } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from "next/link";

function UserProfile({ image }: { image?: string }) {
  return (
    <>
      {image ? (
        <Image
          src={image}
          alt="รูปโปรไฟล์"
          width={56}
          height={56}
          className={styles.avatar}
        />
      ) : (
        <div className={styles.iconCircle}>
          <User size={32} />
        </div>
      )}
    </>
  );
}

export default function SideBar() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleSidebar = () => { setIsOpen(!isOpen); };
  const closeSidebar = () => setIsOpen(false)
  const router = useRouter();

  // ใส่ path ภาพโปรไฟล์จริงตรงนี้ ถ้าไม่มีให้ปล่อย undefined
  const profileImage = undefined; // หรือ '/img/profile.jpg'

  return (
    <>
      {/* ปุ่มแฮมเบอร์เกอร์ (มุมขวาบน มือถือเท่านั้น) */}
      <button className={styles.menuButton} onClick={toggleSidebar}>
        <Menu size={28} />
      </button>
      {/* ✅ Overlay สำหรับปิดเมื่อคลิกนอก */}
      {isOpen && <div className={styles.overlay} onClick={closeSidebar}></div>}
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
        <div className={styles.profileSection}>
          <UserProfile image={profileImage} />
          <div className={styles.user}>
            <div className={styles.userName}><p>ชื่อ</p></div>
            <div className={styles.userName}><p>นามสกุล</p></div>
          </div>
        </div>

        <nav className={styles.navLinks}>
          <div className={styles.navGroup}>
            <Link href="/" className={styles.navItem} onClick={closeSidebar}><Home size={20} /><p>หน้าหลัก</p></Link>
            <Link href="/" className={styles.navItem} onClick={closeSidebar}><User size={20} /><p>บริการ</p></Link>
            <Link href="/aboutus" className={styles.navItem} onClick={closeSidebar}><Info size={20} /><p>เกี่ยวกับ</p></Link>
            <Link href="/pending" className={styles.navItem} onClick={closeSidebar}><Calendar size={20} /><p>นัดหมาย</p></Link>
            <Link href="/" className={styles.navItem} onClick={closeSidebar}><MessageCircle size={20} /><p>ข้อความ</p></Link>
            <Link href="/" className={styles.navItem} onClick={closeSidebar}><HelpCircle size={20} /><p>ช่วยเหลือ</p></Link>
          </div>

          <div className={styles.navBottom}>
            <Link href="/" className={styles.navItem} onClick={closeSidebar}><Settings size={20} /><p>ตั้งค่า</p></Link>
            <Link href="/" className={styles.navItem} onClick={closeSidebar}><LogOut size={20} /><p>ออกจากระบบ</p></Link>
          </div>
        </nav>
      </aside>
    </>
  );
}
