import Image from "next/image";
import styles from "./ContactBanner.module.css";

export default function ContactBanner() {
  return (
    <section className={styles.banner} id="contact">
      <div className="container">
        <div className={styles.bannerInner}>
          <div className={styles.bannerRight}>
            <div className={styles.bannerText}>
              <h3>
                خرید تلفنی از <span className={styles.brandGreen}>تورینو</span>
              </h3>
              <p>به هر کجا که می‌خواهید!</p>
            </div>
            <Image
              src="/images/contact-operator.png"
              alt="اپراتور پشتیبانی"
              width={180}
              height={180}
              className={styles.bannerIllustration}
            />
          </div>
          <div className={styles.bannerLeft}>
            <div className={styles.phoneRow}>
              <Image
                src="/images/icon-phone.png"
                alt=""
                width={28}
                height={28}
                className={styles.phoneIcon}
              />
              <span className={styles.phoneNumber} dir="ltr">
                ۰۲۱-۱۸۴۰
              </span>
            </div>
            <button className={styles.moreBtn} type="button">
              اطلاعات بیشتر
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
