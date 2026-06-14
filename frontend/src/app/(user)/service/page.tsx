'use client';

import styles from './service.module.css';

export default function CustomerservicePage() {
  return (
    <div className={styles.wrapper}>
      <section className={styles.canvas}>
        <div className={`${styles.box} ${styles.box1}`}>
          <h3>บริการ 1</h3>
          <p>รายละเอียดสั้น ๆ ใส่ตรงนี้</p>
        </div>

        <div className={`${styles.box} ${styles.box2}`}>
          <h3>บริการ 2</h3>
          <p>รายละเอียดสั้น ๆ ใส่ตรงนี้</p>
        </div>

        <div className={`${styles.box} ${styles.box3}`}>
          <h3>บริการ 3</h3>
          <p>รายละเอียดสั้น ๆ ใส่ตรงนี้</p>
        </div>

        <div className={`${styles.box} ${styles.box4}`}>
          <h3>บริการ 4</h3>
          <p>รายละเอียดสั้น ๆ ใส่ตรงนี้</p>
        </div>
      </section>
    </div>
  );
}
