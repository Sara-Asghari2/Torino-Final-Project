import Image from "next/image";
import Link from "next/link";
import styles from "./Footer.module.css";

const TRUST_BADGES = [
  { src: "/images/trust-qr.png", alt: "عضو اتحادیه کشوری کسب و کارهای مجازی" },
  { src: "/images/trust-samandehi.png", alt: "ساماندهی" },
  { src: "/images/trust-aira.png", alt: "دامنه نرخ بلیط شرکت‌های هواپیمایی" },
  { src: "/images/trust-caa.png", alt: "سازمان هواپیمایی کشوری" },
  { src: "/images/trust-passenger.png", alt: "حقوق مسافر" },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerTop}>
          <div className={styles.footerColumn}>
            <h3>تورینو</h3>
            <ul>
              <li>
                <Link href="/#why">درباره ما</Link>
              </li>
              <li>
                <Link href="/#contact">تماس با ما</Link>
              </li>
              <li>
                <Link href="/#why">چرا تورینو</Link>
              </li>
              <li>
                <Link href="/#tours">بیمه مسافرتی</Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerColumn}>
            <h3>خدمات مشتریان</h3>
            <ul>
              <li>
                <Link href="/#contact">پشتیبانی آنلاین</Link>
              </li>
              <li>
                <Link href="/#tours">راهنمای خرید</Link>
              </li>
              <li>
                <Link href="/#tours">راهنمای استرداد</Link>
              </li>
              <li>
                <Link href="/#why">پرسش و پاسخ</Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerBrand}>
            <div className={styles.footerBrandInfo}>
              <div className={styles.footerLogo}>
                <Image
                  src="/images/logo.png"
                  alt="تورینو"
                  width={160}
                  height={52}
                  className={styles.footerLogoImage}
                />
              </div>
              <p className={styles.footerPhone}>
                تلفن پشتیبانی:{" "}
                <span className={styles.footerPhoneNumber} dir="ltr">
                  ۰۲۱-۸۵۷۴
                </span>
              </p>
            </div>
            <div className={styles.trustBadges}>
              {TRUST_BADGES.map((badge) => (
                <div key={badge.src} className={styles.trustBadge}>
                  <Image
                    src={badge.src}
                    alt={badge.alt}
                    width={64}
                    height={64}
                    className={styles.trustBadgeImage}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>کلیه حقوق این وب سایت متعلق به تورینو می‌باشد.</p>
        </div>
      </div>
    </footer>
  );
}
