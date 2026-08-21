/**
 * Morning Paper Care: time-first rows and written status labels keep daily schedules glanceable.
 */
import { Check, Clock3, Pill, TriangleAlert } from "lucide-react";
import type { HistoryEntry, Medicine, Settings } from "@/lib/medicine";
import { entryForToday, friendlyTime } from "@/lib/medicine";

export type ScheduleItem = { medicine: Medicine; time: string };

export function ScheduleTimeline({
  items,
  history,
  settings,
  onOpenReminder,
}: {
  items: ScheduleItem[];
  history: HistoryEntry[];
  settings: Settings;
  onOpenReminder: (item: ScheduleItem) => void;
}) {
  const currentMoment = new Date();
  return (
    <div className="schedule-timeline">
      {items.map((item) => {
        const entry = entryForToday(history, item.medicine.id, item.time);
        const scheduled = new Date();
        const [hours, minutes] = item.time.split(":").map(Number);
        scheduled.setHours(hours, minutes, 0, 0);
        const status = entry?.action === "taken" ? "taken" : entry?.action === "snoozed" ? "snoozed" : scheduled < currentMoment ? "missed" : "upcoming";
        const StatusIcon = status === "taken" ? Check : status === "missed" ? TriangleAlert : Clock3;
        const statusText = status === "taken" ? "Taken" : status === "missed" ? "Missed" : status === "snoozed" ? "Snoozed" : "Upcoming";
        return (
          <article className={`schedule-row status-${status}`} key={`${item.medicine.id}-${item.time}`}>
            <div className="timeline-node" aria-hidden="true" />
            <div className="schedule-time">{friendlyTime(item.time, settings.clock24)}</div>
            <div className="schedule-content">
              <div className="schedule-medicine"><Pill size={22} aria-hidden="true" /> <strong>{item.medicine.name}</strong> <span>— {item.medicine.dosage}</span></div>
              <span className={`status-label ${status}`}><StatusIcon size={18} aria-hidden="true" /> {statusText}</span>
            </div>
            {status === "upcoming" && <button type="button" className="schedule-remind" onClick={() => onOpenReminder(item)}>View reminder</button>}
          </article>
        );
      })}
    </div>
  );
}
