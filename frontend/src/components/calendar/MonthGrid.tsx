import { format, getDaysInMonth } from "date-fns";
import {
  EMPTY_DAY,
  slotLabel,
  toDateKey,
  weekdayLabels,
  type CalendarSettings,
  type DayInfo,
} from "./calendarUtils";

type MonthGridProps = {
  year: number;
  month: number; // 0-11, 12 and up is next year
  settings: CalendarSettings;
  days: Map<string, DayInfo>;
  todayKey: string;
  selectedKey: string | null;
  compact?: boolean;
  onSelectDay: (key: string) => void;
};

const MAX_CHIPS = 2;
const MAX_AVATARS = 3;

const MonthGrid = ({
  year,
  month,
  settings,
  days,
  todayKey,
  selectedKey,
  compact = false,
  onSelectDay,
}: MonthGridProps) => {
  const firstDay = new Date(year, month, 1);
  // Blank cells before the 1st so it lands under the right weekday
  const leadingBlanks = (firstDay.getDay() - settings.weekStartsOn + 7) % 7;
  const dayCount = getDaysInMonth(firstDay);

  return (
    <div className={`month-grid ${compact ? "compact" : ""}`}>
      {weekdayLabels(settings.weekStartsOn).map((label) => (
        <div className="month-grid-weekday" key={label}>
          {compact ? label.charAt(0) : label}
        </div>
      ))}

      {Array.from({ length: leadingBlanks }, (_, i) => (
        <div className="month-grid-blank" key={`blank-${i}`} />
      ))}

      {Array.from({ length: dayCount }, (_, i) => {
        const date = new Date(year, month, i + 1);
        const key = toDateKey(date);
        const info = days.get(key) ?? EMPTY_DAY;
        const friendNames = [...new Set(info.friends.map((s) => s.username))];
        const isPast = key < todayKey;
        const showOverlap = settings.highlightOverlap && info.overlap;

        const classes = [
          "day-cell",
          key === todayKey && "today",
          key === selectedKey && "selected",
          isPast && "past",
          info.mine.length > 0 && "has-mine",
          friendNames.length > 0 && "has-friends",
          showOverlap && "has-overlap",
        ]
          .filter(Boolean)
          .join(" ");

        const label = [
          format(date, "EEEE d MMMM"),
          info.mine.length > 0 && `you're free ${info.mine.length}×`,
          friendNames.length > 0 && `${friendNames.length} friend(s) free`,
          showOverlap && "you overlap with a friend",
        ]
          .filter(Boolean)
          .join(", ");

        return (
          <button
            key={key}
            type="button"
            className={classes}
            aria-label={label}
            aria-pressed={key === selectedKey}
            title={compact ? label : undefined}
            onClick={() => onSelectDay(key)}
          >
            <span className="day-number">{i + 1}</span>

            {!compact && (
              <span className="day-content">
                {info.mine.slice(0, MAX_CHIPS).map((slot) => (
                  <span className="day-chip" key={slot._id}>
                    {slotLabel(slot, settings.timeFormat)}
                  </span>
                ))}
                {info.mine.length > MAX_CHIPS && (
                  <span className="day-more">
                    +{info.mine.length - MAX_CHIPS} more
                  </span>
                )}
                {friendNames.length > 0 && (
                  <span
                    className="day-avatars"
                    title={`Free: ${friendNames.join(", ")}`}
                  >
                    {friendNames.slice(0, MAX_AVATARS).map((name) => (
                      <span className="day-avatar" key={name}>
                        {name.charAt(0).toUpperCase()}
                      </span>
                    ))}
                    {friendNames.length > MAX_AVATARS && (
                      <span className="day-more">
                        +{friendNames.length - MAX_AVATARS}
                      </span>
                    )}
                  </span>
                )}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default MonthGrid;
