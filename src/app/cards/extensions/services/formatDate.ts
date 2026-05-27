import { DAYS, MONTHS } from "../enum/date";
import { TextLabel } from "../enum/textLable";
import { format, toZonedTime } from "date-fns-tz";

export const formatTime = (
  timestamp: string,
  options?: {
    showDay?: boolean;
    showDate?: boolean;
    showYear?: boolean;
    hour12?: boolean;
    timeOnly?: boolean;
  }
): string => {
  if (timestamp === TextLabel.justNow) return TextLabel.justNow;

  const {
    showDay = false,
    showDate = false,
    showYear = false,
    hour12 = false,
    timeOnly = false,
  } = options || {};

  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return "";

  const day = DAYS[date.getDay()];
  const dayNum = date.getDate().toString().padStart(2, "0");
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();

  const dateStr = showYear
    ? `${dayNum} ${month} ${year}`
    : `${dayNum} ${month}`;

  // If only day
  if (showDay && !showDate && !timeOnly) return day;

  // If only date
  if (showDate && !showDay && !timeOnly) return dateStr;

  // If only time
  if (timeOnly && !showDay && !showDate) {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    let suffix = "";

    if (hour12) {
      suffix = hours >= 12 ? " PM" : " AM";
      hours = hours % 12 || 12;
    }

    const hourStr = hours.toString().padStart(2, "0");
    return `${hourStr}.${minutes}${suffix}`;
  }

  // If all are true
  const parts: string[] = [];
  if (showDay) parts.push(day);
  if (showDate) parts.push(dateStr);

  return parts.join(" ");
};

export const isSameDate = (ts1: string, ts2: string): boolean => {
  if (ts1 === "Just now" || ts2 === "Just now") return false; // treat as different
  const d1 = new Date(ts1);
  const d2 = new Date(ts2);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return false;

  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

export const formatSchedule = (
  schedule?: {
    time: string | null;
    timezone: string | null;
  }
): string => {
  if (!schedule?.time || !schedule?.timezone) {
    return "unavailable";
  }

  const zonedDate = toZonedTime(schedule.time, schedule.timezone);

  return format(zonedDate, "dd MMM yyyy, hh:mm a", {
    timeZone: schedule.timezone,
  });
};