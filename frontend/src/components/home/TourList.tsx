"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Tour } from "@/types";
import {
  formatPrice,
  getTourCardMeta,
  getTourImageUrl,
} from "@/lib/utils";
import styles from "./TourList.module.css";

interface TourListProps {
  tours: Tour[];
  hasFilters?: boolean;
}

const INITIAL_COUNT = 4;

export default function TourList({ tours, hasFilters = false }: TourListProps) {
  const [showAll, setShowAll] = useState(false);

  if (!tours.length) {
    return (
      <section className={styles.toursSection} id="tours">
        <div className="container">
          <h2 className={styles.sectionTitle}>همه تورها</h2>
          <p className={styles.empty}>
            {hasFilters
              ? "توری با این مشخصات یافت نشد."
              : "توری یافت نشد."}
          </p>
          {hasFilters && (
            <div className={styles.emptyActions}>
              <Link href="/#tours" className={styles.clearFiltersBtn}>
                نمایش همه تورها
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  }

  const visibleTours = showAll ? tours : tours.slice(0, INITIAL_COUNT);

  return (
    <section className={styles.toursSection} id="tours">
      <div className="container">
        <h2 className={styles.sectionTitle}>همه تورها</h2>
        <div className={styles.toursGrid}>
          {visibleTours.map((tour) => (
            <article key={tour.id} className={styles.card}>
              <Link href={`/tour/${tour.id}`} className={styles.cardImageWrap}>
                <Image
                  src={getTourImageUrl(tour.image)}
                  alt={tour.title}
                  fill
                  sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={styles.cardImage}
                  unoptimized
                />
              </Link>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>
                  <Link href={`/tour/${tour.id}`}>{tour.title}</Link>
                </h3>
                <p className={styles.cardMeta}>{getTourCardMeta(tour)}</p>
                <div className={styles.cardFooter}>
                  <span className={styles.cardPrice}>
                    <span className={styles.priceAmount}>
                      {formatPrice(tour.price)}
                    </span>
                    <span className={styles.currency}>تومان</span>
                  </span>
                  <Link href={`/tour/${tour.id}`} className={styles.reserveBtn}>
                    رزرو
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        {!showAll && tours.length > INITIAL_COUNT && (
          <div className={styles.showMoreWrap}>
            <button
              className={styles.showMoreBtn}
              onClick={() => setShowAll(true)}
              type="button"
            >
              مشاهده بیشتر
              <Image
                src="/images/icon-chevron-down.svg"
                alt=""
                width={18}
                height={18}
                className={styles.showMoreIcon}
              />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
