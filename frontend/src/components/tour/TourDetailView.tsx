"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { basketApi } from "@/lib/api";
import { tokenStorage } from "@/lib/tokenStorage";
import { useAuth } from "@/providers/AuthProvider";
import type { Tour } from "@/types";
import {
  formatJalaliShort,
  formatPrice,
  getFleetLabel,
  getLocationLabel,
  getTourDuration,
  getTourImageUrl,
  toPersianDigits,
} from "@/lib/utils";
import styles from "./TourDetail.module.css";

interface TourDetailViewProps {
  tour: Tour;
}

const PENDING_BASKET_KEY = "pendingBasketTourId";

const FEATURES = [
  { icon: "/images/icon-tour-leader.svg", label: "تورلیدر از مبدا" },
  { icon: "/images/icon-tour-map.svg", label: "برنامه سفر" },
  { icon: "/images/icon-tour-medal.svg", label: "تضمین کیفیت" },
] as const;

export default function TourDetailView({ tour }: TourDetailViewProps) {
  const router = useRouter();
  const { isAuthenticated, openLoginModal, logout } = useAuth();

  const addTourToBasket = useCallback(async () => {
    if (!tour.id) {
      alert("شناسه تور نامعتبر است.");
      return false;
    }

    try {
      await basketApi.add(tour.id);
      sessionStorage.removeItem(PENDING_BASKET_KEY);
      return true;
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          alert(
            "اتصال به سرور برقرار نیست. مطمئن شوید API روی پورت 6500 در حال اجراست."
          );
          return false;
        }

        if (err.response.status === 401 || err.response.status === 403) {
          logout();
          sessionStorage.setItem(PENDING_BASKET_KEY, tour.id);
          openLoginModal();
          return false;
        }

        const message = err.response.data?.message;
        alert(message || "خطا در افزودن به سبد خرید");
        return false;
      }

      alert("خطا در افزودن به سبد خرید");
      return false;
    }
  }, [logout, openLoginModal, tour.id]);

  const handleReserve = async () => {
    if (!isAuthenticated || !tokenStorage.getAccessToken()) {
      sessionStorage.setItem(PENDING_BASKET_KEY, tour.id);
      openLoginModal();
      return;
    }

    const added = await addTourToBasket();
    if (added) {
      router.push("/checkout");
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !tokenStorage.getAccessToken()) return;

    const pendingTourId = sessionStorage.getItem(PENDING_BASKET_KEY);
    if (pendingTourId !== tour.id) return;

    void (async () => {
      const added = await addTourToBasket();
      if (added) {
        router.push("/checkout");
      }
    })();
  }, [isAuthenticated, tour.id, router, addTourToBasket]);

  const specs = [
    {
      icon: "/images/icon-spec-origin.svg",
      label: "مبدا",
      value: getLocationLabel(tour.origin.name),
    },
    {
      icon: "/images/icon-spec-calendar-start.svg",
      label: "تاریخ رفت",
      value: formatJalaliShort(tour.startDate),
    },
    {
      icon: "/images/icon-spec-calendar-end.svg",
      label: "تاریخ برگشت",
      value: formatJalaliShort(tour.endDate),
    },
    {
      icon: "/images/icon-spec-bus.svg",
      label: "حمل و نقل",
      value: getFleetLabel(tour.fleetVehicle),
    },
    {
      icon: "/images/icon-spec-capacity.svg",
      label: "ظرفیت",
      value: `حداکثر ${toPersianDigits(tour.capacity)} نفر`,
    },
    {
      icon: "/images/icon-spec-insurance.svg",
      label: "بیمه",
      value: tour.insurance ? "بیمه ۵۰ هزار دیناری" : "ندارد",
    },
  ];

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.card}>
          <div className={styles.heroSection}>
            <Image
              src={getTourImageUrl(tour.image)}
              alt={tour.title}
              width={500}
              height={300}
              className={styles.tourImage}
              unoptimized
            />
            <div className={styles.tourInfo}>
              <h1>{tour.title}</h1>
              <p className={styles.duration}>
                {getTourDuration(tour.startDate, tour.endDate)}
              </p>
              <div className={styles.features}>
                {FEATURES.map((feature) => (
                  <span key={feature.label} className={styles.featureItem}>
                    <Image
                      src={feature.icon}
                      alt=""
                      width={18}
                      height={18}
                      className={styles.featureIcon}
                    />
                    {feature.label}
                  </span>
                ))}
              </div>
              <div className={styles.priceRow}>
                <span className={styles.price}>
                  {formatPrice(tour.price)}{" "}
                  <span className={styles.currency}>تومان</span>
                </span>
                <button
                  className={styles.reserveBtn}
                  onClick={handleReserve}
                  type="button"
                >
                  رزرو و خرید
                </button>
              </div>
            </div>
          </div>

          <div className={styles.specs}>
            {specs.map((spec) => (
              <div key={spec.label} className={styles.specItem}>
                <div className={styles.specLabelRow}>
                  <span className={styles.specLabel}>{spec.label}</span>
                  <Image
                    src={spec.icon}
                    alt=""
                    width={18}
                    height={18}
                    className={styles.specIconInline}
                  />
                </div>
                <div className={styles.specValue}>{spec.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
