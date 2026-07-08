"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Calendar, CalendarProvider } from "zaman";
import styles from "./HeroSearch.module.css";
import { formatJalaliShort, toEnglishDigits } from "@/lib/utils";

interface Location {
  id: string;
  name: string;
  keywords?: string;
}

interface HeroSearchProps {
  origins: Location[];
  destinations: Location[];
}

function filterLocations(list: Location[], query: string) {
  const normalized = query.trim();
  if (!normalized) return list;

  const normalizedLower = normalized.toLowerCase();
  return list.filter((item) => {
    const haystack = `${item.name} ${item.keywords ?? ""}`;
    return (
      haystack.includes(normalized) ||
      haystack.toLowerCase().includes(normalizedLower)
    );
  });
}

function resolveLocationId(list: Location[], query: string) {
  const normalized = query.trim();
  if (!normalized) return "";
  const exact = list.find((item) => item.name === normalized);
  if (exact) return exact.id;
  const partial = filterLocations(list, normalized)[0];
  return partial?.id ?? "";
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function HeroSearch({ origins, destinations }: HeroSearchProps) {
  const router = useRouter();
  const [originId, setOriginId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [originQuery, setOriginQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [dateQuery, setDateQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState<
    "origin" | "destination" | "date" | null
  >(null);

  const filteredOrigins = useMemo(
    () => (query: string) => filterLocations(origins, query),
    [origins]
  );

  const filteredDestinations = useMemo(
    () => (query: string) => filterLocations(destinations, query),
    [destinations]
  );

  const handleSearch = () => {
    const params = new URLSearchParams();
    const resolvedOriginId = originId || resolveLocationId(origins, originQuery);
    const resolvedDestinationId =
      destinationId || resolveLocationId(destinations, destinationQuery);
    const resolvedDate =
      selectedDate || toEnglishDigits(dateQuery).trim();

    if (resolvedOriginId) params.set("originId", resolvedOriginId);
    if (resolvedDestinationId) params.set("destinationId", resolvedDestinationId);
    if (resolvedDate) params.set("startDate", resolvedDate);

    router.push(`/?${params.toString()}#tours`);
    setOpenDropdown(null);
  };

  const selectOrigin = (location: Location) => {
    setOriginId(location.id);
    setOriginQuery(location.name);
    setOpenDropdown(null);
  };

  const selectDestination = (location: Location) => {
    setDestinationId(location.id);
    setDestinationQuery(location.name);
    setOpenDropdown(null);
  };

  const selectDate = (date: Date) => {
    const iso = toIsoDate(date);
    setSelectedDate(iso);
    setDateQuery(formatJalaliShort(iso));
    setOpenDropdown(null);
  };

  return (
    <section className={styles.hero}>
      <div className={styles.heroBanner} />
      <div className="container">
        <h1 className={styles.heroTitle}>
          <span>تورینو</span> برگزار کننده بهترین تورهای داخلی و خارجی
        </h1>
        <div className={styles.searchWrapper}>
          <div className={styles.searchBar}>
            <div
              className={`${styles.searchField} ${
                openDropdown === "origin" ? styles.searchFieldOpen : ""
              }`}
            >
              <Image
                src="/images/icon-location.png"
                alt=""
                width={22}
                height={22}
                className={styles.searchFieldIcon}
              />
              <input
                className={styles.searchInput}
                type="text"
                placeholder="مبدا"
                value={originQuery}
                onChange={(e) => {
                  setOriginQuery(e.target.value);
                  setOriginId("");
                  setOpenDropdown("origin");
                }}
                onFocus={() => setOpenDropdown("origin")}
              />
              {openDropdown === "origin" &&
                filteredOrigins(originQuery).length > 0 && (
                  <div className={styles.dropdown}>
                    {filteredOrigins(originQuery).map((location) => (
                      <div
                        key={`origin-${location.id}`}
                        className={`${styles.dropdownItem} ${
                          originId === location.id ? styles.dropdownItemActive : ""
                        }`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectOrigin(location)}
                      >
                        <Image
                          src="/images/icon-location.png"
                          alt=""
                          width={16}
                          height={16}
                          className={styles.dropdownItemIcon}
                        />
                        <span>{location.name}</span>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            <div
              className={`${styles.searchField} ${
                openDropdown === "destination" ? styles.searchFieldOpen : ""
              }`}
            >
              <Image
                src="/images/icon-destination.png"
                alt=""
                width={22}
                height={22}
                className={styles.searchFieldIcon}
              />
              <input
                className={styles.searchInput}
                type="text"
                placeholder="مقصد"
                value={destinationQuery}
                onChange={(e) => {
                  setDestinationQuery(e.target.value);
                  setDestinationId("");
                  setOpenDropdown("destination");
                }}
                onFocus={() => setOpenDropdown("destination")}
              />
              {openDropdown === "destination" &&
                filteredDestinations(destinationQuery).length > 0 && (
                  <div className={styles.dropdown}>
                    {filteredDestinations(destinationQuery).map((location) => (
                      <div
                        key={`destination-${location.id}`}
                        className={`${styles.dropdownItem} ${
                          destinationId === location.id
                            ? styles.dropdownItemActive
                            : ""
                        }`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectDestination(location)}
                      >
                        {location.name}
                      </div>
                    ))}
                  </div>
                )}
            </div>

            <div
              className={`${styles.searchField} ${
                openDropdown === "date" ? styles.searchFieldOpen : ""
              }`}
            >
              <Image
                src="/images/icon-calendar.png"
                alt=""
                width={22}
                height={22}
                className={styles.searchFieldIcon}
              />
              <input
                className={styles.searchInput}
                type="text"
                placeholder="تاریخ"
                value={dateQuery}
                readOnly
                onFocus={() => setOpenDropdown("date")}
              />
              {openDropdown === "date" && (
                <div
                  className={styles.datePicker}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <CalendarProvider
                    locale="fa"
                    direction="rtl"
                    accentColor="#28a745"
                    round="x2"
                  >
                    <Calendar
                      className={styles.zamanCalendar}
                      defaultValue={
                        selectedDate ? new Date(selectedDate) : new Date()
                      }
                      onChange={(event) => selectDate(new Date(event.value))}
                    />
                  </CalendarProvider>
                </div>
              )}
            </div>

            <button
              className={styles.searchBtn}
              onClick={handleSearch}
              type="button"
            >
              جستجو
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
