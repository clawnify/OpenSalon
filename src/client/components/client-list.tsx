import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Plus, Search, Trash2 } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pagination } from "./pagination";
import { CreateClient } from "./create-client";
import { EmptyState, FilterBar, PageHeader } from "./page-header";

export function ClientList() {
  const { clients, clientsPag, setClientsPage, clientsSearch, setClientsSearch, deleteClient, navigate } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div>
      <PageHeader title="Clients" count={clientsPag.total}>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="size-4" /> Add client
        </Button>
      </PageHeader>

      {showCreate && <CreateClient onClose={() => setShowCreate(false)} />}

      <FilterBar>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-8" aria-label="Search clients" placeholder="Search clients…" value={clientsSearch} onInput={(e) => setClientsSearch((e.target as HTMLInputElement).value)} />
        </div>
      </FilterBar>

      {clients.length === 0 ? (
        clientsSearch ? (
          <EmptyState title="No clients match" action={<Button variant="outline" size="sm" onClick={() => setClientsSearch("")}>Clear search</Button>}>
            Nobody matches “{clientsSearch}”.
          </EmptyState>
        ) : (
          <EmptyState title="No clients yet" action={<Button size="sm" onClick={() => setShowCreate(true)}><Plus className="size-4" /> Add client</Button>}>
            Add the people you book, with their contact details and preferences.
          </EmptyState>
        )
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="w-56">Email</TableHead>
                  <TableHead className="w-32">Phone</TableHead>
                  <TableHead className="w-20 text-right">Visits</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.map((c) => (
                  <TableRow key={c.id} className="cursor-pointer" onClick={() => navigate(`/clients/${c.id}`)}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-muted-foreground">{c.email || "—"}</TableCell>
                    <TableCell className="tabular">{c.phone || "—"}</TableCell>
                    <TableCell className="tabular text-right">{c.appointment_count || 0}</TableCell>
                    <TableCell className="py-0">
                      <Button variant="ghost" size="icon" aria-label={`Delete ${c.name}`} className="hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteClient(c.id); }}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination pag={clientsPag} setPage={setClientsPage} />
        </>
      )}
    </div>
  );
}
