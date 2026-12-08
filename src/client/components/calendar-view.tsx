import { useState } from "preact/hooks";
import { useApp } from "../context";
import type { Appointment, BlockedSlot } from "../types";
import { ChevronLeft, ChevronRight, Plus, X, Ban, TriangleAlert, Download } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreateAppointment } from "./create-appointment";
import { cn } from "@/lib/utils";
import { packLanes } from "@/lib/overlap";
import { parseDate, shiftDate, today } from "@/lib/dates";
import { calendarSlotMinutes, formatCalendarTime } from "@/lib/calendar-slot";
import { conflictsFrom, describeConflict, type Conflict } from "@/lib/conflicts";
import { downloadDaySheet } from "@/lib/day-sheet";
import { FilterBar, PageHeader } from "./page-header";

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 7 AM to 8 PM

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Lay a column's appointments and blocked slots out side by side.
 *
 * Blocked time is packed together with the bookings because it competes for the
 * same person: drawing a booking over the top of a lunch break hid the break.
 */
function layOutColumn(
  appointments: Appointment[],
  blocked: BlockedSlot[],
  dayStart: number,
) {
  return packLanes([
    ...blocked.map((b) => ({
      key: `b-${b.id}`, block: b, appointment: null as Appointment | null,
      start: timeToMinutes(b.start_time) - dayStart,
      end: timeToMinutes(b.end_time) - dayStart,
    })),
    ...appointments.map((a) => ({
      key: `a-${a.id}`, block: null as BlockedSlot | null, appointment: a,
      start: timeToMinutes(a.start_time) - dayStart,
      end: timeToMinutes(a.end_time) - dayStart,
    })),
  ]);
}

/** Where a laid-out span sits across the width of its column. */
function laneStyle(lane: number, lanes: number) {
  const width = 100 / lanes;
  return { left: `calc(${lane * width}% + 4px)`, width: `calc(${width}% - 8px)` };
}

function formatHour(h: number): string {
  if (h === 0) return "12 AM";
  if (h < 12) return `${h} AM`;
  if (h === 12) return "12 PM";
  return `${h - 12} PM`;
}

