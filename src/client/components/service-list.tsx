import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Plus, Trash2 } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreateService } from "./create-service";
import { EmptyState, PageHeader } from "./page-header";

export function ServiceList() {
  const { services, deleteService, updateService } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  const categories = [...new Set(services.map((s) => s.category).filter(Boolean))];

  return (
    <div>
      <PageHeader title="Services" count={services.length}>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="size-4" /> Add service
        </Button>
      </PageHeader>

      {showCreate && <CreateService onClose={() => setShowCreate(false)} />}

      {services.length === 0 ? (
        <EmptyState title="No services yet" action={<Button size="sm" onClick={() => setShowCreate(true)}><Plus className="size-4" /> Add service</Button>}>
          List what you offer with its length and price, so a booking knows how long it takes and what it costs.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="w-32">Category</TableHead>
                <TableHead className="w-24 text-right">Duration</TableHead>
                <TableHead className="w-24 text-right">Price</TableHead>
                <TableHead className="w-28">Status</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((svc) => (
                <TableRow key={svc.id}>
                  <TableCell>
                    <div className="flex items-start gap-2.5">
                      <span className="brand-mark mt-1.5 inline-block size-2 shrink-0 rounded-full" style={{ "--brand": svc.color }} />
                      <div className="min-w-0">
                        <div className="font-medium">{svc.name}</div>
                        {svc.description && <div className="text-xs text-muted-foreground">{svc.description}</div>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {svc.category && <Badge variant="secondary">{svc.category}</Badge>}
                  </TableCell>
                  <TableCell className="tabular text-right">{svc.duration} min</TableCell>
                  <TableCell className="tabular text-right font-medium">${svc.price.toFixed(2)}</TableCell>
                  <TableCell className="py-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={svc.active ? "px-2 text-success hover:text-success" : "px-2"}
                      aria-label={svc.active ? `${svc.name} is active; deactivate` : `${svc.name} is inactive; activate`}
                      onClick={() => updateService(svc.id, { active: svc.active ? 0 : 1 })}
                    >
                      {svc.active ? "Active" : "Inactive"}
                    </Button>
                  </TableCell>
                  <TableCell className="py-0">
                    <Button variant="ghost" size="icon" aria-label={`Delete ${svc.name}`} className="hover:text-destructive" onClick={() => deleteService(svc.id)}>
                      <Trash2 className="size-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
