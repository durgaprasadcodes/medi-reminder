/**
 * Morning Paper Care: a short, well-spaced form makes adding a medicine feel manageable.
 */
import { CalendarPlus, Plus, Save, X } from "lucide-react";
import { useState } from "react";
import type { Medicine, MedicineType } from "@/lib/medicine";

const today = new Date().toISOString().slice(0, 10);

export function MedicineForm({
  medicine,
  onSave,
  onCancel,
}: {
  medicine?: Medicine | null;
  onSave: (medicine: Medicine) => void;
  onCancel: () => void;
}) {
  const [times, setTimes] = useState(medicine?.times ?? ["08:00"]);
  const [form, setForm] = useState({
    name: medicine?.name ?? "",
    dosage: medicine?.dosage ?? "",
    type: medicine?.type ?? ("Tablet" as MedicineType),
    quantity: medicine?.quantity ?? "1 tablet",
    startDate: medicine?.startDate ?? today,
    endDate: medicine?.endDate ?? "",
    instructions: medicine?.instructions ?? "",
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.dosage.trim()) return;
    onSave({
      ...form,
      id: medicine?.id ?? `medicine-${Date.now()}`,
      name: form.name.trim(),
      dosage: form.dosage.trim(),
      times: times.filter(Boolean),
    });
  };

  return (
    <section className="form-panel" aria-labelledby="add-medicine-heading">
      <div className="section-heading form-heading">
        <div>
          <span className="section-tab"><CalendarPlus size={18} aria-hidden="true" /> A simple form</span>
          <h2 id="add-medicine-heading">{medicine ? "Edit medicine" : "Add a medicine"}</h2>
          <p>{medicine ? "Update the details you need to change." : "Only the essentials are needed to create a reminder."}</p>
        </div>
        <button type="button" className="icon-button" onClick={onCancel} aria-label="Close add medicine form">
          <X size={24} aria-hidden="true" />
        </button>
      </div>
      <form className="medicine-form" onSubmit={submit}>
        <label>
          Medicine name
          <input required value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Example: Metformin" />
        </label>
        <label>
          Dosage
          <input required value={form.dosage} onChange={(event) => updateField("dosage", event.target.value)} placeholder="Example: 500 mg" />
        </label>
        <label>
          Medicine type
          <select value={form.type} onChange={(event) => updateField("type", event.target.value)}>
            <option value="Tablet">Tablet</option>
            <option value="Capsule">Capsule</option>
            <option value="Syrup">Syrup</option>
            <option value="Injection">Injection</option>
            <option value="Other">Other</option>
          </select>
        </label>
        <label>
          Quantity to take
          <input value={form.quantity} onChange={(event) => updateField("quantity", event.target.value)} placeholder="Example: 1 tablet" />
        </label>
        <div className="time-form-group">
          <div className="field-label">Reminder times</div>
          {times.map((time, index) => (
            <div className="time-row" key={`${time}-${index}`}>
              <input
                type="time"
                value={time}
                onChange={(event) => setTimes((items) => items.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
                aria-label={`Reminder time ${index + 1}`}
              />
              {times.length > 1 && (
                <button type="button" className="remove-time" onClick={() => setTimes((items) => items.filter((_, itemIndex) => itemIndex !== index))}>
                  <X size={20} aria-hidden="true" /> Remove
                </button>
              )}
            </div>
          ))}
          <button type="button" className="add-time" onClick={() => setTimes((items) => [...items, "13:00"])}>
            <Plus size={20} aria-hidden="true" /> Add another time
          </button>
        </div>
        <label>
          Start date
          <input type="date" value={form.startDate} onChange={(event) => updateField("startDate", event.target.value)} />
        </label>
        <label>
          End date <span className="optional">(optional)</span>
          <input type="date" value={form.endDate} onChange={(event) => updateField("endDate", event.target.value)} />
        </label>
        <label className="form-full">
          Instructions <span className="optional">(optional)</span>
          <textarea rows={3} value={form.instructions} onChange={(event) => updateField("instructions", event.target.value)} placeholder="Example: Take after breakfast with water." />
        </label>
        <div className="form-full form-actions">
          <button type="submit" className="button button-primary button-large"><Save size={24} aria-hidden="true" /> {medicine ? "Save changes" : "Save medicine"}</button>
          <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
