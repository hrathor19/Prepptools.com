"use client";

import { CalendarClock, EyeOff, Send } from "lucide-react";

export type PublishMode = "draft" | "now" | "schedule";

// Schedules are entered and shown in IST (the business's timezone), so the
// value is identical on the server render and in any admin's browser.
const IST_OFFSET = "+05:30";

/** ISO timestamp → "YYYY-MM-DDTHH:mm" in IST, for <input type="datetime-local">. */
export function isoToIstInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(d).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** "YYYY-MM-DDTHH:mm" (IST) → ISO, or null if empty/invalid. */
export function istInputToIso(value: string): string | null {
  if (!value) return null;
  const d = new Date(`${value}:00${IST_OFFSET}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Initial mode for a record: scheduled if it has a publish time and isn't live. */
export function initialPublishMode(published: boolean, publishAt: string | null | undefined): PublishMode {
  if (published) return "now";
  return publishAt ? "schedule" : "draft";
}

/**
 * Validates the control's state and returns the API fields, or an error message.
 * `published` is the boolean the API expects; `publishAt` is ISO or null.
 */
export function resolvePublish(mode: PublishMode, scheduleInput: string): { published: boolean; publishAt: string | null } | { error: string } {
  if (mode === "now") return { published: true, publishAt: null };
  if (mode === "draft") return { published: false, publishAt: null };
  const iso = istInputToIso(scheduleInput);
  if (!iso) return { error: "Pick a date and time to schedule publishing." };
  if (new Date(iso).getTime() <= Date.now() + 60_000) return { error: "The scheduled time must be in the future." };
  return { published: false, publishAt: iso };
}

const OPTIONS: { mode: PublishMode; label: string; icon: React.ElementType }[] = [
  { mode: "draft", label: "Draft", icon: EyeOff },
  { mode: "now", label: "Publish now", icon: Send },
  { mode: "schedule", label: "Schedule", icon: CalendarClock },
];

export default function PublishControl({ mode, scheduleInput, onModeChange, onScheduleChange, theme = "light" }: {
  mode: PublishMode;
  scheduleInput: string;
  onModeChange: (m: PublishMode) => void;
  onScheduleChange: (v: string) => void;
  theme?: "light" | "dark";
}) {
  const dark = theme === "dark";
  return (
    <fieldset>
      <legend className={`mb-1.5 block text-sm font-medium ${dark ? "text-gray-300" : "text-gray-700"}`}>Visibility</legend>
      <div role="radiogroup" className={`inline-flex rounded-lg p-0.5 ${dark ? "bg-gray-800" : "bg-gray-100"}`}>
        {OPTIONS.map(({ mode: m, label, icon: Icon }) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onModeChange(m)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? dark ? "bg-gray-700 text-white shadow-sm" : "bg-white text-gray-900 shadow-sm"
                  : dark ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          );
        })}
      </div>
      {mode === "schedule" && (
        <div className="mt-3">
          <input
            type="datetime-local"
            value={scheduleInput}
            onChange={(e) => onScheduleChange(e.target.value)}
            aria-label="Publish date and time (IST)"
            className={dark
              ? "rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              : "h-9 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"}
          />
          <p className={`mt-1 text-xs ${dark ? "text-gray-500" : "text-gray-500"}`}>
            Time is in IST. It stays a draft and goes live automatically (checked every few minutes).
          </p>
        </div>
      )}
    </fieldset>
  );
}
