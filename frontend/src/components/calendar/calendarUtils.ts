import { format } from "date-fns";
import type { FreeTimeSlot } from "../../services/api";

export type CalendarView = "month" | "year";

export type CalendarSettings = {
  view: CalendarView;
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
  timeFormat: "24h" | "12h";
  myColor: string;
  friendColor: string;
  showFriends: boolean;
  highlightOverlap: boolean;
  hiddenFriends: string[];
};

export const DEFAULT_SETTINGS: CalendarSettings = {
  view: "month",
  weekStartsOn: 1,
  timeFormat: "24h",
  myColor: "#fabc34",
  friendColor: "#a46afb",
  showFriends: true,
  highlightOverlap: true,
  hiddenFriends: [],
};

const settingsKey = (username?: string) =>
  `calendarSettings:${username ?? "guest"}`;

export const loadSettings = (username?: string): CalendarSettings => {
  try {
    const saved = localStorage.getItem(settingsKey(username));
    if (!saved) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (
  settings: CalendarSettings,
  username?: string,
) => {
  try {
    localStorage.setItem(settingsKey(username), JSON.stringify(settings));
  } catch {
    // storage blocked or full: settings just won't persist
  }
};

// "YYYY-MM-DD" for a local date
export const toDateKey = (date: Date) => format(date, "yyyy-MM-dd");

export const fromDateKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Short weekday names in display order, e.g. ["Mon", "Tue", ...]
export const weekdayLabels = (weekStartsOn: 0 | 1) =>
  Array.from({ length: 7 }, (_, i) =>
    // 7 Jan 2024 was a Sunday
    format(new Date(2024, 0, 7 + ((i + weekStartsOn) % 7)), "EEE"),
  );

export const formatTime = (time: string, timeFormat: "24h" | "12h") => {
  if (time === "24:00") return timeFormat === "24h" ? "24:00" : "12:00 AM";
  if (timeFormat === "24h") return time;
  const [h, m] = time.split(":").map(Number);
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
};

export const slotLabel = (
  slot: { start: string; end: string },
  timeFormat: "24h" | "12h",
) =>
  slot.start === "00:00" && slot.end === "24:00"
    ? "All day"
    : `${formatTime(slot.start, timeFormat)} – ${formatTime(slot.end, timeFormat)}`;

// Times are "HH:mm" strings, so plain string comparison orders them correctly
export const overlapOf = (
  a: { start: string; end: string },
  b: { start: string; end: string },
) => {
  const start = a.start > b.start ? a.start : b.start;
  const end = a.end < b.end ? a.end : b.end;
  return start < end ? { start, end } : null;
};

export const hasOverlap = (mine: FreeTimeSlot[], friends: FreeTimeSlot[]) =>
  mine.some((m) => friends.some((f) => overlapOf(m, f)));

export type DayInfo = {
  mine: FreeTimeSlot[];
  friends: FreeTimeSlot[];
  overlap: boolean;
};

export const EMPTY_DAY: DayInfo = { mine: [], friends: [], overlap: false };
