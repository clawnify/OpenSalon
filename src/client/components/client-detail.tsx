import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Trash2, Save, Mail, Phone, Plus } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "./status-badge";
import { CreateAppointment } from "./create-appointment";
import { PageHeader } from "./page-header";

export function ClientDetail() {
  const { selectedClient: client, selectedClientAppointments: appointments, navigate, updateClient, deleteClient } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(client?.name || "");
  const [email, setEmail] = useState(client?.email || "");
  const [phone, setPhone] = useState(client?.phone || "");
  const [notes, setNotes] = useState(client?.notes || "");
  const [showCreate, setShowCreate] = useState(false);

  if (!client) return null;

  const handleSave = async () => {
    await updateClient(client.id, { name, email, phone, notes });
    setEditing(false);
  };

  return (
    <div>
      <PageHeader title={client.name} back={{ label: "Clients", onClick: () => navigate("/clients") }}>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="size-4" /> Book appointment
        </Button>
        <Button variant="destructive" size="sm" onClick={() => deleteClient(client.id)}>
          <Trash2 className="size-4" /> Delete
        </Button>
      </PageHeader>

      {showCreate && (
        <CreateAppointment
          defaultClientId={client.id}
          onClose={() => setShowCreate(false)}
        />
      )}

      <div className="grid items-start gap-4 p-4 sm:p-6 lg:grid-cols-3 lg:gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Details</CardTitle>
            {!editing ? (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
            ) : (
              <Button variant="outline" size="sm" onClick={handleSave}><Save className="size-4" /> Save</Button>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {editing ? (
              <>
                <div className="space-y-1.5"><Label>Name</Label><Input value={name} onChange={(e) => setName((e.target as HTMLInputElement).value)} /></div>
                <div className="space-y-1.5"><Label>Email</Label><Input value={email} onChange={(e) => setEmail((e.target as HTMLInputElement).value)} /></div>
                <div className="space-y-1.5"><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone((e.target as HTMLInputElement).value)} /></div>
                <div className="space-y-1.5"><Label>Notes</Label><Textarea rows={3} value={notes} onChange={(e) => setNotes((e.target as HTMLTextAreaElement).value)} /></div>
              </>
            ) : (
              <>
                {client.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="size-3.5 text-muted-foreground" />
                    {client.email}
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="size-3.5 text-muted-foreground" />
                    {client.phone}
                  </div>
                )}
                {client.notes && <p className="text-sm text-muted-foreground">{client.notes}</p>}
                <p className="text-xs text-muted-foreground">Client since {new Date(client.created_at).toLocaleDateString()}</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="px-4 pb-3">
            <CardTitle className="flex items-baseline gap-2">
              Appointment history
              <span className="tabular text-[0.8125rem] font-normal text-muted-foreground">{appointments.length}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 pb-2">
            <div className="divide-y divide-rule lg:hidden">
              {appointments.length === 0 && <p className="px-4 pb-4 text-sm text-muted-foreground">No visits yet. Book their first appointment from the toolbar.</p>}
              {appointments.map((apt) => (
                <button
                  key={apt.id}
                  type="button"
                  className="w-full px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  onClick={() => navigate(`/appointments/${apt.id}`)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="tabular text-xs text-muted-foreground">{apt.scheduled_date} at {apt.start_time}</p>
                      <p className="font-medium">{apt.service_names || "—"}</p>
                      {apt.latest_note && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{apt.latest_note}</p>}
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5">
                      {apt.staff_name && <span className="brand-mark inline-block size-2 rounded-full" style={{ "--brand": apt.staff_color || "var(--accent-brand)" }} />}
                      <span>{apt.staff_name || "—"}</span>
                    </span>
                    <span className="tabular font-medium">${apt.total_price.toFixed(2)}</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="hidden lg:block">
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Visit</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead className="w-28">Status</TableHead>
                  <TableHead className="w-24 text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length === 0 && (
                  <TableRow className="hover:bg-transparent"><TableCell colSpan={4} className="py-6 text-muted-foreground">No visits yet. Book their first appointment from the toolbar.</TableCell></TableRow>
                )}
                {appointments.map((apt) => (
                  <TableRow key={apt.id} className="cursor-pointer last:border-b-0" onClick={() => navigate(`/appointments/${apt.id}`)}>
                    <TableCell className="min-w-52">
                      <p className="tabular text-xs text-muted-foreground">{apt.scheduled_date} at {apt.start_time}</p>
                      <p className="font-medium">{apt.service_names || "—"}</p>
                      {apt.latest_note && <p className="mt-1 line-clamp-2 max-w-md text-xs text-muted-foreground">{apt.latest_note}</p>}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5">
                        {apt.staff_name && <span className="brand-mark inline-block size-2 rounded-full" style={{ "--brand": apt.staff_color || "var(--accent-brand)" }} />}
                        <span>{apt.staff_name || "—"}</span>
                      </span>
                    </TableCell>
                    <TableCell><StatusBadge status={apt.status} /></TableCell>
                    <TableCell className="tabular text-right">${apt.total_price.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
