export function formatPrice(price: number): string {
  return new Intl.NumberFormat("fa-IR").format(price);
}

export function formatMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  const formatted =
    digits.length === 11
      ? digits.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3")
      : mobile;
  return `\u2066${formatted}\u2069`;
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[parseInt(d, 10)]);
}

export function toEnglishDigits(value: string): string {
  return value.replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)));
}

const MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export { MONTHS as JALALI_MONTHS };

const WEEKDAYS = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنج‌شنبه",
  "جمعه",
  "شنبه",
];

function gregorianToJalali(gy: number, gm: number, gd: number) {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = gy <= 1600 ? 0 : 979;
  gy -= gy <= 1600 ? 621 : 1600;
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) -
    80 +
    gd +
    gdm[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  jy += Math.floor((days - 1) / 365);
  if (days > 365) days = (days - 1) % 365;
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd] as const;
}

export function jalaliToGregorian(jy: number, jm: number, jd: number) {
  let gy: number;
  let gm: number;
  let gd: number;
  let days: number;

  jy += 1595;
  days =
    -355668 +
    365 * jy +
    Math.floor(jy / 33) * 8 +
    Math.floor(((jy % 33) + 3) / 4) +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  gd = days + 1;
  const salA = [
    0,
    31,
    (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  for (gm = 0; gm < 13 && gd > salA[gm]; gm++) gd -= salA[gm];
  return [gy, gm, gd] as const;
}

export function isJalaliLeapYear(jy: number): boolean {
  const r = jy % 33;
  return [1, 5, 9, 13, 17, 22, 26, 30].includes(r);
}

export function getJalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

export function getTodayJalali(): { year: number; month: number; day: number } {
  const now = new Date();
  const [year, month, day] = gregorianToJalali(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate()
  );
  return { year, month, day };
}

export function jalaliToIsoDate(jy: number, jm: number, jd: number): string {
  const [gy, gm, gd] = jalaliToGregorian(jy, jm, jd);
  return `${gy}-${String(gm).padStart(2, "0")}-${String(gd).padStart(2, "0")}`;
}

export function getJalaliMonthStartWeekday(jy: number, jm: number): number {
  const [gy, gm, gd] = jalaliToGregorian(jy, jm, 1);
  const date = new Date(gy, gm - 1, gd);
  return (date.getDay() + 1) % 7;
}

export function formatJalaliDate(dateStr: string): string {
  const date = new Date(dateStr);
  const [jy, jm, jd] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
  const weekday = WEEKDAYS[date.getDay()];
  return `${weekday} ${toPersianDigits(jd)} ${MONTHS[jm - 1]} ${toPersianDigits(jy)}`;
}

export function formatJalaliShort(dateStr: string): string {
  const date = new Date(dateStr);
  const [jy, jm, jd] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
  return `${toPersianDigits(jd)} ${MONTHS[jm - 1]} ${toPersianDigits(jy)}`;
}

export function getTourDuration(startDate: string, endDate: string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const nights = Math.round(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  const days = nights + 1;
  return `${toPersianDigits(days)} روز و ${toPersianDigits(nights)} شب`;
}

const FLEET_LABELS: Record<string, string> = {
  bus: "اتوبوس",
  ship: "کشتی",
  train: "قطار",
  airplane: "هواپیما",
  SUV: "خودرو",
};

export function getFleetLabel(fleet: string): string {
  return FLEET_LABELS[fleet] || fleet;
}

export function getFleetTravelLabel(fleet: string): string {
  const label = getFleetLabel(fleet);
  if (fleet === "airplane") return "سفر با هواپیما";
  if (fleet === "ship") return "سفر با کشتی";
  if (fleet === "bus") return "سفر با اتوبوس";
  if (fleet === "train") return "سفر با قطار";
  return `سفر با ${label}`;
}

const FLEET_ICONS: Record<string, string> = {
  airplane: "/images/icon-fleet-airplane.svg",
  ship: "/images/icon-fleet-ship.svg",
  bus: "/images/icon-fleet-bus.svg",
  train: "/images/icon-fleet-bus.svg",
};

export function getFleetIcon(fleet: string): string {
  return FLEET_ICONS[fleet] || "/images/icon-fleet-bus.svg";
}

export function formatTransactionDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  const [jy, jm, jd] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
  const hours = toPersianDigits(String(date.getHours()).padStart(2, "0"));
  const minutes = toPersianDigits(String(date.getMinutes()).padStart(2, "0"));
  const month = toPersianDigits(String(jm).padStart(2, "0"));
  const day = toPersianDigits(String(jd).padStart(2, "0"));
  const year = toPersianDigits(jy);
  return `${hours}:${minutes} - ${year}/${month}/${day}`;
}

export function getTransactionTypeLabel(type: string): string {
  if (type === "Purchase") return "ثبت نام در تور گردشگری";
  return type;
}

export function formatTransactionOrderNumber(
  id: string,
  orderCode?: string
): string {
  if (orderCode) {
    return `سفارش ${toPersianDigits(orderCode)}`;
  }
  let hash = 0;
  for (const char of id) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  const num = (hash % 90000000) + 10000000;
  return `سفارش ${toPersianDigits(num)}`;
}

export function getTourCardDuration(startDate: string, endDate: string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const nights = Math.round(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  const days = nights + 1;
  return `${toPersianDigits(days)} روزه`;
}

export function getTourFleetShortLabel(fleet: string): string {
  if (fleet === "airplane") return "پرواز";
  if (fleet === "ship") return "کشتی";
  if (fleet === "train") return "قطار";
  if (fleet === "bus") return "اتوبوس";
  if (fleet === "SUV") return "خودرو";
  return getFleetLabel(fleet);
}

export function getTourHotelLabel(options: string[]): string {
  for (const option of options) {
    const normalized = option.replace(/هفل/g, "هتل");
    if (normalized.includes("هتل")) {
      return `${normalized}...`;
    }
  }
  return "هتل ۳ ستاره...";
}

export function getTourCardMeta(tour: {
  startDate: string;
  endDate: string;
  fleetVehicle: string;
  options: string[];
}): string {
  return `${getTourMonthLabel(tour.startDate)} . ${getTourCardDuration(
    tour.startDate,
    tour.endDate
  )} - ${getTourFleetShortLabel(tour.fleetVehicle)} - ${getTourHotelLabel(tour.options)}`;
}

export function getTourMonthLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const [, jm] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
  return `${MONTHS[jm - 1]} ماه`;
}

const LOCATION_LABELS: Record<string, string> = {
  Tehran: "تهران",
  Sananndaj: "سنندج",
  Sanandaj: "سنندج",
  Isfahan: "اصفهان",
  Madrid: "مادرید",
  Hewler: "هولیر",
  Sulaymaniyah: "سلیمانیه",
  Mazandaran: "مازندران",
  Gilan: "گیلان",
  Italy: "ایتالیا",
  Dubai: "دبی",
  Kish: "کیش",
  Istanbul: "استانبول",
};

const LOCATION_ALIASES: Record<string, string[]> = {
  Hewler: ["اربیل", "Erbil", "Hewler"],
  Sulaymaniyah: ["Sulaymaniyah"],
  Tehran: ["Tehran"],
  Isfahan: ["Isfahan"],
  Sanandaj: ["Sanandaj", "Sananndaj"],
  Madrid: ["Madrid"],
  Mazandaran: ["Mazandaran"],
  Gilan: ["Gilan"],
  Italy: ["Italy"],
  Dubai: ["Dubai"],
  Kish: ["Kish"],
  Istanbul: ["Istanbul", "استانبول"],
};

export function getLocationLabel(name: string): string {
  return LOCATION_LABELS[name] || name;
}

function getLocationKeywords(englishName: string, label: string): string {
  const aliases = LOCATION_ALIASES[englishName] ?? [];
  return [label, englishName, ...aliases].join(" ");
}

export function getUniqueLocations(
  tours: { origin: { id: string; name: string }; destination: { id: string; name: string } }[]
) {
  const origins = new Map<string, { name: string; keywords: string }>();
  const destinations = new Map<string, { name: string; keywords: string }>();
  tours.forEach((t) => {
    const originLabel = getLocationLabel(t.origin.name);
    const destinationLabel = getLocationLabel(t.destination.name);
    origins.set(t.origin.id, {
      name: originLabel,
      keywords: getLocationKeywords(t.origin.name, originLabel),
    });
    destinations.set(t.destination.id, {
      name: destinationLabel,
      keywords: getLocationKeywords(t.destination.name, destinationLabel),
    });
  });
  return {
    origins: Array.from(origins, ([id, value]) => ({ id, ...value })),
    destinations: Array.from(destinations, ([id, value]) => ({ id, ...value })),
  };
}

export function getAllSearchLocations(
  tours: { origin: { id: string; name: string }; destination: { id: string; name: string } }[]
) {
  const { origins, destinations } = getUniqueLocations(tours);
  const merged = new Map<string, { id: string; name: string; keywords: string }>();

  [...origins, ...destinations].forEach((location) => {
    merged.set(location.id, location);
  });

  return Array.from(merged.values());
}

export function getGenderLabel(gender?: string): string {
  if (gender === "male") return "مرد";
  if (gender === "female") return "زن";
  return "—";
}

export function getTourImageUrl(imagePath: string): string {
  if (!imagePath) return "/images/arbilTour.png";

  const pathOnly = imagePath.replace(/^https?:\/\/[^/]+/, "");

  if (pathOnly.startsWith("/static/images/")) {
    return pathOnly.replace("/static/images/", "/images/");
  }
  if (pathOnly.startsWith("/images/")) {
    return pathOnly;
  }
  if (pathOnly.startsWith("images/")) {
    return `/${pathOnly}`;
  }
  return imagePath;
}
