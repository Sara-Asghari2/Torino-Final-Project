"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { userApi } from "@/lib/api";
import type { Transaction } from "@/types";
import {
  formatPrice,
  formatTransactionDateTime,
  formatTransactionOrderNumber,
  getTransactionTypeLabel,
} from "@/lib/utils";
import ProfileSidebar from "./ProfileSidebar";
import styles from "./Transactions.module.css";
import sidebarStyles from "./ProfileSidebar.module.css";

export default function TransactionsContent() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push("/");
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      userApi.getTransactions().then(({ data }) => {
        const sorted = [...data].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setTransactions(sorted);
      });
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="container" style={{ padding: "48px 0", textAlign: "center" }}>
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div className="container">
      <div className={sidebarStyles.layout}>
        <ProfileSidebar />
        <div className={`${sidebarStyles.content} ${sidebarStyles.contentPanel}`}>
          <div className={styles.transactionsPanel}>
            {!transactions.length ? (
              <p className={styles.empty}>تراکنشی یافت نشد.</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>تاریخ و ساعت</th>
                    <th>مبلغ (تومان)</th>
                    <th className={styles.colType}>نوع تراکنش</th>
                    <th>شماره سفارش</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{formatTransactionDateTime(tx.createdAt)}</td>
                      <td>{formatPrice(tx.amount)}</td>
                      <td className={styles.colType}>
                        {getTransactionTypeLabel(tx.type)}
                      </td>
                      <td>{formatTransactionOrderNumber(tx.id, tx.orderCode)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
