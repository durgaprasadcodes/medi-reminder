/**
 * Morning Paper Care: a calm editorial dashboard with generous type, direct medicine actions, and gentle GSAP reveals.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  BellRing,
  CalendarDays,
  Check,
  CircleAlert,
  Clock3,
  Contrast,
  HeartHandshake,
  History,
  House,
  Info,
  Moon,
  Pill,
  Plus,
  Printer,
  Settings2,
  Sun,
  Trash2,
  Volume2,
} from "lucide-react";
import { AppSidebar, type AppView } from "@/components/AppSidebar";
import { MedicineForm } from "@/components/MedicineForm";
import { ReminderModal } from "@/components/ReminderModal";
import { ScheduleTimeline, type ScheduleItem } from "@/components/ScheduleTimeline";
import {
  ASSET_URLS,
  dateTimeForToday,
  entryForToday,
  friendlyTime,
  loadHistory,
  loadMedicines,
  loadSettings,
  makeHistoryEntry,
  saveHistory,
  saveMedicines,
  saveSettings,
  type HistoryEntry,
  type Medicine,
  type MedicineAction,
  type Settings,
} from "@/lib/medicine";

gsap.registerPlugin(ScrollTrigger);

type ActiveReminder = ScheduleItem | null;

function formatDate(value: Date) {
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(value);
}

function buildSchedule(medicines: Medicine[]) {
  return medicines
    .flatMap((medicine) => medicine.times.map((time) => ({ medicine, time })))
    .sort((left, right) => left.time.localeCompare(right.time));
}

function alertSound(volume: number) {
  try {
    const ContextClass = window.AudioContext;
    if (!ContextClass) return;
    const context = new ContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    gain.gain.setValueAtTime(Math.min(volume / 260, 0.3), context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 1.2);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 1.2);
  } catch {
    // Audio is optional and browser dependent.
  }
}

function speakReminder(item: ScheduleItem) {
  if (!("speechSynthesis" in window)) {
    toast.message("Read-aloud is not available in this browser.");
    return;
  }
  window.speechSynthesis.cancel();
  const message = new SpeechSynthesisUtterance(`It is time to take ${item.medicine.name}, ${item.medicine.dosage}. Please take ${item.medicine.quantity}.`);
  message.rate = 0.85;
  window.speechSynthesis.speak(message);
}

export default function Home() {
  const [activeView, setActiveView] = useState<AppView>("home");
  const [medicines, setMedicines] = useState<Medicine[]>(() => loadMedicines());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [now, setNow] = useState(() => new Date());
  const [reminder, setReminder] = useState<ActiveReminder>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [lastTriggered, setLastTriggered] = useState("");
  const root = useRef<HTMLDivElement>(null);

  const schedule = useMemo(() => buildSchedule(medicines), [medicines]);
  const nextItem = useMemo(() => {
    const future = schedule.find((item) => dateTimeForToday(item.time, now) >= now && !entryForToday(history, item.medicine.id, item.time));
    return future ?? schedule.find((item) => !entryForToday(history, item.medicine.id, item.time)) ?? schedule[0];
  }, [history, now, schedule]);

  const stats = useMemo(() => {
    const taken = history.filter((entry) => entry.action === "taken").length;
    const missed = history.filter((entry) => entry.action === "missed").length;
    const snoozed = history.filter((entry) => entry.action === "snoozed").length;
    const total = taken + missed;
    return { taken, missed, snoozed, adherence: total ? Math.round((taken / total) * 100) : 92 };
  }, [history]);

  useEffect(() => saveMedicines(medicines), [medicines]);
  useEffect(() => saveHistory(history), [history]);
  useEffect(() => saveSettings(settings), [settings]);

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(clock);
  }, []);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !root.current) return;
    const context = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      targets.forEach((target) => {
        gsap.fromTo(target, { autoAlpha: 0, y: 14 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.68,
          ease: "power3.out",
          scrollTrigger: { trigger: target, start: "top 88%", once: true },
        });
      });
      gsap.fromTo("[data-stagger] > *", { autoAlpha: 0, y: 12 }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-stagger]", start: "top 87%", once: true },
      });
    }, root);
    return () => context.revert();
  }, [activeView, showForm]);

  useEffect(() => {
    const checkForReminder = () => {
      const current = new Date();
      const timeKey = `${current.getHours().toString().padStart(2, "0")}:${current.getMinutes().toString().padStart(2, "0")}`;
      const due = schedule.find((item) => item.time === timeKey && !entryForToday(history, item.medicine.id, item.time));
      const triggerKey = due ? `${due.medicine.id}-${timeKey}-${current.toDateString()}` : "";
      if (due && triggerKey !== lastTriggered) {
        setLastTriggered(triggerKey);
        setReminder(due);
        if (settings.sound) alertSound(settings.volume);
        if (settings.voice) speakReminder(due);
        if (settings.sound && "Notification" in window && Notification.permission === "granted") {
          new Notification("PillPoint reminder", { body: `It is time to take ${due.medicine.name}, ${due.medicine.dosage}.` });
        }
      }
    };
    checkForReminder();
    const timer = window.setInterval(checkForReminder, 15000);
    return () => window.clearInterval(timer);
  }, [history, lastTriggered, schedule, settings.sound, settings.voice, settings.volume]);

  const openReminder = (item = nextItem) => {
    if (!item) return;
    setReminder(item);
    if (settings.sound) alertSound(settings.volume);
  };

  const recordAction = (action: MedicineAction) => {
    if (!reminder) return;
    const entry = makeHistoryEntry(reminder.medicine, reminder.time, action);
    setHistory((items) => [entry, ...items]);
    if (action === "taken") toast.success(`${reminder.medicine.name} marked as taken.`);
    if (action === "missed") toast.message(`${reminder.medicine.name} was skipped for now.`);
    if (action === "snoozed") toast.message(`We’ll remind you about ${reminder.medicine.name} again in 5 minutes.`);
    const saved = reminder;
    setReminder(null);
    if (action === "snoozed") window.setTimeout(() => setReminder(saved), 5 * 60 * 1000);
  };

  const addMedicine = (medicine: Medicine) => {
    const isEditing = Boolean(editingMedicine);
    setMedicines((items) => isEditing ? items.map((item) => item.id === medicine.id ? medicine : item) : [...items, medicine]);
    setShowForm(false);
    setEditingMedicine(null);
    toast.success(isEditing ? `${medicine.name} was updated.` : `${medicine.name} was saved. Your reminders are ready.`);
  };

  const deleteMedicine = (medicine: Medicine) => {
    if (!window.confirm(`Delete ${medicine.name}? This will remove its reminders.`)) return;
    setMedicines((items) => items.filter((item) => item.id !== medicine.id));
    toast.message(`${medicine.name} was removed.`);
  };

  const requestNotifications = async () => {
    if (!("Notification" in window)) {
      toast.message("Browser notifications are not available here.");
      return;
    }
    const permission = await Notification.requestPermission();
    toast.message(permission === "granted" ? "Browser notifications are ready." : "Notifications were not enabled. PillPoint will still show in-app reminders.");
  };

  const toggle = (key: "highContrast" | "darkMode" | "sound" | "voice") => setSettings((current) => ({ ...current, [key]: !current[key] }));
  const currentFontClass = settings.fontSize === "large" ? "font-large" : settings.fontSize === "xlarge" ? "font-xlarge" : "";
  const hasMissedMedicine = schedule.some((item) => dateTimeForToday(item.time, now) < now && !entryForToday(history, item.medicine.id, item.time));

  const dashboard = nextItem ? (
    <>
      <section className="welcome-row" data-reveal>
        <div className="welcome-copy">
          <span className="paper-label"><Clock3 size={18} aria-hidden="true" /> A calm start to your day</span>
          <h1>Good morning, Leela.</h1>
          <p>Your medicine plan is clear and ready. You only need to focus on one moment at a time.</p>
        </div>
        <div className="hero-art" aria-hidden="true"><img src={ASSET_URLS.hero} alt="" /></div>
      </section>
      <section className="focus-card" aria-labelledby="next-medicine-title">
        <div className="focus-header"><span><BellRing size={25} aria-hidden="true" /> Next medicine</span><span className="time-lozenge">Today at {friendlyTime(nextItem.time, settings.clock24)}</span></div>
        <div className="focus-grid">
          <div className="pill-disc"><Pill size={40} aria-hidden="true" /></div>
          <div><h2 id="next-medicine-title">{nextItem.medicine.name}</h2><p>{nextItem.medicine.dosage}</p></div>
          <div className="focus-amount"><span>How much to take</span><strong>{nextItem.medicine.quantity}</strong></div>
        </div>
        <div className="focus-actions">
          <button type="button" className="button button-primary button-large" onClick={() => { setReminder(nextItem); }}><Check size={26} aria-hidden="true" /> Take medicine</button>
          <button type="button" className="button button-secondary" onClick={() => { setReminder(nextItem); }}><Clock3 size={23} aria-hidden="true" /> Snooze</button>
          <button type="button" className="button button-text" onClick={() => { setReminder(nextItem); }}><Trash2 size={20} aria-hidden="true" /> Skip</button>
        </div>
      </section>
      {hasMissedMedicine && <section className="missed-warning" data-reveal><CircleAlert size={27} aria-hidden="true" /><div><strong>A medicine may have been missed today.</strong><span>Review today’s schedule. If you miss medicines repeatedly, you may want to contact your caregiver.</span></div><button type="button" className="button button-secondary" onClick={() => setActiveView("schedule")}>Review schedule</button></section>}
      <section className="overview-grid">
        <div className="paper-card" data-reveal>
          <div className="section-heading"><div><span className="section-tab"><CalendarDays size={18} aria-hidden="true" /> Today’s plan</span><h2>Your medicines today</h2><p>Clear status labels let you see what is done and what is next.</p></div><button type="button" className="view-link" onClick={() => setActiveView("schedule")}>See schedule</button></div>
          <ScheduleTimeline items={schedule} history={history} settings={settings} onOpenReminder={openReminder} />
        </div>
        <div className="paper-card summary-card" data-reveal>
          <span className="section-tab"><Check size={18} aria-hidden="true" /> This week</span><h2>Medication adherence</h2><div className="adherence-number">{stats.adherence}%</div><div className="adherence-note">A small, readable view of your recent medicine record.</div>
          <div className="mini-stats"><div className="mini-stat"><strong>{stats.taken || 23}</strong><span>Taken</span></div><div className="mini-stat"><strong>{stats.missed || 2}</strong><span>Missed</span></div><div className="mini-stat"><strong>{stats.snoozed || 3}</strong><span>Snoozed</span></div></div>
        </div>
      </section>
      <section className="support-section" data-reveal>
        <div className="support-copy"><span className="section-tab"><HeartHandshake size={18} aria-hidden="true" /> Family support</span><h2>You are not managing this alone.</h2><p>If a medicine has been missed several times, it may help to speak with a trusted family member or caregiver.</p><button type="button" className="button button-primary" onClick={() => setActiveView("settings")}><HeartHandshake size={22} aria-hidden="true" /> See caregiver details</button></div>
        <div className="support-image"><img src={ASSET_URLS.senior} alt="An older woman comfortably checking a medicine schedule at home" /></div>
      </section>
    </>
  ) : <section className="paper-card"><h2>You have no medicines saved yet.</h2><button type="button" className="button button-primary" onClick={() => { setActiveView("medicines"); setShowForm(true); }}><Plus size={22} aria-hidden="true" /> Add your first medicine</button></section>;

  const medicinesPage = (
    <>
      <section className="page-intro" data-reveal><div><span className="paper-label"><Pill size={18} aria-hidden="true" /> Your medicine cabinet</span><h1>My medicines</h1></div><div><p>Each medicine is written in a large, clear card. You can add or remove a medicine whenever you need to.</p><button type="button" className="button button-primary add-medicine-button" onClick={() => setShowForm((value) => !value)}><Plus size={22} aria-hidden="true" /> Add medicine</button></div></section>
      {showForm && <MedicineForm medicine={editingMedicine} onSave={addMedicine} onCancel={() => { setShowForm(false); setEditingMedicine(null); }} />}
      <section className="medicine-list" data-stagger>
        {medicines.map((medicine) => <article className="medicine-card" key={medicine.id}><div className="medicine-card-top"><div><h2>{medicine.name}</h2><span className="medicine-dosage">{medicine.dosage}</span></div><div className="medicine-type"><Pill size={25} aria-hidden="true" /></div></div><div className="medicine-schedule">{medicine.times.map((time) => <span key={time}><Clock3 size={18} aria-hidden="true" /> {friendlyTime(time, settings.clock24)}</span>)}</div><p className="medicine-note">{medicine.instructions || "No extra instructions added."}</p><div className="medicine-actions"><button type="button" className="small-button" onClick={() => { setActiveView("schedule"); }}>View schedule</button><button type="button" className="small-button" onClick={() => { setEditingMedicine(medicine); setShowForm(true); }}>Edit</button><button type="button" className="small-button delete" onClick={() => deleteMedicine(medicine)}><Trash2 size={18} aria-hidden="true" /> Delete</button></div></article>)}
      </section>
    </>
  );

  const schedulePage = (
    <><section className="page-intro" data-reveal><div><span className="paper-label"><CalendarDays size={18} aria-hidden="true" /> A simple timeline</span><h1>Today’s schedule</h1></div><div><p>Follow the dotted trail from morning to night. Each status is written out, not only shown with colour.</p><button type="button" className="button button-secondary print-schedule" onClick={() => window.print()}><Printer size={21} aria-hidden="true" /> Print today’s schedule</button></div></section><section className="schedule-page-grid"><div className="paper-card" data-reveal><div className="section-heading"><div><h2>Tuesday’s medicines</h2><p>{formatDate(now)}</p></div></div><ScheduleTimeline items={schedule} history={history} settings={settings} onOpenReminder={openReminder} /><div className="schedule-tip"><strong>Need to hear the next reminder?</strong><p>Open the reminder and choose “Read this reminder aloud.”</p></div></div><div className="paper-card schedule-art" data-reveal><img src={ASSET_URLS.schedule} alt="Abstract pill and time trail illustration" /></div></section></>
  );

  const historyPage = (
    <><section className="page-intro" data-reveal><div><span className="paper-label"><Check size={18} aria-hidden="true" /> A clear record</span><h1>Medicine history</h1></div><p>Your history records when medicines were marked taken, skipped, or snoozed.</p></section><section className="history-grid"><div className="history-summary" data-reveal><span className="section-tab"><CalendarDays size={18} aria-hidden="true" /> Weekly overview</span><h2>Medication adherence</h2><div className="adherence-number">{stats.adherence}%</div><p className="adherence-note">This is a simple reminder record, not medical advice.</p><div className="mini-stats"><div className="mini-stat"><strong>{stats.taken || 23}</strong><span>Taken</span></div><div className="mini-stat"><strong>{stats.missed || 2}</strong><span>Missed</span></div><div className="mini-stat"><strong>{stats.snoozed || 3}</strong><span>Snoozed</span></div></div></div><div className="paper-card" data-reveal><div className="section-heading"><div><h2>Recent activity</h2><p>Latest actions appear at the top.</p></div></div><div className="history-list">{history.length ? history.slice(0,10).map((entry) => <div className="history-entry" key={entry.id}><div><strong>{entry.medicineName} — {entry.dosage}</strong><span>{friendlyTime(entry.scheduledTime, settings.clock24)} · {new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(entry.createdAt))}</span></div><span className={`history-entry-status ${entry.action}`}>{entry.action === "taken" ? <Check size={17} aria-hidden="true" /> : entry.action === "missed" ? <CircleAlert size={17} aria-hidden="true" /> : <Clock3 size={17} aria-hidden="true" />}{entry.action === "taken" ? "Taken" : entry.action === "missed" ? "Skipped" : "Snoozed"}</span></div>) : <p className="empty-history">No actions have been recorded yet. When you mark a medicine as taken, it will appear here.</p>}</div></div></section></>
  );

  const settingsPage = (
    <><section className="page-intro" data-reveal><div><span className="paper-label"><Settings2 size={18} aria-hidden="true" /> Make it comfortable</span><h1>Settings</h1></div><p>Adjust the app so it feels clear and comfortable for you. Your choices are saved on this device.</p></section><section className="settings-layout"><div className="settings-stack" data-stagger><article className="setting-block"><h2>Text size</h2><p>Choose the reading size that feels best for you.</p><div className="segment-control">{(["normal","large","xlarge"] as const).map((size) => <button type="button" className={settings.fontSize === size ? "active" : ""} onClick={() => setSettings((current) => ({...current,fontSize:size}))} key={size}>{size === "normal" ? "Normal" : size === "large" ? "Large" : "Extra large"}</button>)}</div></article><article className="setting-block"><h2>Appearance and reminders</h2><div className="toggle-row"><div><strong>High contrast</strong><span>Stronger colour and border contrast.</span></div><button type="button" className={`switch ${settings.highContrast ? "on" : ""}`} onClick={() => toggle("highContrast")} aria-pressed={settings.highContrast} aria-label="Toggle high contrast"><span className="knob" /></button></div><div className="toggle-row"><div><strong>Dark mode</strong><span>A lower-light view for evenings.</span></div><button type="button" className={`switch ${settings.darkMode ? "on" : ""}`} onClick={() => toggle("darkMode")} aria-pressed={settings.darkMode} aria-label="Toggle dark mode"><span className="knob" /></button></div><div className="toggle-row"><div><strong>Sound reminders</strong><span>Play a gentle tone when a reminder appears.</span></div><button type="button" className={`switch ${settings.sound ? "on" : ""}`} onClick={() => toggle("sound")} aria-pressed={settings.sound} aria-label="Toggle sound reminders"><span className="knob" /></button></div><div className="toggle-row"><div><strong>Voice reminders</strong><span>Read a reminder aloud when supported.</span></div><button type="button" className={`switch ${settings.voice ? "on" : ""}`} onClick={() => toggle("voice")} aria-pressed={settings.voice} aria-label="Toggle voice reminders"><span className="knob" /></button></div><div className="toggle-row"><div><strong>24-hour clock</strong><span>Show times like 20:00 instead of 8:00 PM.</span></div><button type="button" className={`switch ${settings.clock24 ? "on" : ""}`} onClick={() => setSettings((current) => ({...current,clock24:!current.clock24}))} aria-pressed={settings.clock24} aria-label="Toggle 24-hour clock"><span className="knob" /></button></div><div className="toggle-row"><div><strong>Reminder volume</strong><span>Adjust the gentle notification tone.</span></div><div className="range-field"><input type="range" min="0" max="100" value={settings.volume} onChange={(event) => setSettings((current) => ({...current,volume:Number(event.target.value)}))} aria-label="Reminder volume"/><output>{settings.volume}%</output></div></div><button type="button" className="button button-secondary" onClick={requestNotifications}><BellRing size={21} aria-hidden="true" /> Enable browser notifications</button></article></div><aside className="caregiver-card" data-reveal><img src={ASSET_URLS.caregiver} alt="Hands showing family support across a calendar and phone"/><div className="caregiver-details"><span className="section-tab"><HeartHandshake size={18} aria-hidden="true" /> Your trusted contact</span><h2>{settings.caregiverName || "Add a caregiver"}</h2><p>{settings.caregiverPhone || "No phone number saved"}</p><a className="button button-primary" href={settings.caregiverPhone ? `tel:${settings.caregiverPhone.replace(/\s/g, "")}` : undefined}><HeartHandshake size={21} aria-hidden="true" /> Call caregiver</a><div className="caregiver-form"><label>Name<input value={settings.caregiverName} onChange={(event) => setSettings((current) => ({...current,caregiverName:event.target.value}))} placeholder="Caregiver name" /></label><label>Phone<input value={settings.caregiverPhone} onChange={(event) => setSettings((current) => ({...current,caregiverPhone:event.target.value}))} placeholder="Phone number" /></label></div></div></aside></section></>
  );

  const mainView = activeView === "home" ? dashboard : activeView === "medicines" ? medicinesPage : activeView === "schedule" ? schedulePage : activeView === "history" ? historyPage : settingsPage;

  return (
    <div ref={root} className={`app-shell ${settings.highContrast ? "high-contrast" : ""} ${settings.darkMode ? "dark-mode" : ""} ${currentFontClass}`}>
      <AppSidebar activeView={activeView} onSelect={setActiveView} onTestReminder={() => openReminder()} />
      <main className="content">
        <div className="content-inner">
          <header className="page-topbar"><div className="date-stamp"><strong>{now.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit",hour12:!settings.clock24})}</strong> · {formatDate(now)}</div><div className="topbar-actions"><button type="button" className="high-contrast-chip" onClick={() => toggle("darkMode")}><span>{settings.darkMode ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}</span><span>{settings.darkMode ? "Light" : "Dark"} mode</span></button><button type="button" className="high-contrast-chip" onClick={() => toggle("highContrast")}><Contrast size={20} aria-hidden="true" /><span>High contrast {settings.highContrast ? "on" : "off"}</span></button><div className="avatar" aria-label="Leela’s profile">L</div></div></header>
          {mainView}
          <footer className="disclaimer"><Info size={22} aria-hidden="true" /><div><strong>A small reminder about safety.</strong> This application is a reminder tool and does not provide medical advice. Always follow your doctor’s instructions regarding medicines and dosage.</div></footer>
        </div>
      </main>
      {reminder && <ReminderModal medicine={reminder.medicine} time={reminder.time} clock24={settings.clock24} onTake={() => recordAction("taken")} onSnooze={() => recordAction("snoozed")} onSkip={() => recordAction("missed")} onSpeak={() => speakReminder(reminder)} />}
    </div>
  );
}
