import { useState } from "preact/hooks";
import { useApp } from "../context";
import { X, TriangleAlert } from "lucide-preact";
import { conflictsFrom, describeConflict, type Conflict } from "@/lib/conflicts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { today } from "@/lib/dates";

interface Props {
  onClose: () => void;
  defaultDate?: string;
  defaultClientId?: number;
  defaultStaffId?: number | null;
  defaultStartTime?: string;
}

export function CreateAppointment({ onClose, defaultDate, defaultClientId, defaultStaffId, defaultStartTime }: Props) {
  const { addAppointment, clientLookup, staffLookup, services, setError } = useApp();
  const [clientId, setClientId] = useState(defaultClientId ? String(defaultClientId) : "");
  const [staffId, setStaffId] = useState(defaultStaffId ? String(defaultStaffId) : "");
  const [date, setDate] = useState(defaultDate || today());
  const [startTime, setStartTime] = useState(defaultStartTime || "09:00");
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [conflicts, setConflicts] = useState<Conflict[] | null>(null);

  const toggleService = (id: number) => {
    setConflicts(null);
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const totalPrice = services
    .filter((s) => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.price, 0);

  const totalDuration = services
    .filter((s) => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.duration, 0);

  const handleSubmit = async (allowConflict = false) => {
    if (!clientId) { setError("Please select a client"); return; }
    setSaving(true);
    setConflicts(null);
    try {
      await addAppointment({
        client_id: parseInt(clientId),
        staff_id: staffId ? parseInt(staffId) : null,
        scheduled_date: date,
        start_time: startTime,
        notes,
        service_ids: selectedServices,
        ...(allowConflict ? { allow_conflict: true } : {}),
      });
      onClose();
    } catch (err) {
      // A clash is answered in the form, next to the time that caused it, rather
      // than thrown at the page as a failure: the booking is one field away.
      const clashes = conflictsFrom(err);
      if (clashes) setConflicts(clashes);
      else setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New booking</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="booking-client">Client *</Label>
              <select id="booking-client" className="select-field" value={clientId} onChange={(e) => setClientId((e.target as HTMLSelectElement).value)}>
                <option value="">Select client...</option>
                {clientLookup.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="booking-staff">Staff</Label>
              <select id="booking-staff" className="select-field" value={staffId} onChange={(e) => { setStaffId((e.target as HTMLSelectElement).value); setConflicts(null); }}>
                <option value="">Unassigned</option>
                {staffLookup.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => { setDate((e.target as HTMLInputElement).value); setConflicts(null); }} />
            </div>
            <div className="space-y-1.5">
              <Label>Start time</Label>
              <Input type="time" value={startTime} onChange={(e) => { setStartTime((e.target as HTMLInputElement).value); setConflicts(null); }} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Services</Label>
            <div className="flex flex-wrap gap-2">
              {services.filter((s) => s.active).map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  aria-pressed={selectedServices.includes(svc.id)}
                  className={cn(
                    "flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-[0.8125rem] font-medium transition-colors",
                    selectedServices.includes(svc.id)
                      ? "bg-accent-tint text-accent-text shadow-[inset_0_0_0_1px_var(--accent-brand)]"
                      : "bg-card text-foreground shadow-raised hover:bg-secondary"
                  )}
                  onClick={() => toggleService(svc.id)}
                >
                  <span className="brand-mark inline-block size-2 rounded-full" style={{ "--brand": svc.color }} />
                  {svc.name}
                  <span className="tabular text-xs font-normal opacity-80">{svc.duration}m &middot; ${svc.price}</span>
                </button>
              ))}
            </div>
            {selectedServices.length > 0 && (
              <p className="tabular text-[0.8125rem] font-medium">
                Total: {totalDuration} min &middot; ${totalPrice.toFixed(2)}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea rows={3} placeholder="Special requests, preferences…" value={notes} onChange={(e) => setNotes((e.target as HTMLTextAreaElement).value)} />
          </div>
        </div>
        {conflicts && (
          <div role="alert" className="flex gap-2.5 rounded-sm bg-warning-tint p-3 text-sm">
            <TriangleAlert className="mt-0.5 size-4 flex-shrink-0 text-warning" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium">
                {staffLookup.find((s) => String(s.id) === staffId)?.name ?? "That staff member"} is not free then.
              </p>
              <ul className="text-muted-foreground">
                {conflicts.map((c) => (
                  <li key={`${c.start_time}-${c.label}`}>{describeConflict(c)}</li>
                ))}
              </ul>
              <p className="text-muted-foreground">Pick another time or staff member, or book it anyway.</p>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          {conflicts && (
            <Button variant="outline" disabled={saving} onClick={() => handleSubmit(true)}>
              Book anyway
            </Button>
          )}
          <Button disabled={saving} onClick={() => handleSubmit()}>
            {saving ? "Booking…" : "Create booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
