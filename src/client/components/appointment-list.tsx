import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Plus, Search, Trash2 } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "./status-badge";
import { Pagination } from "./pagination";
import { CreateAppointment } from "./create-appointment";
import { EmptyState, FilterBar, PageHeader } from "./page-header";

export function AppointmentList() {
  const {
    appointments, appointmentsPag, setAppointmentsPage,
    appointmentsSearch, setAppointmentsSearch,
    appointmentsStatusFilter, setAppointmentsStatusFilter,
    deleteAppointment, navigate,
  } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const filtered = !!appointmentsSearch || !!appointmentsStatusFilter;

  return (
    <div>
      <PageHeader title="Appointments" count={appointmentsPag.total}>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="size-4" /> New booking
        </Button>
      </PageHeader>

      {showCreate && <CreateAppointment onClose={() => setShowCreate(false)} />}

      <FilterBar>
        <select
          aria-label="Filter appointments by status"
          className="select-view"
          value={appointmentsStatusFilter}
          onChange={(e) => setAppointmentsStatusFilter((e.target as HTMLSelectElement).value)}
        >
          <option value="">All statuses</option>
          <option value="booked">Booked</option>
          <option value="confirmed">Confirmed</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="no_show">No-show</option>
        </select>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            aria-label="Search appointments"
            placeholder="Search appointments…"
            value={appointmentsSearch}
            onInput={(e) => setAppointmentsSearch((e.target as HTMLInputElement).value)}
          />
        </div>
      </FilterBar>

      {appointments.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No appointments match"
            action={<Button variant="outline" size="sm" onClick={() => { setAppointmentsSearch(""); setAppointmentsStatusFilter(""); }}>Clear filters</Button>}
          >
            Nothing matches {appointmentsSearch ? `“${appointmentsSearch}”` : "this search"}{appointmentsStatusFilter ? " with that status" : ""}.
          </EmptyState>
        ) : (
          <EmptyState title="No bookings yet" action={<Button size="sm" onClick={() => setShowCreate(true)}><Plus className="size-4" /> New booking</Button>}>
            Book a client in for a service, or click an empty slot on the calendar.
          </EmptyState>
        )
      ) : (
        <>
          <div className="divide-y divide-rule border-b border-rule lg:hidden">
            {appointments.map((apt) => (
              <div key={apt.id} className="flex items-stretch">
                <button
                  type="button"
                  className="min-w-0 flex-1 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  onClick={() => navigate(`/appointments/${apt.id}`)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="tabular text-xs text-muted-foreground">{apt.scheduled_date} at {apt.start_time}</p>
                      <p className="break-words font-medium">{apt.client_name || "—"}</p>
                      <span className="mt-1 flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
                        {apt.staff_name && <span className="brand-mark inline-block size-2 shrink-0 rounded-full" style={{ "--brand": apt.staff_color || "var(--accent-brand)" }} />}
                        <span className="truncate">{apt.staff_name || "—"}</span>
                      </span>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">{apt.identifier}</span>
                    <span className="tabular font-medium">${apt.total_price.toFixed(2)}</span>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={`Delete appointment ${apt.identifier}`}
                  className="flex w-12 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  onClick={() => deleteAppointment(apt.id)}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="hidden lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">ID</TableHead>
                  <TableHead className="w-28">Date</TableHead>
                  <TableHead className="w-16">Time</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead className="w-32">Staff</TableHead>
                  <TableHead className="w-28">Status</TableHead>
                  <TableHead className="w-24 text-right">Price</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.map((apt) => (
                  <TableRow key={apt.id} className="cursor-pointer" onClick={() => navigate(`/appointments/${apt.id}`)}>
                    <TableCell className="font-medium">{apt.identifier}</TableCell>
                    <TableCell className="tabular">{apt.scheduled_date}</TableCell>
                    <TableCell className="tabular">{apt.start_time}</TableCell>
                    <TableCell>{apt.client_name}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5">
                        {apt.staff_name && <span className="brand-mark inline-block size-2 rounded-full" style={{ "--brand": apt.staff_color || "var(--accent-brand)" }} />}
                        <span>{apt.staff_name || "—"}</span>
                      </span>
                    </TableCell>
                    <TableCell><StatusBadge status={apt.status} /></TableCell>
                    <TableCell className="tabular text-right">${apt.total_price.toFixed(2)}</TableCell>
                    <TableCell className="py-0">
                      <Button aria-label={`Delete appointment ${apt.identifier}`} variant="ghost" size="icon" className="hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteAppointment(apt.id); }}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination pag={appointmentsPag} setPage={setAppointmentsPage} />
        </>
      )}
    </div>
  );
}
