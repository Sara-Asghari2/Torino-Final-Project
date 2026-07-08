"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { userApi } from "@/lib/api";
import type { Tour } from "@/types";
import {
  formatJalaliDate,
  formatPrice,
  getFleetIcon,
  getFleetTravelLabel,
  getLocationLabel,
  toPersianDigits,
} from "@/lib/utils";
import ProfileSidebar from "./ProfileSidebar";
import styles from "./MyTours.module.css";
import sidebarStyles from "./ProfileSidebar.module.css";

export default function MyToursContent() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [tours, setTours] = useState<Tour[]>([]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push("/");
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      userApi.getTours().then(({ data }) => setTours(data));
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
        <div className={`${sidebarStyles.content} ${sidebarStyles.contentTours}`}>
          <div className={styles.toursPanel}>
            {!tours.length ? (
              <p className={styles.empty}>هنوز توری خریداری نکرده‌اید.</p>
            ) : (
              tours.map((tour, i) => {
                const isPast = new Date(tour.endDate) < new Date();
                return (
                  <article key={tour.id} className={styles.tourCard}>
                    <div className={styles.cardMain}>
                      <div className={styles.titleRow}>
                        <Image
                          src="/images/icon-my-tour-sun.svg"
                          alt=""
                          width={18}
                          height={18}
                          className={styles.inlineIcon}
                        />
                        <span className={styles.tourName}>{tour.title}</span>
                      </div>

                      <div className={styles.fleetRow}>
                        <Image
                          src={getFleetIcon(tour.fleetVehicle)}
                          alt=""
                          width={18}
                          height={18}
                          className={styles.inlineIcon}
                        />
                        <span className={styles.fleet}>
                          {getFleetTravelLabel(tour.fleetVehicle)}
                        </span>
                      </div>

                      <span
                        className={`${styles.badge} ${
                          isPast ? styles.badgeDone : styles.badgeActive
                        }`}
                      >
                        {isPast ? "به اتمام رسیده" : "در حال برگزاری"}
                      </span>

                      <p className={styles.routeLine}>
                        <span className={styles.routeCities}>
                          {getLocationLabel(tour.origin.name)} به{" "}
                          {getLocationLabel(tour.destination.name)}
                        </span>
                        {" • "}
                        <span className={styles.routeDate}>
                          {formatJalaliDate(tour.startDate)}
                        </span>
                      </p>

                      <p className={styles.returnLine}>
                        <span className={styles.returnLabel}>تاریخ برگشت</span>
                        {" • "}
                        <span className={styles.returnDate}>
                          {formatJalaliDate(tour.endDate)}
                        </span>
                      </p>
                    </div>

                    <div className={styles.cardFooter}>
                      <div className={styles.tourNumber}>
                        <span className={styles.tourNumberLabel}>شماره تور</span>
                        <span className={styles.tourNumberSep}>|</span>
                        <span className={styles.tourNumberValue}>
                          {toPersianDigits(102095404 + i)}
                        </span>
                      </div>
                      <p className={styles.paidAmount}>
                        <span className={styles.paidLabel}>مبلغ پرداخت شده:</span>{" "}
                        <span className={styles.paidValue}>
                          {formatPrice(tour.price)}
                        </span>{" "}
                        <span className={styles.currency}>تومان</span>
                      </p>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
