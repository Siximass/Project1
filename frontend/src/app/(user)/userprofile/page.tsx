'use client';

import { useState } from 'react';
import styles from './userprofile.module.css';

export default function UserprofilePage() {
  const [isEditing, setIsEditing] = useState(false);

  const [user, setUser] = useState({
    fullName: 'สิริมาส หมื่นหาวงค์',
    nickname: 'บริม',
    citizenId: '1234567890123',
    passport: '',
    birthDate: '01-01-2000',
    age: '25',
    nationality: 'ไทย',
    race: 'ไทย',
    status: 'โสด',
    bloodType: 'AB',
  });

  const handleChange = (field: string, value: string) => {
    setUser((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    console.log('บันทึกข้อมูล:', user);
    setIsEditing(false);
    // TODO: เพิ่ม fetch PUT API ที่นี่
  };

  const handleCancel = () => {
    setIsEditing(false);
    // TODO: ดึงข้อมูลล่าสุดอีกครั้งหากต้องการ reset
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.main}>
        {/* ซ้าย: รูปโปรไฟล์ */} 
        <div className={styles.leftPanel}>
          <div className={styles.headerRow}>
            <h2 className={styles.heading}>ประวัติส่วนตัว</h2>
          </div>
          <div className={styles.profileContainer}>
            <div className={styles.profileIcon} />
            <div className={styles.patientId}>รหัสผู้ป่วย: xxxxxx</div>
            {isEditing ? (
              <>
                <button className={styles.editProfileButton} onClick={handleSave}>บันทึก</button>
                <button className={styles.editProfileButton} onClick={handleCancel}>ยกเลิก</button>
              </>
            ) : (
              <button className={styles.editProfileButton} onClick={() => setIsEditing(true)}>แก้ไขโปรไฟล์</button>
            )}
          </div>
        </div>

        {/* ขวา: ข้อมูลส่วนตัว */}
        <div className={styles.rightPanel}>
          <div className={styles.rightLeft}>
            <h3 className={styles.subHeading}>ข้อมูลส่วนตัว</h3>
            {[
              { label: 'ชื่อ - สกุล', field: 'fullName' },
              { label: 'ชื่อเล่น', field: 'nickname' },
              { label: 'เลขบัตรประชาชน', field: 'citizenId' },
              { label: 'เลขพาสปอร์ต', field: 'passport' },
              { label: 'วัน-เดือน-ปีเกิด', field: 'birthDate' },
              { label: 'อายุ', field: 'age' },
              { label: 'สัญชาติ', field: 'nationality' },
              { label: 'เชื้อชาติ', field: 'race' },
              { label: 'สถานะ', field: 'status' },
              { label: 'กรุ๊ปเลือด', field: 'bloodType' },
            ].map(({ label, field }) => (
              <div className={styles.fieldRow} key={field}>
                <label>{label} :</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={user[field as keyof typeof user]}
                    onChange={(e) => handleChange(field, e.target.value)}
                    className={styles.inputBox}
                  />
                ) : (
                  <p className={styles.readOnlyText}>
                    {user[field as keyof typeof user] || '-'}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className={styles.rightRight}>
            <h3 className={styles.subHeading}>ข้อมูลติดต่อ</h3>
            {/* ข้อมูลติดต่อจะเติมทีหลัง */}
          </div>
        </div>
      </div>
    </div>
  );
}
