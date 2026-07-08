import Link from "next/link";
import styles from "@/components/checkout/Checkout.module.css";

export default function CheckoutSuccessPage() {
  return (
    <div className={styles.successPage}>
      <div className={styles.successIcon}>✅</div>
      <h1 className={styles.successTitle}>خرید با موفقیت انجام شد!</h1>
      <p className={styles.successText}>
        تور شما با موفقیت ثبت و خریداری شد.
      </p>
      <Link href="/profile/tours" className={styles.homeBtn}>
        مشاهده تورهای من
      </Link>
    </div>
  );
}
