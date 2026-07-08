"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { userApi } from "@/lib/api";
import type { UserProfile } from "@/types";
import { formatMobile, getGenderLabel } from "@/lib/utils";
import ProfileSidebar from "./ProfileSidebar";
import styles from "./ProfileContent.module.css";
import sidebarStyles from "./ProfileSidebar.module.css";

type EditSection = "personal" | "bank" | "email" | null;

function EditAction({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button className={styles.editLink} onClick={onClick} type="button">
      <span>{label}</span>
      <Image
        src="/images/icon-edit.svg"
        alt=""
        width={16}
        height={16}
        className={styles.editIcon}
      />
    </button>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.infoItem}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={styles.infoValue}>{value}</span>
    </div>
  );
}

export default function ProfileContent() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editSection, setEditSection] = useState<EditSection>(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    nationalCode: "",
    gender: "male" as "male" | "female",
    birthDate: "",
    shaba: "",
    debitCard: "",
    account: "",
  });
  const birthDateRef = useRef<HTMLInputElement | null>(null);

  const openBirthDatePicker = () => {
    const input = birthDateRef.current;
    if (!input) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus();
    }
  };

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      userApi.getProfile().then(({ data }) => {
        setProfile(data);
        setForm({
          email: data.email || "",
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          nationalCode: data.nationalCode || "",
          gender: data.gender || "male",
          birthDate: data.birthDate
            ? new Date(data.birthDate).toISOString().split("T")[0]
            : "",
          shaba: data.payment?.shaba_code || "",
          debitCard: data.payment?.debitCard_code || "",
          account: data.payment?.accountIdentifier || "",
        });
      });
    }
  }, [isAuthenticated]);

  const handleSave = async (section: EditSection) => {
    if (!profile) return;
    setMessage("");
    try {
      let payload: Partial<UserProfile> = {};
      if (section === "email") {
        payload = { email: form.email };
      } else if (section === "personal") {
        payload = {
          firstName: form.firstName,
          lastName: form.lastName,
          nationalCode: form.nationalCode,
          gender: form.gender,
          birthDate: form.birthDate,
        };
      } else if (section === "bank") {
        payload = {
          payment: {
            shaba_code: form.shaba,
            debitCard_code: form.debitCard,
            accountIdentifier: form.account,
          },
        };
      }
      const { data } = await userApi.updateProfile(payload);
      setProfile(data.user);
      setEditSection(null);
      setMessage("تغییرات با موفقیت ذخیره شد");
    } catch {
      setMessage("خطا در ذخیره اطلاعات");
    }
  };

  if (isLoading || !profile) {
    return (
      <div className="container" style={{ padding: "48px 0", textAlign: "center" }}>
        در حال بارگذاری...
      </div>
    );
  }

  const fullName =
    profile.firstName || profile.lastName
      ? `${profile.firstName || ""} ${profile.lastName || ""}`.trim()
      : "—";

  return (
    <div className="container">
      <div className={sidebarStyles.layout}>
        <ProfileSidebar />
        <div className={sidebarStyles.content}>
          {message && (
            <div className={`${styles.message} ${styles.messageSuccess}`}>
              {message}
            </div>
          )}

          <div className={styles.infoCard}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>اطلاعات حساب کاربری</h2>
              {editSection !== "email" && (
                <EditAction
                  label="افزودن"
                  onClick={() => setEditSection("email")}
                />
              )}
            </div>
            {editSection === "email" ? (
              <div className={styles.emailEditRow}>
                <InfoField
                  label="شماره موبایل"
                  value={formatMobile(profile.mobile)}
                />
                <div className={styles.emailEditActions}>
                  <input
                    className={styles.formInput}
                    placeholder="آدرس ایمیل"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                  <button
                    className={styles.confirmBtn}
                    onClick={() => handleSave("email")}
                    type="button"
                  >
                    تایید
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.infoGrid}>
                <InfoField
                  label="شماره موبایل"
                  value={formatMobile(profile.mobile)}
                />
                <InfoField label="ایمیل" value={profile.email || "—"} />
              </div>
            )}
          </div>

          <div className={styles.infoCard}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>اطلاعات شخصی</h2>
              {editSection !== "personal" && (
                <EditAction
                  label="ویرایش اطلاعات"
                  onClick={() => setEditSection("personal")}
                />
              )}
            </div>
            {editSection === "personal" ? (
              <>
                <div className={styles.personalFormGrid}>
                  <div className={styles.personalNameCol}>
                    <input
                      className={styles.formInput}
                      placeholder="نام و نام خانوادگی"
                      value={`${form.firstName} ${form.lastName}`.trim()}
                      onChange={(e) => {
                        const parts = e.target.value.split(" ");
                        setForm({
                          ...form,
                          firstName: parts[0] || "",
                          lastName: parts.slice(1).join(" ") || "",
                        });
                      }}
                    />
                    <div className={styles.selectBox}>
                      <select
                        className={styles.formSelect}
                        value={form.gender}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            gender: e.target.value as "male" | "female",
                          })
                        }
                      >
                        <option value="male">مرد</option>
                        <option value="female">زن</option>
                      </select>
                      <Image
                        src="/images/icon-chevron-down-muted.svg"
                        alt=""
                        width={12}
                        height={12}
                        className={styles.selectChevron}
                      />
                    </div>
                  </div>
                  <input
                    className={styles.formInput}
                    placeholder="کدملی"
                    value={form.nationalCode}
                    onChange={(e) =>
                      setForm({ ...form, nationalCode: e.target.value })
                    }
                  />
                  <div className={styles.dateField}>
                    {!form.birthDate && (
                      <span className={styles.fieldPlaceholder}>تاریخ تولد</span>
                    )}
                    <input
                      type="date"
                      className={`${styles.formInput} ${styles.dateInput}${
                        !form.birthDate ? ` ${styles.dateInputEmpty}` : ""
                      }`}
                      value={form.birthDate}
                      ref={birthDateRef}
                      onChange={(e) =>
                        setForm({ ...form, birthDate: e.target.value })
                      }
                      onClick={openBirthDatePicker}
                    />
                    <button
                      className={styles.calendarBtn}
                      onClick={openBirthDatePicker}
                      type="button"
                      aria-label="انتخاب تاریخ تولد"
                    >
                      <Image
                        src="/images/icon-spec-calendar-start.svg"
                        alt=""
                        width={18}
                        height={18}
                      />
                    </button>
                  </div>
                </div>
                <div className={styles.formFooter}>
                  <button
                    className={styles.confirmBtn}
                    onClick={() => handleSave("personal")}
                    type="button"
                  >
                    تایید
                  </button>
                  <button
                    className={styles.cancelBtn}
                    onClick={() => setEditSection(null)}
                    type="button"
                  >
                    انصراف
                  </button>
                </div>
              </>
            ) : (
              <div className={styles.infoGrid}>
                <div className={styles.infoColumn}>
                  <InfoField label="نام و نام خانوادگی" value={fullName} />
                  <InfoField
                    label="جنسیت"
                    value={getGenderLabel(profile.gender)}
                  />
                </div>
                <div className={styles.infoColumn}>
                  <InfoField
                    label="کد ملی"
                    value={profile.nationalCode || "—"}
                  />
                  <InfoField
                    label="تاریخ تولد"
                    value={
                      profile.birthDate
                        ? new Date(profile.birthDate).toLocaleDateString("fa-IR")
                        : "—"
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div className={styles.infoCard}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>اطلاعات حساب بانکی</h2>
              {editSection !== "bank" && (
                <EditAction
                  label="ویرایش اطلاعات"
                  onClick={() => setEditSection("bank")}
                />
              )}
            </div>
            {editSection === "bank" ? (
              <>
                <div className={styles.bankFormGrid}>
                  <input
                    className={styles.formInput}
                    placeholder="شماره شبا"
                    value={form.shaba}
                    onChange={(e) =>
                      setForm({ ...form, shaba: e.target.value })
                    }
                  />
                  <input
                    className={styles.formInput}
                    placeholder="شماره کارت"
                    value={form.debitCard}
                    onChange={(e) =>
                      setForm({ ...form, debitCard: e.target.value })
                    }
                  />
                  <input
                    className={styles.formInput}
                    placeholder="شماره حساب"
                    value={form.account}
                    onChange={(e) =>
                      setForm({ ...form, account: e.target.value })
                    }
                  />
                </div>
                <div className={styles.formFooter}>
                  <button
                    className={styles.confirmBtn}
                    onClick={() => handleSave("bank")}
                    type="button"
                  >
                    تایید
                  </button>
                  <button
                    className={styles.cancelBtn}
                    onClick={() => setEditSection(null)}
                    type="button"
                  >
                    انصراف
                  </button>
                </div>
              </>
            ) : (
              <div className={styles.infoGrid}>
                <div className={styles.infoColumn}>
                  <InfoField
                    label="شماره شبا"
                    value={profile.payment?.shaba_code || "—"}
                  />
                  <InfoField
                    label="شماره حساب"
                    value={profile.payment?.accountIdentifier || "—"}
                  />
                </div>
                <div className={styles.infoColumn}>
                  <InfoField
                    label="شماره کارت"
                    value={profile.payment?.debitCard_code || "—"}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
