"use client";

import Image from "next/image";
import styles from "@/components/error/ErrorPages.module.css";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className={styles.errorPage}>
      <div className={styles.errorInner}>
        <Image
          src="/images/error-server.png"
          alt="خطای سرور"
          width={280}
          height={280}
          className={styles.errorIllustration}
        />
        <div className={styles.errorContent}>
          <h1>اتصال با سرور برقرار نیست!</h1>
          <p style={{ color: "#6c757d", marginBottom: 24 }}>
            لطفا بعدا دوباره امتحان کنید.
          </p>
          <button className={styles.backBtn} onClick={reset} type="button">
            تلاش مجدد
          </button>
        </div>
      </div>
    </div>
  );
}
