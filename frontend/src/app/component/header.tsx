import styles from '@/app/component/template.module.css';
import Image from 'next/image';

export default function Header() {
    return (
        <header className={styles.header}>
            <div className={styles.logoSection}>
                <Image src="/img/logo.png" alt="Logo" width={56} height={56} />
                <span className={styles.logoText}>คลินิกหมอปิยะพันธ์</span>
            </div>
            {/* <div className={styles.hamburger}>
                <div className={styles.bar}></div>
                <div className={styles.bar}></div>
                <div className={styles.bar}></div>
            </div> */}
        </header>
    )
}