export function CalendarView() {
  const {
    calendarAppointments, calendarBlocked, calendarDate, setCalendarDate,
    staffLookup, navigate, deleteBlockedSlot, addBlockedSlot, setError,
  } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [draftBooking, setDraftBooking] = useState<{ staffId: number | null; startTime: string } | null>(null);
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [blockStaff, setBlockStaff] = useState("");
  const [blockStart, setBlockStart] = useState("12:00");
  const [blockEnd, setBlockEnd] = useState("13:00");
  const [blockReason, setBlockReason] = useState("");
  const [blockConflicts, setBlockConflicts] = useState<Conflict[] | null>(null);

  const dateObj = parseDate(calendarDate);
  const todayStr = today();

  const chooseDate = (date: string) => {
    setCalendarDate(date);
    setBlockConflicts(null);
  };
  const shiftDay = (delta: number) => chooseDate(shiftDate(calendarDate, delta));

  const dayStart = HOURS[0] * 60;
  const dayEnd = (HOURS[HOURS.length - 1] + 1) * 60;
  const totalMinutes = dayEnd - dayStart;
  const hourHeight = 64;
  const totalHeight = (totalMinutes / 60) * hourHeight;

  const openBlankBooking = () => {
    setDraftBooking(null);
    setShowCreate(true);
  };

  const openSlotBooking = (staffId: number | null, column: HTMLDivElement, clientY: number) => {
    const rect = column.getBoundingClientRect();
    const minutes = calendarSlotMinutes(clientY - rect.top, rect.height, dayStart, dayEnd);
    setDraftBooking({ staffId, startTime: formatCalendarTime(minutes) });
    setShowCreate(true);
  };

  const closeBooking = () => {
    setShowCreate(false);
    setDraftBooking(null);
  };

  const handleAddBlock = async (allowConflict = false) => {
    if (!blockStaff) return;
    setBlockConflicts(null);
    try {
      await addBlockedSlot({
        staff_id: parseInt(blockStaff),
        blocked_date: calendarDate,
        start_time: blockStart,
        end_time: blockEnd,
        reason: blockReason,
        ...(allowConflict ? { allow_conflict: true } : {}),
      });
      setError(null);
      setShowBlockForm(false);
      setBlockReason("");
    } catch (err) {
      const clashes = conflictsFrom(err);
      if (clashes) setBlockConflicts(clashes);
      else setError((err as Error).message);
    }
  };

  const clearBlockConflicts = () => setBlockConflicts(null);

  return (
    <div className="flex h-full min-w-0 flex-col">
      <PageHeader title="Calendar">
        <Button variant="outline" size="sm" aria-expanded={showBlockForm} aria-controls="calendar-block-time" onClick={() => { setShowBlockForm(!showBlockForm); setBlockConflicts(null); }}>
          <Ban className="size-4" /> Block time
        </Button>
        <Button variant="outline" size="sm" onClick={() => downloadDaySheet(calendarDate, calendarAppointments, calendarBlocked)}>
          <Download className="size-4" /> Day sheet
        </Button>
        <Button size="sm" onClick={openBlankBooking}>
          <Plus className="size-4" /> New booking
        </Button>
      </PageHeader>

      <FilterBar>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => shiftDay(-1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next day" onClick={() => shiftDay(1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <Button variant="ghost" size="sm" className="px-2" disabled={calendarDate === todayStr} onClick={() => chooseDate(todayStr)}>Today</Button>
        <span className="tabular min-w-0 text-sm font-medium" aria-live="polite" aria-atomic="true">
          {dateObj.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}
        </span>
      </FilterBar>

      {showBlockForm && (
        <div id="calendar-block-time" className="shrink-0 border-b px-4 py-3">
          <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4 xl:flex xl:flex-wrap">
            <div className="col-span-2 min-w-0 space-y-1.5 xl:w-48">
              <Label htmlFor="block-staff">Staff</Label>
              <select id="block-staff" className="select-field" value={blockStaff} onChange={(e) => { setBlockStaff((e.target as HTMLSelectElement).value); clearBlockConflicts(); }}>
                <option value="">Select staff...</option>
                {staffLookup.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="min-w-0 space-y-1.5 xl:w-28">
              <Label htmlFor="block-start">Start</Label>
              <Input id="block-start" type="time" className="w-full min-w-0" value={blockStart} onChange={(e) => { setBlockStart((e.target as HTMLInputElement).value); clearBlockConflicts(); }} />
            </div>
            <div className="min-w-0 space-y-1.5 xl:w-28">
              <Label htmlFor="block-end">End</Label>
              <Input id="block-end" type="time" className="w-full min-w-0" value={blockEnd} onChange={(e) => { setBlockEnd((e.target as HTMLInputElement).value); clearBlockConflicts(); }} />
            </div>
            <div className="col-span-2 min-w-0 space-y-1.5 xl:flex-1">
              <Label htmlFor="block-reason">Reason</Label>
              <Input id="block-reason" placeholder="e.g. Lunch break" value={blockReason} onChange={(e) => setBlockReason((e.target as HTMLInputElement).value)} />
            </div>
            {blockConflicts && (
              <div role="alert" className="col-span-2 flex min-w-0 gap-2.5 rounded-sm bg-warning-tint p-3 text-sm sm:col-span-4 xl:basis-full">
                <TriangleAlert className="mt-0.5 size-4 flex-shrink-0 text-warning" aria-hidden="true" />
                <div className="min-w-0 space-y-1">
                  <p className="font-medium">{staffLookup.find((s) => String(s.id) === blockStaff)?.name ?? "That staff member"} is not free then.</p>
                  <ul className="text-muted-foreground">
                    {blockConflicts.map((conflict, index) => <li key={index}>{describeConflict(conflict)}</li>)}
                  </ul>
                  <p className="text-muted-foreground">Choose another time or staff member, or block it anyway.</p>
                </div>
              </div>
            )}
            {blockConflicts && <Button type="button" variant="outline" className="col-span-2 h-8 px-3 sm:col-span-1" onClick={() => handleAddBlock(true)}>Block anyway</Button>}
            <Button variant="outline" className="col-span-2 h-8 px-3 sm:col-span-1" onClick={() => handleAddBlock()}>Add block</Button>
          </div>
        </div>
      )}

      {showCreate && (
        <CreateAppointment
          onClose={closeBooking}
          defaultDate={calendarDate}
          defaultStaffId={draftBooking?.staffId}
          defaultStartTime={draftBooking?.startTime}
        />
      )}

      <div className="flex min-h-80 min-w-0 flex-1 overflow-auto bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" role="region" aria-label="Daily staff schedule" tabIndex={0}>
        {/* Time gutter */}
        <div className="w-16 flex-shrink-0 border-r bg-muted pt-10">
          {HOURS.map((h) => (
            <div key={h} className="tabular flex h-16 items-start justify-end pr-2 text-xs text-muted-foreground" style={{ height: hourHeight }}>
              {formatHour(h)}
            </div>
          ))}
        </div>

        {/* Staff columns */}
        <div className="flex flex-1">
          {staffLookup.map((member) => {
            const memberAppts = calendarAppointments.filter((a) => a.staff_id === member.id);
            const memberBlocked = calendarBlocked.filter((b) => b.staff_id === member.id);
            return (
              <div key={member.id} className="flex min-w-[180px] flex-1 flex-col border-r last:border-r-0">
                <div className="flex h-10 shrink-0 items-center justify-center gap-2 border-b px-3">
                  <span className="brand-mark inline-block size-2 rounded-full" style={{ "--brand": member.color }} />
                  <span className="text-[0.8125rem] font-medium">{member.name}</span>
                </div>
                <div
                  className="relative shrink-0 cursor-crosshair"
                  style={{ height: totalHeight }}
                  aria-label={`${member.name}'s schedule; click empty time to create a booking`}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("[data-calendar-item]")) return;
                    openSlotBooking(member.id, event.currentTarget, event.clientY);
                  }}
                >
                  {/* Hour lines */}
                  {HOURS.map((h) => (
                    <div
                      key={h}
                      className="absolute left-0 right-0 border-t border-rule"
                      style={{ top: ((h * 60 - dayStart) / totalMinutes) * totalHeight }}
                    />
                  ))}

                  {layOutColumn(memberAppts, memberBlocked, dayStart).map((item) => {
                    const top = (item.start / totalMinutes) * totalHeight;
                    const height = ((item.end - item.start) / totalMinutes) * totalHeight;
                    const lane = laneStyle(item.lane, item.lanes);

                    if (item.block) {
                      const block = item.block;
                      return (
                        <div
                          key={item.key}
                          data-calendar-item
                          className="absolute z-10 flex items-center justify-between rounded-sm bg-muted px-2 text-xs text-muted-foreground shadow-edge"
                          style={{ ...lane, top, height: Math.max(height, 20) }}
                        >
                          <span className="truncate">{block.reason || "Blocked"}</span>
                          <button
                            aria-label={`Remove ${block.reason || "blocked time"}`}
                            className="flex-shrink-0 rounded-xs p-0.5 hover:bg-accent hover:text-foreground"
                            onClick={(e) => { e.stopPropagation(); deleteBlockedSlot(block.id); }}
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      );
                    }

                    const apt = item.appointment!;
                    const services = apt.appointment_services?.map((s) => s.service_name).filter(Boolean).join(", ");
                    return (
                      <button
                        key={item.key}
                        data-calendar-item
                        className={cn(
                          "brand-soft absolute z-20 cursor-pointer overflow-hidden rounded-sm py-1 pl-3 pr-2 text-left transition-shadow hover:shadow-raised",
                        )}
                        style={{
                          ...lane,
                          top,
                          height: Math.max(height, 28),
                          "--brand": member.color,
                        }}
                        onClick={() => navigate(`/appointments/${apt.id}`)}
                        title={`${apt.start_time} - ${apt.end_time} ${apt.client_name ?? ""}`}
                      >
                        <span aria-hidden="true" className="brand-mark absolute bottom-1 left-1 top-1 w-[3px] rounded-full" />
                        {height < 40 ? (
                          <div className="truncate text-xs"><span className="tabular text-muted-foreground">{apt.start_time}</span> <span className="font-semibold">{apt.client_name}</span></div>
                        ) : (
                          <>
                            <div className="tabular truncate text-xs text-muted-foreground">{apt.start_time} - {apt.end_time}</div>
                            <div className="truncate text-xs font-semibold">{apt.client_name}</div>
                          </>
                        )}
                        {services && height > 50 && <div className="truncate text-xs text-muted-foreground">{services}</div>}
                        {height > 64 && <div className="tabular text-xs font-medium">${apt.total_price.toFixed(2)}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Unassigned column */}
          {(() => {
            const unassigned = calendarAppointments.filter((a) => !a.staff_id);
            if (unassigned.length === 0) return null;
            return (
              <div className="flex min-w-[180px] flex-1 flex-col border-r last:border-r-0">
                <div className="flex h-10 shrink-0 items-center justify-center gap-2 border-b px-3">
                  <span className="inline-block size-2 rounded-full bg-faint" />
                  <span className="text-[0.8125rem] font-medium text-muted-foreground">Unassigned</span>
                </div>
                <div
                  className="relative shrink-0 cursor-crosshair"
                  style={{ height: totalHeight }}
                  aria-label="Unassigned schedule; click empty time to create a booking"
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("[data-calendar-item]")) return;
                    openSlotBooking(null, event.currentTarget, event.clientY);
                  }}
                >
                  {HOURS.map((h) => (
                    <div key={h} className="absolute left-0 right-0 border-t border-rule" style={{ top: ((h * 60 - dayStart) / totalMinutes) * totalHeight }} />
                  ))}
                  {layOutColumn(unassigned, [], dayStart).map((item) => {
                    const apt = item.appointment!;
                    const top = (item.start / totalMinutes) * totalHeight;
                    const height = ((item.end - item.start) / totalMinutes) * totalHeight;
                    return (
                      <button
                        key={item.key}
                        data-calendar-item
                        className="absolute z-20 cursor-pointer overflow-hidden rounded-sm bg-muted py-1 pl-3 pr-2 text-left transition-shadow hover:shadow-raised"
                        style={{ ...laneStyle(item.lane, item.lanes), top, height: Math.max(height, 28) }}
                        onClick={() => navigate(`/appointments/${apt.id}`)}
                      >
                        <span aria-hidden="true" className="absolute bottom-1 left-1 top-1 w-[3px] rounded-full bg-faint" />
                        {height < 40 ? (
                          <div className="truncate text-xs"><span className="tabular text-muted-foreground">{apt.start_time}</span> <span className="font-semibold">{apt.client_name}</span></div>
                        ) : (
                          <>
                            <div className="tabular truncate text-xs text-muted-foreground">{apt.start_time} - {apt.end_time}</div>
                            <div className="truncate text-xs font-semibold">{apt.client_name}</div>
                          </>
                        )}
                        {height > 56 && <div className="tabular text-xs font-medium">${apt.total_price.toFixed(2)}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
