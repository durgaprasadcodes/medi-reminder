/**
 * Morning Paper Care: shared medicine data keeps the experience calm, direct, and reliable.
 */
export type MedicineType = "Tablet" | "Capsule" | "Syrup" | "Injection" | "Other";

export type Medicine = {
  id: string;
  name: string;
  dosage: string;
  type: MedicineType;
  quantity: string;
  times: string[];
  startDate: string;
  endDate: string;
  instructions: string;
};

export type MedicineAction = "taken" | "missed" | "snoozed";

export type HistoryEntry = {
  id: string;
  medicineId: string;
  medicineName: string;
  dosage: string;
  scheduledTime: string;
  action: MedicineAction;
  createdAt: string;
};

export type Settings = {
  fontSize: "normal" | "large" | "xlarge";
  highContrast: boolean;
  darkMode: boolean;
  sound: boolean;
  voice: boolean;
  volume: number;
  clock24: boolean;
  caregiverName: string;
  caregiverPhone: string;
};

export const ASSET_URLS = {
  logo: "https://static.vecteezy.com/system/resources/thumbnails/051/767/525/small/red-and-white-capsule-pill-illustration-for-medical-and-healthcare-designs-free-png.png",
  hero: "/manus-storage/pillpoint-hero-art_fa287ad5.png",
  senior: "/manus-storage/pillpoint-senior-support_b4c5d68a.png",
  schedule: "/manus-storage/pillpoint-schedule-art_da3f139b.png",
  caregiver: "/manus-storage/pillpoint-caregiver-art_33fa71a4.png",
};

const storageKeys = {
  medicines: "pillpoint-medicines",
  history: "pillpoint-history",
  settings: "pillpoint-settings",
};

const defaultSettings: Settings = {
  fontSize: "normal",
  highContrast: false,
  darkMode: false,
  sound: true,
  voice: false,
  volume: 70,
  clock24: false,
  caregiverName: "Ravi",
  caregiverPhone: "+91 98765 43210",
};

const demoMedicines: Medicine[] = [
  {
    id: "metformin",
    name: "Metformin",
    dosage: "500 mg",
    type: "Tablet",
    quantity: "1 tablet",
    times: ["08:00"],
    startDate: "2026-08-01",
    endDate: "",
    instructions: "Take after breakfast with water.",
  },
  {
    id: "aspirin",
    name: "Aspirin",
    dosage: "75 mg",
    type: "Tablet",
    quantity: "1 tablet",
    times: ["13:00"],
    startDate: "2026-08-01",
    endDate: "",
    instructions: "Take with lunch, unless your doctor advised otherwise.",
  },
  {
    id: "vitamin-d",
    name: "Vitamin D",
    dosage: "1000 IU",
    type: "Capsule",
    quantity: "1 capsule",
    times: ["20:00"],
    startDate: "2026-08-01",
    endDate: "",
    instructions: "Take after dinner with water.",
  },
];

function read<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadMedicines() {
  return read<Medicine[]>(storageKeys.medicines, demoMedicines);
}

export function saveMedicines(value: Medicine[]) {
  write(storageKeys.medicines, value);
}

export function loadHistory() {
  return read<HistoryEntry[]>(storageKeys.history, []);
}

export function saveHistory(value: HistoryEntry[]) {
  write(storageKeys.history, value);
}

export function loadSettings() {
  return { ...defaultSettings, ...read<Partial<Settings>>(storageKeys.settings, {}) };
}

export function saveSettings(value: Settings) {
  write(storageKeys.settings, value);
}

export function dayKey(date = new Date()) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function dateTimeForToday(time: string, now = new Date()) {
  const [hours, minutes] = time.split(":").map(Number);
  const value = new Date(now);
  value.setHours(hours, minutes, 0, 0);
  return value;
}

export function friendlyTime(time: string, clock24 = false) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: !clock24,
  }).format(date);
}

export function isEntryForToday(entry: HistoryEntry, medicineId: string, time: string) {
  return (
    entry.medicineId === medicineId &&
    entry.scheduledTime === time &&
    dayKey(new Date(entry.createdAt)) === dayKey()
  );
}

export function entryForToday(history: HistoryEntry[], medicineId: string, time: string) {
  return history.find((isEntryForToday(entry, medicineId, time)));
}

export function makeHistoryEntry(
  medicine: Medicine,
  scheduledTime: string,
  action: MedicineAction,
): HistoryEntry {
  return {
    id: `${medicine.id}-${scheduledTime}-${Date.now()}`,
    medicineId: medicine.id,
    medicineName: medicine.name,
    dosage: medicine.dosage,
    scheduledTime,
    action,
    createdAt: new Date().toISOString(),
  };
}
