import { Badge } from "@/components/ui/badge";

// One hue, one meaning: a booking on the books is a grey fact, confirmed and
// in-progress work is info, completed is success, a lost visit is danger.
const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "success" | "destructive" }> = {
  booked: { label: "Booked", variant: "secondary" },
  confirmed: { label: "Confirmed", variant: "default" },
  in_progress: { label: "In progress", variant: "default" },
  completed: { label: "Completed", variant: "success" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  no_show: { label: "No-show", variant: "destructive" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || { label: status, variant: "secondary" as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
