import { useState } from "react";
import { format } from "date-fns";
import { X } from "lucide-react";
import type { FreeTimeSlot } from "../../services/api";
import {
  fromDateKey,
  overlapOf,
  slotLabel,
  type CalendarSettings,
} from "./calendarUtils";

type DayPanelProps = {
  dateKey: string;
  mine: FreeTimeSlot[];
  friends: FreeTimeSlot[];
  isPast: boolean;
  settings: CalendarSettings;
  onAdd: (start: string, end: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
};

const DayPanel = ({
  dateKey,
  mine,
  friends,
  isPast,
  settings,
  onAdd,
  onRemove,
}: DayPanelProps) => {
  const [start, setStart] = useState("18:00");
  const [end, setEnd] = useState("22:00");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const add = async (from: string, until: string) => {
    const to = until === "00:00" ? "24:00" : until; // ending at midnight
    if (from >= to) {
      setError("End time must be after start time");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onAdd(from, to);
    } catch (err) {
      setError((err as { message?: string })?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setError("");
    try {
      await onRemove(id);
    } catch (err) {
      setError((err as { message?: string })?.message || "Could not remove");
    }
  };

  // Group friends' slots by friend
  const byFriend = new Map<string, FreeTimeSlot[]>();
  for (const slot of friends) {
    byFriend.set(slot.username, [...(byFriend.get(slot.username) ?? []), slot]);
  }

  return (
    <aside className="day-panel">
      <h2 className="day-panel-title">
        {format(fromDateKey(dateKey), "EEEE d MMMM")}
      </h2>

      <section className="day-panel-section">
        <h3 className="friend-subheading">Your free time</h3>
        {mine.length === 0 && (
          <p className="friend-empty-state">
            {isPast ? "You weren't free this day" : "Nothing added yet"}
          </p>
        )}
        <ul className="slot-list">
          {mine.map((slot) => (
            <li className="slot mine" key={slot._id}>
              <span>{slotLabel(slot, settings.timeFormat)}</span>
              <button
                type="button"
                className="slot-remove"
                aria-label={`Remove ${slotLabel(slot, settings.timeFormat)}`}
                title="Remove"
                onClick={() => remove(slot._id)}
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>

        {isPast ? (
          <p className="friend-state-text">This day has passed</p>
        ) : (
          <form
            className="slot-form"
            onSubmit={(event) => {
              event.preventDefault();
              add(start, end);
            }}
          >
            <label className="slot-field">
              <span>From</span>
              <input
                className="inputField"
                type="time"
                step={900}
                value={start}
                onChange={(event) => setStart(event.target.value)}
                required
              />
            </label>
            <label className="slot-field">
              <span>To</span>
              <input
                className="inputField"
                type="time"
                step={900}
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                required
              />
            </label>
            <div className="slot-form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Add"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => add("00:00", "24:00")}
              >
                All day
              </button>
            </div>
          </form>
        )}
        <p className="form-message error" role="alert">
          {error}
        </p>
      </section>

      {settings.showFriends && (
        <section className="day-panel-section">
          <h3 className="friend-subheading">Friends free</h3>
          {byFriend.size === 0 && (
            <p className="friend-empty-state">No friends are free this day</p>
          )}
          <ul className="slot-list">
            {[...byFriend.entries()].map(([name, slots]) => {
              const shared = settings.highlightOverlap
                ? slots.flatMap((f) =>
                    mine.map((m) => overlapOf(m, f)).filter((o) => o !== null),
                  )
                : [];
              return (
                <li className="friend-free" key={name}>
                  <span className="friend-free-name">
                    <span className="day-avatar">
                      {name.charAt(0).toUpperCase()}
                    </span>
                    {name}
                  </span>
                  <span className="friend-free-slots">
                    {slots.map((slot) => (
                      <span className="slot friend" key={slot._id}>
                        {slotLabel(slot, settings.timeFormat)}
                      </span>
                    ))}
                  </span>
                  {shared.map((o) => (
                    <span className="slot overlap" key={`${o.start}-${o.end}`}>
                      Both free {slotLabel(o, settings.timeFormat)}
                    </span>
                  ))}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </aside>
  );
};

export default DayPanel;
