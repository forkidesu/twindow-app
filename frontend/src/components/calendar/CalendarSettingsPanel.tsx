import { DEFAULT_SETTINGS, type CalendarSettings } from "./calendarUtils";

type CalendarSettingsPanelProps = {
  settings: CalendarSettings;
  friendNames: string[];
  onChange: (settings: CalendarSettings) => void;
};

const CalendarSettingsPanel = ({
  settings,
  friendNames,
  onChange,
}: CalendarSettingsPanelProps) => {
  const update = (patch: Partial<CalendarSettings>) =>
    onChange({ ...settings, ...patch });

  const toggleFriend = (name: string) =>
    update({
      hiddenFriends: settings.hiddenFriends.includes(name)
        ? settings.hiddenFriends.filter((n) => n !== name)
        : [...settings.hiddenFriends, name],
    });

  return (
    <div className="calendar-settings">
      <div className="calendar-settings-group">
        <h3 className="friend-subheading">Layout</h3>
        <label className="setting-row">
          <span>Week starts on</span>
          <select
            value={settings.weekStartsOn}
            onChange={(event) =>
              update({ weekStartsOn: Number(event.target.value) as 0 | 1 })
            }
          >
            <option value={1}>Monday</option>
            <option value={0}>Sunday</option>
          </select>
        </label>
        <label className="setting-row">
          <span>Time format</span>
          <select
            value={settings.timeFormat}
            onChange={(event) =>
              update({ timeFormat: event.target.value as "24h" | "12h" })
            }
          >
            <option value="24h">24-hour</option>
            <option value="12h">12-hour</option>
          </select>
        </label>
      </div>

      <div className="calendar-settings-group">
        <h3 className="friend-subheading">Colors</h3>
        <label className="setting-row">
          <span>Your free time</span>
          <input
            type="color"
            value={settings.myColor}
            onChange={(event) => update({ myColor: event.target.value })}
          />
        </label>
        <label className="setting-row">
          <span>Friends' free time</span>
          <input
            type="color"
            value={settings.friendColor}
            onChange={(event) => update({ friendColor: event.target.value })}
          />
        </label>
      </div>

      <div className="calendar-settings-group">
        <h3 className="friend-subheading">Friends</h3>
        <label className="setting-row">
          <span>Show friends' free time</span>
          <input
            type="checkbox"
            checked={settings.showFriends}
            onChange={(event) => update({ showFriends: event.target.checked })}
          />
        </label>
        <label className="setting-row">
          <span>Highlight when you're both free</span>
          <input
            type="checkbox"
            checked={settings.highlightOverlap}
            onChange={(event) =>
              update({ highlightOverlap: event.target.checked })
            }
          />
        </label>
        {settings.showFriends &&
          friendNames.map((name) => (
            <label className="setting-row indented" key={name}>
              <span>{name}</span>
              <input
                type="checkbox"
                checked={!settings.hiddenFriends.includes(name)}
                onChange={() => toggleFriend(name)}
              />
            </label>
          ))}
        {settings.showFriends && friendNames.length === 0 && (
          <p className="friend-empty-state indented">No friends yet</p>
        )}
      </div>

      <button
        type="button"
        className="calendar-reset"
        onClick={() => onChange({ ...DEFAULT_SETTINGS, view: settings.view })}
      >
        Reset to defaults
      </button>
    </div>
  );
};

export default CalendarSettingsPanel;
