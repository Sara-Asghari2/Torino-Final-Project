"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./ProfileSidebar.module.css";

const ITEMS = [
  {
    href: "/profile",
    label: "پروفایل",
    icon: "/images/icon-sidebar-profile.svg",
    activeIcon: "/images/icon-sidebar-profile.svg",
  },
  {
    href: "/profile/tours",
    label: "تورهای من",
    icon: "/images/icon-sidebar-tours.svg",
    activeIcon: "/images/icon-sidebar-tours-active.svg",
  },
  {
    href: "/profile/transactions",
    label: "تراکنش‌ها",
    icon: "/images/icon-sidebar-transactions.svg",
    activeIcon: "/images/icon-sidebar-transactions-active.svg",
  },
];

export default function ProfileSidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      {ITEMS.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.sidebarItem} ${
              isActive ? styles.sidebarItemActive : ""
            }`}
          >
            <Image
              src={isActive ? item.activeIcon : item.icon}
              alt=""
              width={22}
              height={22}
              className={styles.sidebarIcon}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </aside>
  );
}
