"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { basketApi, orderApi } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";
import type { Tour } from "@/types";
import { formatPrice, getTourDuration } from "@/lib/utils";
import styles from "./Checkout.module.css";

type CheckoutFormData = {
  fullName: string;
  nationalCode: string;
  birthDate: string;
  gender: string;
};

const schema = yup.object({
  fullName: yup.string().required("نام و نام خانوادگی الزامی است"),
  nationalCode: yup
    .string()
    .required("کد ملی الزامی است")
    .matches(/^\d{10}$/, "کد ملی باید ۱۰ رقم باشد"),
  gender: yup
    .string()
    .required("جنسیت الزامی است")
    .test(
      "gender-selected",
      "جنسیت الزامی است",
      (value) => value === "male" || value === "female"
    ),
  birthDate: yup.string().required("تاریخ تولد الزامی است"),
});

export default function CheckoutContent() {
  const router = useRouter();
  const { isAuthenticated, isLoading, openLoginModal } = useAuth();
  const [tour, setTour] = useState<Tour | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: yupResolver(schema) as Resolver<CheckoutFormData>,
    defaultValues: {
      fullName: "",
      nationalCode: "",
      birthDate: "",
      gender: "",
    },
  });

  const gender = watch("gender");
  const birthDate = watch("birthDate");
  const birthDateRef = useRef<HTMLInputElement | null>(null);
  const { ref: birthDateFormRef, ...birthDateField } = register("birthDate");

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
      openLoginModal();
      router.push("/");
    }
  }, [isLoading, isAuthenticated, openLoginModal, router]);

  useEffect(() => {
    if (isAuthenticated) {
      basketApi
        .get()
        .then(({ data }) => setTour(data))
        .catch(() => router.push("/"));
    }
  }, [isAuthenticated, router]);

  const onSubmit = async (data: CheckoutFormData) => {
    setSubmitting(true);
    setSubmitError("");
    try {
      await orderApi.create({
        fullName: data.fullName,
        nationalCode: data.nationalCode,
        birthDate: data.birthDate,
        gender: data.gender as "male" | "female",
      });
      router.push("/checkout/success");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "خطا در ثبت سفارش";
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || !tour) {
    return (
      <div className={styles.checkoutPage}>
        <div className="container" style={{ textAlign: "center" }}>
          در حال بارگذاری...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.checkoutPage}>
      <div className="container">
        <div className={styles.checkoutGrid}>
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>
              <Image
                src="/images/icon-profile-passenger.svg"
                alt=""
                width={20}
                height={20}
                className={styles.formTitleIcon}
              />
              مشخصات مسافر
            </h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className={styles.formGrid}>
                <div className={styles.fieldWrap}>
                  <input
                    className={styles.formInput}
                    placeholder="نام و نام خانوادگی"
                    {...register("fullName")}
                  />
                  {errors.fullName && (
                    <span className={styles.fieldError}>
                      {errors.fullName.message}
                    </span>
                  )}
                </div>

                <div className={styles.fieldWrap}>
                  <input
                    className={styles.formInput}
                    placeholder="کد ملی"
                    inputMode="numeric"
                    {...register("nationalCode")}
                  />
                  {errors.nationalCode && (
                    <span className={styles.fieldError}>
                      {errors.nationalCode.message}
                    </span>
                  )}
                </div>

                <div className={`${styles.fieldWrap} ${styles.dateField}`}>
                  {!birthDate && (
                    <span className={styles.fieldPlaceholder}>تاریخ تولد</span>
                  )}
                  <input
                    type="date"
                    className={`${styles.formInput} ${styles.dateInput}${
                      !birthDate ? ` ${styles.dateInputEmpty}` : ""
                    }`}
                    {...birthDateField}
                    ref={(element) => {
                      birthDateFormRef(element);
                      birthDateRef.current = element;
                    }}
                    onClick={openBirthDatePicker}
                  />
                  <button
                    type="button"
                    className={styles.calendarBtn}
                    aria-label="انتخاب تاریخ تولد"
                    onClick={openBirthDatePicker}
                  >
                    <Image
                      src="/images/icon-spec-calendar-start.svg"
                      alt=""
                      width={18}
                      height={18}
                    />
                  </button>
                  {errors.birthDate && (
                    <span className={styles.fieldError}>
                      {errors.birthDate.message}
                    </span>
                  )}
                </div>

                <div className={styles.fieldWrap}>
                  <div
                    className={`${styles.selectBox}${
                      !gender ? ` ${styles.selectBoxEmpty}` : ""
                    }`}
                  >
                    {!gender && (
                      <span className={styles.fieldPlaceholder}>جنسیت</span>
                    )}
                    <Controller
                      name="gender"
                      control={control}
                      render={({ field }) => (
                        <select
                          className={styles.formSelect}
                          value={field.value || ""}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        >
                          <option value="" disabled>
                            جنسیت
                          </option>
                          <option value="male">مرد</option>
                          <option value="female">زن</option>
                        </select>
                      )}
                    />
                    <Image
                      src="/images/icon-chevron-down-muted.svg"
                      alt=""
                      width={12}
                      height={12}
                      className={styles.selectChevron}
                    />
                  </div>
                  {errors.gender && (
                    <span className={styles.fieldError}>
                      {errors.gender.message}
                    </span>
                  )}
                </div>
              </div>
              {submitError && (
                <p className={styles.submitError}>{submitError}</p>
              )}
            </form>
          </div>

          <div className={styles.summaryCard}>
            <div className={styles.summaryHeader}>
              <h3 className={styles.summaryTitle}>{tour.title}</h3>
              <p className={styles.summaryDuration}>
                {getTourDuration(tour.startDate, tour.endDate)}
              </p>
            </div>
            <hr className={styles.divider} />
            <div className={styles.priceRow}>
              <p className={styles.priceLabel}>قیمت نهایی</p>
              <div className={styles.priceValueWrap}>
                <span className={styles.priceAmount}>
                  {formatPrice(tour.price)}
                </span>
                <span className={styles.currency}>تومان</span>
              </div>
            </div>
            <button
              className={styles.submitBtn}
              onClick={handleSubmit(onSubmit)}
              disabled={submitting}
              type="button"
            >
              {submitting ? "در حال ثبت..." : "ثبت و خرید نهایی"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
