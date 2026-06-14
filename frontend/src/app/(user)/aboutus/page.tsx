'use client';

import styles from './aboutus.module.css';

export default function AboutusPage() {
  return (
    <div className={styles.wrapper}>
      <section className={styles.topSection}>
        <div className={styles.gridB} />
        <div className={styles.accentBar} />
        <div className={styles.centerGlow} />

        <div className={styles.topContent}>
          <img
            className={styles.doctorImage}
            src="/img/doctorface.jpg"
            alt="แพทย์ประจำคลินิก"
            loading="eager"
          />
          <span className={styles.sectionLabel}>Piyaphan Trongsujit, MD</span>
          <h4 className={styles.sectionTitle}>นพ.ปิยะพันธ์ ตรงสุจิตร</h4>
          <p>แพทย์เวชกรรมทั่วไป</p>
          <p>พร้อมดูแลและให้คำปรึกษาด้านสุขภาพแก่ทุกคนในชุมชน</p>
        </div>
      </section>

      <section className={styles.bottomSection}>
        <p className={styles.paragraph}>
          <strong>คลินิกหมอปิยะพันธ์</strong> ตั้งอยู่ที่ <em>ตำบลนาเชือก อำเภอนาเชือก จังหวัดมหาสารคาม</em>  
          ก่อตั้งขึ้นเพื่อให้บริการด้านการแพทย์ใกล้บ้าน ดูแลสุขภาพประชาชนในพื้นที่และชุมชนใกล้เคียง
        </p>
        <p className={styles.paragraph}>
          บริหารและให้การรักษาโดย <strong>นพ.ปิยะพันธ์ ตรงสุจิตร</strong>  
          แพทย์เวชกรรมทั่วไปที่มุ่งมั่นดูแลผู้ป่วยทุกเพศทุกวัยด้วยความจริงใจและเอาใจใส่
        </p>
        <p className={styles.paragraph}>
          คลินิกให้บริการตรวจรักษาโรคทั่วไป อาการเจ็บป่วยเบื้องต้น โรคเรื้อรังที่พบบ่อย  
          รวมถึงตรวจร่างกาย และออกใบรับรองแพทย์ตามความจำเป็น
        </p>
        <p className={styles.paragraph}>
          เรามุ่งเน้นการให้บริการที่เป็นมิตร เข้าถึงง่าย และได้มาตรฐาน  
          เพื่อสร้างความมั่นใจให้กับผู้ที่มาใช้บริการทุกท่าน
        </p>
      </section>
    </div>
  );
}
