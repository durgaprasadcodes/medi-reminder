/**
 * Morning Paper Care: the planner-spine navigation uses large labels and undeniable destinations.
 */
import {
  CalendarDays,
  Clock3,
  HeartHandshake,
  History,
  House,
  Pill,
  Settings2,
} from "lucide-react";
import { BrandMark } from "./BrandMark";

export type AppView = "home" | "medicines" | "schedule" | "history" | "settings";

const navItems: { id: AppView; label: string; icon: typeof House }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "medicines", label: "My medicines", icon: Pill },
  { id: "schedule", label: "Today’s schedule", icon: CalendarDays },
  { id: "history", label: "History", icon: History },
  { id: "settings", label: "Settings", icon: Settings2 },
];

export function AppSidebar({
  activeView,
  onSelect,
  onTestReminder,
}: {
  activeView: AppView;
  onSelect: (view: AppView) => void;
  onTestReminder: () => void;
}) {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-top">
        <BrandMark />
        <nav className="primary-nav" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-button ${activeView === item.id ? "is-active" : ""}`}
                onClick={() => onSelect(item.id)}
                aria-current={activeView === item.id ? "page" : undefined}
              >
                <Icon size={25} strokeWidth={2.3} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <div className="sidebar-footer">
        <div className="care-helper">
          <HeartHandshake size={25} aria-hidden="true" />
          <div>
            <strong>Need help?</strong>
            <span>Your caregiver is one tap away.</span>
          </div>
        </div>
        <button type="button" className="test-reminder" onClick={onTestReminder}>
          <Clock3 size={21} aria-hidden="true" />
          Test a reminder
        </button>
      </div>
    </aside>
  );
}
