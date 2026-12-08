import { useApp } from "../context";
import { CalendarDays, Users, Clock, DollarSign, Package, AlertTriangle, ChevronRight } from "lucide-preact";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { today } from "@/lib/dates";
import { PageHeader } from "./page-header";

export function Dashboard() {
  const { stats, navigate, calendarAppointments } = useApp();

  const todayStr = today();
  const todayAppointments = calendarAppointments
    .filter((a) => a.scheduled_date === todayStr)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  // Value first, label under it, a quiet icon top-right. Only a stat that is
  // itself a status (low stock) is tinted.
  const statCards: { label: string; value: string | number; icon: typeof Clock; onClick?: () => void; warning?: boolean }[] = [
    { label: "Today's appointments", value: stats.today_appointments, icon: CalendarDays, onClick: () => navigate("/calendar") },
    { label: "Upcoming", value: stats.upcoming_appointments, icon: Clock, onClick: () => navigate("/appointments") },
    { label: "Clients", value: stats.clients, icon: Users, onClick: () => navigate("/clients") },
    { label: "Completed service value", value: `$${stats.revenue.toFixed(0)}`, icon: DollarSign },
    { label: "Products", value: stats.products, icon: Package, onClick: () => navigate("/products") },
    ...(stats.low_stock_products > 0
      ? [{ label: "Low stock", value: stats.low_stock_products, icon: AlertTriangle, onClick: () => navigate("/products"), warning: true }]
      : []),
  ];

  return (
    <div>
      <PageHeader title="Dashboard" />
      <div className="space-y-6 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
          {statCards.map((stat) => {
            const Tag = stat.onClick ? "button" : "div";
            return (
              <Tag
                key={stat.label}
                type={stat.onClick ? "button" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-2.5 text-left transition-colors",
                  stat.warning
                    ? "bg-warning-tint text-warning shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--warning)_20%,transparent)]"
                    : "bg-card shadow-edge",
                  stat.onClick && (stat.warning ? "hover:shadow-[inset_0_0_0_1px_var(--warning)]" : "hover:bg-muted"),
                )}
                onClick={stat.onClick}
              >
                <stat.icon className="absolute right-3 top-3 size-3.5 opacity-50" aria-hidden="true" />
                <div className="tabular text-[1.375rem] font-semibold leading-tight">{stat.value}</div>
                <div className={cn("mt-0.5 text-[0.8125rem] font-medium", stat.warning ? "text-warning" : "text-muted-foreground")}>{stat.label}</div>
              </Tag>
            );
          })}
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 px-4 pb-3">
            <CardTitle className="flex items-baseline gap-2">
              Today's schedule
              <span className="tabular text-[0.8125rem] font-normal text-muted-foreground">{todayAppointments.length}</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("/calendar")}>
              Calendar <ChevronRight className="size-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0 pb-2">
            {todayAppointments.length === 0 ? (
              <div className="px-4 pb-6 pt-2 text-sm text-muted-foreground">
                Nothing booked for today yet. Open the calendar to add a booking.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Time</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead className="w-36">Staff</TableHead>
                    <TableHead className="w-24 text-right">Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {todayAppointments.map((apt) => (
                    <TableRow key={apt.id} className="cursor-pointer last:border-b-0" onClick={() => navigate(`/appointments/${apt.id}`)}>
                      <TableCell className="tabular font-medium">{apt.start_time}</TableCell>
                      <TableCell>{apt.client_name}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          {apt.staff_name && (
                            <span className="brand-mark inline-block size-2 rounded-full" style={{ "--brand": apt.staff_color || "var(--accent-brand)" }} />
                          )}
                          {apt.staff_name || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="tabular text-right">${apt.total_price.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
