import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Plus, Trash2 } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreateStaff } from "./create-staff";
import { EmptyState, PageHeader } from "./page-header";

export function StaffList() {
  const { staffMembers, deleteStaff, updateStaff } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div>
      <PageHeader title="Staff" count={staffMembers.length}>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="size-4" /> Add staff
        </Button>
      </PageHeader>

      {showCreate && <CreateStaff onClose={() => setShowCreate(false)} />}

      {staffMembers.length === 0 ? (
        <EmptyState title="No staff yet" action={<Button size="sm" onClick={() => setShowCreate(true)}><Plus className="size-4" /> Add staff</Button>}>
          Add the people who take bookings; each gets a column on the calendar.
        </EmptyState>
      ) : (
        <>
          <div className="divide-y divide-rule border-b border-rule lg:hidden">
            {staffMembers.map((s) => (
              <div key={s.id} className="px-4 py-4">
                <div className="flex items-start gap-3">
                  <div className="brand-mark flex size-10 shrink-0 items-center justify-center rounded-full text-[0.9375rem] font-semibold text-on-accent" style={{ "--brand": s.color }}>
                    {s.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold">{s.name}</h2>
                      {!s.active && <Badge variant="secondary">Inactive</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{s.title || "No role set"}</p>
                    {(s.email || s.phone) && (
                      <p className="break-words text-sm text-muted-foreground">{[s.email, s.phone].filter(Boolean).join(" · ")}</p>
                    )}
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-4">
                  <div><dt className="text-[0.8125rem] text-muted-foreground">Bookings</dt><dd className="tabular font-medium">{s.appointment_count || 0}</dd></div>
                  <div><dt className="text-[0.8125rem] text-muted-foreground">Completed</dt><dd className="tabular font-medium">{s.completed_appointment_count || 0}</dd></div>
                  <div><dt className="text-[0.8125rem] text-muted-foreground">Service value</dt><dd className="tabular font-medium">${(s.completed_service_value || 0).toFixed(2)}</dd></div>
                </dl>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="outline" className="h-8 px-3" onClick={() => updateStaff(s.id, { active: s.active ? 0 : 1 })}>
                    {s.active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button variant="destructive" className="h-8 px-3" onClick={() => deleteStaff(s.id)}>
                    <Trash2 className="size-4" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="w-24 text-right">Bookings</TableHead>
                  <TableHead className="w-24 text-right">Completed</TableHead>
                  <TableHead className="w-36 text-right">Service value</TableHead>
                  <TableHead className="w-44" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffMembers.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="brand-mark flex size-7 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-semibold text-on-accent" style={{ "--brand": s.color }}>
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{s.name}</span>
                            {!s.active && <Badge variant="secondary">Inactive</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground">{s.email || s.phone || "No contact details"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{s.title || "—"}</TableCell>
                    <TableCell className="tabular text-right">{s.appointment_count || 0}</TableCell>
                    <TableCell className="tabular text-right">{s.completed_appointment_count || 0}</TableCell>
                    <TableCell className="tabular text-right font-medium">${(s.completed_service_value || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-0">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="sm" onClick={() => updateStaff(s.id, { active: s.active ? 0 : 1 })}>
                          {s.active ? "Deactivate" : "Activate"}
                        </Button>
                        <Button aria-label={`Delete ${s.name}`} variant="ghost" size="icon" className="hover:text-destructive" onClick={() => deleteStaff(s.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
      <p className="max-w-2xl px-4 py-3 text-[0.8125rem] text-muted-foreground">
        All-time completed visits and booked service value. Service value is not payment received, tips, commission, or take-home pay.
      </p>
    </div>
  );
}
