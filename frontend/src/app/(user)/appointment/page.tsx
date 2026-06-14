'use client';

import React, { useEffect, useState } from 'react';
import styles from './appointment.module.css';
import CustomCalendar from '@/app/calendar/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import dayjs from 'dayjs';
import 'dayjs/locale/th';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

dayjs.locale('th');

export default function AppointmentPage() {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('userToken');

    if (!token) {
      router.replace('/userlogin');
      return;
    }

    setCheckingAuth(false);
  }, [router]);

  const formatThaiDate = (dateStr: string) => {
    const d = dayjs(dateStr);
    const buddhistYear = d.year() + 543;
    return `${d.format('DD/MM')}/${buddhistYear}`;
  };

  if (checkingAuth) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.main}>
        {/* ซ้าย: ปฏิทิน */}
        <div className={styles.leftPanel}>
          <div className={styles.headerRow}>
            <h2 className={styles.heading}>ตารางนัด</h2>

            <div className={styles.toggleButtons}>
              <button className={styles.activeButton}>ทั้งหมด</button>

              <button
                className={styles.inactiveButton}
                onClick={() => router.push('/pending')}
              >
                จองคิว
              </button>
            </div>
          </div>

          <CustomCalendar onDateSelect={(date) => setSelectedDate(date)} />
        </div>

        {/* ขวา: รายการนัดหมาย */}
        <div className={styles.rightPanel}>
          <h3 className={styles.appointmentTitle}>รายการนัดหมาย</h3>

          {selectedDate ? (
            <>
              <p className={styles.appointmentSub}>มีรายการนัดหมายในเดือนนี้</p>

              <div className={styles.dateBox}>
                <CalendarIcon size={20} className={styles.icon} />
                <span>{formatThaiDate(selectedDate)}</span>
              </div>

              <p className={styles.timeText}>
                <strong>คุณมีนัด</strong> เวลา <strong>07:00 น.</strong>
              </p>
            </>
          ) : (
            <p className={styles.appointmentSub}>ยังไม่ได้เลือกวัน</p>
          )}
        </div>
      </div>
    </div>
  );
}