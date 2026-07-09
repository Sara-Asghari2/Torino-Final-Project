"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/providers/AuthProvider";
import { formatMobile } from "@/lib/utils";
import styles from "./Header.module.css";

const NAV_ITEMS = [
  { href: "/", label: "صفحه اصلی", icon: "/images/nav-home.png" },
  { href: "/#tours", label: "خدمات گردشگری", icon: "/images/nav-tourism.png" },
  { href: "/#why", label: "درباره ما", icon: "/images/nav-about.png" },
  { href: "/#contact", label: "تماس با ما", icon: "/images/nav-contact.png" },
];

export default function Header() {
  const pathname = usePathname();
  const { isAuthenticated, user, openLoginModal, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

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

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        <button
          className={styles.hamburger}
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label="منو"
          aria-expanded={mobileMenuOpen}
          type="button"
        >
          <span className={styles.hamburgerLine} />
          <span className={styles.hamburgerLine} />
          <span className={styles.hamburgerLine} />
        </button>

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
          {mobileMenuOpen ? (
            <button
              className={styles.mobileCloseBtn}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="بستن منو"
              type="button"
            >
              ←
            </button>
          ) : isAuthenticated && user ? (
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
                <svg
                  className={styles.userBtnArrow}
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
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
            <>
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
              <button
                className={styles.loginBtnMobile}
                onClick={openLoginModal}
                aria-label="ورود | ثبت نام"
                type="button"
              >
                <Image
                  src="/images/icon-user-header.svg"
                  alt=""
                  width={22}
                  height={22}
                  className={styles.loginIconMobile}
                />
              </button>
            </>
          )}
        </div>
      </div>

      {mounted &&
        mobileMenuOpen &&
        createPortal(
          <>
            <button
              className={styles.mobileMenuOverlay}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="بستن منو"
              type="button"
            />
            <nav className={styles.mobileMenu}>
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.mobileMenuLink} ${
                    item.href === "/" && pathname === "/"
                      ? styles.mobileMenuLinkActive
                      : ""
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Image
                    src={item.icon}
                    alt=""
                    width={22}
                    height={22}
                    className={styles.mobileMenuIcon}
                  />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </>,
          document.body
        )}
    </header>
  );
}
