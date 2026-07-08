"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { formatMobile } from "@/lib/utils";
import styles from "./Header.module.css";

const NAV_ITEMS = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/#tours", label: "خدمات گردشگری" },
  { href: "/#why", label: "درباره ما" },
  { href: "/#contact", label: "تماس با ما" },
];

export default function Header() {
  const pathname = usePathname();
  const { isAuthenticated, user, openLoginModal, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        <Link href="/" className={styles.logo}>
          <Image
            src="/images/logo.png"
            alt="تورینو"
            width={160}
            height={52}
            className={styles.logoImage}
            priority
          />
        </Link>

        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${
                pathname === item.href || (item.href === "/" && pathname === "/")
                  ? styles.navLinkActive
                  : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.userSection} ref={dropdownRef}>
          {isAuthenticated && user ? (
            <>
              <button
                className={styles.userBtn}
                onClick={() => setDropdownOpen(!dropdownOpen)}
                type="button"
              >
                <Image
                  src="/images/icon-user-header.svg"
                  alt=""
                  width={24}
                  height={24}
                  className={styles.userIcon}
                />
                <span className={styles.userMobile}>
                  {formatMobile(user.mobile)}
                </span>
                <Image
                  src="/images/icon-chevron-down.svg"
                  alt=""
                  width={12}
                  height={12}
                  className={styles.chevron}
                />
              </button>
              {dropdownOpen && (
                <div className={styles.dropdown}>
                  <div className={`${styles.dropdownItem} ${styles.dropdownHeader}`}>
                    <Image
                      src="/images/icon-user-dropdown.svg"
                      alt=""
                      width={32}
                      height={32}
                      className={styles.dropdownAvatar}
                    />
                    <span className={styles.dropdownMobile}>
                      {formatMobile(user.mobile)}
                    </span>
                  </div>
                  <div className={styles.dropdownDivider} />
                  <Link
                    href="/profile"
                    className={styles.dropdownItem}
                    onClick={() => setDropdownOpen(false)}
                  >
                    <Image
                      src="/images/icon-profile-outline.svg"
                      alt=""
                      width={20}
                      height={20}
                      className={styles.dropdownIcon}
                    />
                    <span>اطلاعات حساب کاربری</span>
                  </Link>
                  <button
                    className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                    onClick={() => {
                      logout();
                      setDropdownOpen(false);
                    }}
                    type="button"
                  >
                    <Image
                      src="/images/icon-logout.svg"
                      alt=""
                      width={20}
                      height={20}
                      className={styles.dropdownIcon}
                    />
                    <span>خروج از حساب کاربری</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              className={styles.loginBtn}
              onClick={openLoginModal}
              type="button"
            >
              <Image
                src="/images/icon-user-header.svg"
                alt=""
                width={20}
                height={20}
                className={styles.loginIcon}
              />
              <span>ورود | ثبت‌ نام</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
