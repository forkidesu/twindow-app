import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, Settings2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/FriendContext";
import { freeTimeAPI, type FreeTimeSlot } from "../../services/api";
import CalendarSettingsPanel from "./CalendarSettingsPanel";
import DayPanel from "./DayPanel";
import MonthGrid from "./MonthGrid";
import {
  hasOverlap,
  loadSettings,
  saveSettings,
  toDateKey,
  type CalendarSettings,
  type CalendarView,
  type DayInfo,
} from "./calendarUtils";

const REFRESH_MS = 60_000;

const FreeTimeCalendar = () => {
  const { user } = useAuth();
  const { friends, getFriends } = useUser();

  const today = new Date();
  const year = today.getFullYear();
  const todayKey = toDateKey(today);

  const [settings, setSettings] = useState<CalendarSettings>(() =>
    loadSettings(user?.username),
  );
  // counted from January this year, so 12 is January next year
  const [month, setMonth] = useState(today.getMonth());
  const lastMonth = today.getMonth() + 12;
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [showSettings, setShowSettings] = useState(false);
  const [mine, setMine] = useState<FreeTimeSlot[]>([]);
  const [friendSlots, setFriendSlots] = useState<FreeTimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const changeSettings = (next: CalendarSettings) => {
    setSettings(next);
    saveSettings(next, user?.username);
  };
  const setView = (view: CalendarView) => changeSettings({ ...settings, view });

  const load = useCallback(async () => {
    try {
      const res = await freeTimeAPI.getAll(year);
      setMine(res.mine);
      setFriendSlots(res.friends);
      setLoadError("");
    } catch (err) {
      setLoadError(
        (err as { message?: string })?.message || "Failed to load free time",
      );
    } finally {
      setLoading(false);
    }
  }, [year]);

  // Initial load, then keep friends' free time in sync
  useEffect(() => {
    load();
    getFriends().catch(() => {});
    const interval = window.setInterval(load, REFRESH_MS);
    window.addEventListener("focus", load);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", load);
    };
  }, [load, getFriends]);

  // Everyone you're friends with, plus anyone who shows up in the data
  const friendNames = useMemo(() => {
    const names = new Set(friendSlots.map((s) => s.username));
    for (const f of friends) {
      names.add(
        f.firstUsername === user?.username ? f.secondUsername : f.firstUsername,
      );
    }
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [friends, friendSlots, user?.username]);

  const visibleFriendSlots = useMemo(
    () =>
      settings.showFriends
        ? friendSlots.filter((s) => !settings.hiddenFriends.includes(s.username))
        : [],
    [friendSlots, settings.showFriends, settings.hiddenFriends],
  );

  // dateKey -> what's happening that day
  const days = useMemo(() => {
    const map = new Map<string, DayInfo>();
    const get = (key: string) => {
      let info = map.get(key);
      if (!info) {
        info = { mine: [], friends: [], overlap: false };
        map.set(key, info);
      }
      return info;
    };
    for (const slot of mine) get(slot.date).mine.push(slot);
    for (const slot of visibleFriendSlots) get(slot.date).friends.push(slot);
    for (const info of map.values()) {
      info.overlap = hasOverlap(info.mine, info.friends);
    }
    return map;
  }, [mine, visibleFriendSlots]);

  const selected = days.get(selectedKey);

  const handleAdd = async (start: string, end: string) => {
    await freeTimeAPI.add(selectedKey, start, end);
    await load();
  };

  const handleRemove = async (id: string) => {
    await freeTimeAPI.remove(id);
    setMine((current) => current.filter((s) => s._id !== id));
  };

  const isMonthView = settings.view === "month";
  const step = isMonthView ? 1 : 12;
  const yearStart = month < 12 ? 0 : 12;

  const goToToday = () => {
    setMonth(today.getMonth());
    setSelectedKey(todayKey);
  };

  const openMonth = (m: number) => {
    setMonth(m);
    setView("month");
  };

  const colorVars = {
    "--cal-mine": settings.myColor,
    "--cal-friend": settings.friendColor,
  } as CSSProperties;

  return (
    <section className="calendar" style={colorVars}>
      <header className="calendar-toolbar">
        <div className="calendar-view-toggle" role="group" aria-label="View">
          {(["month", "year"] as const).map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={settings.view === view}
              onClick={() => setView(view)}
            >
              {view === "month" ? "Month" : "Year"}
            </button>
          ))}
        </div>

        <div className="calendar-nav">
          <button
            type="button"
            className="calendar-icon-button"
            aria-label={`Previous ${settings.view}`}
            disabled={month < step}
            onClick={() => setMonth((m) => Math.max(0, m - step))}
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="calendar-title">
            {format(new Date(year, month, 1), isMonthView ? "MMMM yyyy" : "yyyy")}
          </h2>
          <button
            type="button"
            className="calendar-icon-button"
            aria-label={`Next ${settings.view}`}
            disabled={month >= (isMonthView ? lastMonth : 12)}
            onClick={() => setMonth((m) => Math.min(lastMonth, m + step))}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="calendar-actions">
          <button type="button" className="calendar-text-button" onClick={goToToday}>
            Today
          </button>
          <button
            type="button"
            className="calendar-icon-button"
            aria-label="Calendar settings"
            aria-expanded={showSettings}
            title="Customize"
            onClick={() => setShowSettings((s) => !s)}
          >
            <Settings2 size={18} />
          </button>
        </div>
      </header>

      {showSettings && (
        <CalendarSettingsPanel
          settings={settings}
          friendNames={friendNames}
          onChange={changeSettings}
        />
      )}

      <div className="calendar-legend">
        <span>
          <i className="legend-swatch mine" /> You
        </span>
        {settings.showFriends && (
          <span>
            <i className="legend-swatch friend" /> Friends
          </span>
        )}
        {settings.showFriends && settings.highlightOverlap && (
          <span>
            <i className="legend-swatch overlap" /> Both free
          </span>
        )}
        {loading && <span className="calendar-status">Loading…</span>}
        {loadError && <span className="calendar-status error">{loadError}</span>}
      </div>

      <div className="calendar-body">
        <div className="calendar-main">
          {isMonthView ? (
            <MonthGrid
              year={year}
              month={month}
              settings={settings}
              days={days}
              todayKey={todayKey}
              selectedKey={selectedKey}
              onSelectDay={setSelectedKey}
            />
          ) : (
            <div className="year-grid">
              {Array.from({ length: 12 }, (_, i) => yearStart + i).map((m) => (
                <div
                  className={`year-month ${m === today.getMonth() ? "current" : ""}`}
                  key={m}
                >
                  <button
                    type="button"
                    className="year-month-title"
                    onClick={() => openMonth(m)}
                  >
                    {format(new Date(year, m, 1), "MMMM")}
                  </button>
                  <MonthGrid
                    year={year}
                    month={m}
                    settings={settings}
                    days={days}
                    todayKey={todayKey}
                    selectedKey={selectedKey}
                    compact
                    onSelectDay={(key) => {
                      setSelectedKey(key);
                      setMonth(m);
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <DayPanel
          key={selectedKey}
          dateKey={selectedKey}
          mine={selected?.mine ?? []}
          friends={selected?.friends ?? []}
          isPast={selectedKey < todayKey}
          settings={settings}
          onAdd={handleAdd}
          onRemove={handleRemove}
        />
      </div>
    </section>
  );
};

export default FreeTimeCalendar;
