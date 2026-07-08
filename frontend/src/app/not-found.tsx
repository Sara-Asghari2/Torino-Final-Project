import Image from "next/image";
import Link from "next/link";
import styles from "@/components/error/ErrorPages.module.css";

export default function NotFound() {
  return (
    <div className={styles.errorPage}>
      <div className={styles.errorInner}>
        <Image
          src="/images/error-404.png"
          alt="صفحه یافت نشد"
          width={280}
          height={280}
          className={styles.errorIllustration}
        />
        <div className={styles.errorContent}>
          <h1>صفحه مورد نظر یافت نشد!</h1>
          <Link href="/" className={styles.backBtn}>
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
}
