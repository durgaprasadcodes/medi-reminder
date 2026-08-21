/**
 * Morning Paper Care: a single focused choice set keeps timed medicine alerts unmistakable.
 */
import { BellRing, Check, Clock3, Pill, Volume2, X } from "lucide-react";
import type { Medicine } from "@/lib/medicine";
import { friendlyTime } from "@/lib/medicine";

export function ReminderModal({
  medicine,
  time,
  clock24,
  onTake,
  onSnooze,
  onSkip,
  onSpeak,
}: {
  medicine: Medicine;
  time: string;
  clock24: boolean;
  onTake: () => void;
  onSnooze: () => void;
  onSkip: () => void;
  onSpeak: () => void;
}) {
  return (
    <div className="reminder-backdrop" role="presentation">
      <section className="reminder-modal" role="dialog" aria-modal="true" aria-labelledby="reminder-title">
        <div className="reminder-kicker"><BellRing size={24} aria-hidden="true" /> Medicine time</div>
        <div className="reminder-pill-icon"><Pill size={42} aria-hidden="true" /></div>
        <h2 id="reminder-title">{medicine.name}</h2>
        <p className="reminder-dose">{medicine.dosage}</p>
        <p className="reminder-instruction">Take {medicine.quantity || "your medicine"} now.</p>
        <div className="reminder-time"><Clock3 size={22} aria-hidden="true" /> Scheduled for {friendlyTime(time, clock24)}</div>
        <div className="modal-actions">
          <button type="button" className="button button-primary button-large" onClick={onTake}>
            <Check size={26} aria-hidden="true" /> I took it
          </button>
          <button type="button" className="button button-secondary" onClick={onSnooze}>
            <Clock3 size={24} aria-hidden="true" /> Remind me later
          </button>
          <button type="button" className="button button-text" onClick={onSkip}>
            <X size={22} aria-hidden="true" /> Skip for now
          </button>
        </div>
        <button type="button" className="speak-action" onClick={onSpeak}>
          <Volume2 size={20} aria-hidden="true" /> Read this reminder aloud
        </button>
      </section>
    </div>
  );
}
