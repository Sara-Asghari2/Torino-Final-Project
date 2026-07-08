"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./WhyTurino.module.css";
import { toPersianDigits } from "@/lib/utils";

const SLIDES = [
  "/images/why-turino-1.png",
  "/images/why-turino-2.png",
  "/images/why-turino-3.png",
  "/images/why-turino-4.png",
];

const FEATURES = [
  {
    icon: "/images/icon-percent.svg",
    title: "بصرفه ترین قیمت",
    desc: `بصرفه ترین و ارزان ترین قیمت
تور را از ما بخواهید.`,
  },
  {
    icon: "/images/icon-support.svg",
    title: "پشتیبانی",
    desc: `پشتیبانی و همراهی ۲۴ ساعته در
تمامی مراحل سفر شما.`,
  },
  {
    icon: "/images/icon-heart.svg",
    title: "رضایت کاربران",
    desc: `رضایت بیش از ۱۰هزار کاربر از
تور های ما.`,
  },
];

export default function WhyTurino() {
  const [current, setCurrent] = useState(0);

  return (
    <section className={styles.section} id="why">
      <div className="container">
        <div className={styles.inner}>
          <div className={styles.content}>
            <h2>
              <Image
                src="/images/icon-question-badge.svg"
                alt=""
                width={36}
                height={36}
                className={styles.questionBadge}
              />
              چرا <span className={styles.brandGreen}>تورینو</span>؟
            </h2>
            <h3>تور طبیعت گردی و تاریخی</h3>
            <p>
              اگر دوست داشته باشید که یک جاذبه طبیعی را از نزدیک ببینید و در دل
              طبیعت چادر بزنید یا در یک اقامتگاه بوم گردی اتاق بگیرید، باید
              تورهای طبیعت‌گردی را خریداری کنید. اما اگر بخواهید از جاذبه‌های
              گردشگری و آثار تاریخی یک مقصد خاص بازدید کنید، می‌توانید تورهای
              فرهنگی و تاریخی را خریداری کنید.
            </p>
          </div>

          <div className={styles.slider}>
            <div className={styles.slideStack}>
              {SLIDES.map((src, index) => {
                const offset =
                  (index - current + SLIDES.length) % SLIDES.length;
                return (
                  <button
                    key={src}
                    type="button"
                    className={`${styles.stackFrame} ${styles[`stackPos${offset}`]}`}
                    onClick={() => setCurrent(index)}
                    aria-label={`نمایش تصویر ${index + 1}`}
                  >
                    <Image
                      src={src}
                      alt="چرا تورینو"
                      fill
                      sizes="(max-width: 768px) 90vw, 480px"
                      className={styles.stackImage}
                    />
                  </button>
                );
              })}
            </div>
            <div className={styles.sliderNav}>
              <button
                className={styles.sliderArrow}
                onClick={() =>
                  setCurrent((c) => (c > 0 ? c - 1 : SLIDES.length - 1))
                }
                type="button"
              >
                →
              </button>
              <span className={styles.sliderCounter}>
                {toPersianDigits(current + 1)} /{" "}
                {toPersianDigits(SLIDES.length)}
              </span>
              <button
                className={styles.sliderArrow}
                onClick={() =>
                  setCurrent((c) => (c < SLIDES.length - 1 ? c + 1 : 0))
                }
                type="button"
              >
                ←
              </button>
            </div>
          </div>
        </div>

        <div className={styles.features}>
          {FEATURES.map((feature) => (
            <div key={feature.title} className={styles.feature}>
              <Image
                src={feature.icon}
                alt=""
                width={88}
                height={80}
                className={`${styles.featureIcon} ${
                  feature.icon.includes("percent") ? styles.featureIconPercent : ""
                }`}
              />
              <div>
                <h4>{feature.title}</h4>
                <p>{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
