import { addDays } from "date-fns";

export const APP_TIME_ZONE = "Asia/Kolkata";

function getDatePartFormatter(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIME_ZONE,
    ...options
  });
}

export function getCurrentDateKey(date = new Date()) {
  return getDateKey(date);
}

export function getDateKey(date: Date) {
  const year = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric"
  }).format(date);
  const month = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    month: "2-digit"
  }).format(date);
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    day: "2-digit"
  }).format(date);

  return `${year}-${month}-${day}`;
}

export function getDisplayDate(date = new Date()) {
  return getDatePartFormatter({
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

export function getShortDateLabel(date: Date) {
  return getDatePartFormatter({
    day: "numeric",
    month: "short"
  }).format(date);
}

export function getDateLabelFromKey(dateKey: string) {
  return getShortDateLabel(fromDateKey(dateKey));
}

export function fromDateKey(dateKey: string) {
  return new Date(`${dateKey}T00:00:00+05:30`);
}

export function toInputDate(date = new Date()) {
  return getDateKey(date);
}

export function addDaysToDate(date: Date, days: number) {
  return addDays(date, days);
}

export function getDayDifference(target: Date, from = new Date()) {
  const targetDay = fromDateKey(getDateKey(target)).getTime();
  const currentDay = fromDateKey(getDateKey(from)).getTime();

  return Math.ceil((targetDay - currentDay) / (1000 * 60 * 60 * 24));
}

export function isSameDateKey(left: Date, rightKey: string) {
  return getDateKey(left) === rightKey;
}

