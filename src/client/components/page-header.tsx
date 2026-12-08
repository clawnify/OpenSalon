import type { ComponentChildren } from "preact";
import { ArrowLeft } from "lucide-preact";
import { Button } from "@/components/ui/button";

/**
 * The page toolbar: 40px, the sidebar brand row's height, so their bottom
 * rules run as one line. The title is chrome (14px / 600) with its count
 * beside it; actions sit at the right. A record page leads with a link back
 * to its list. On a phone the actions wrap under the title.
 */
export function PageHeader({ title, count, back, children }: {
  title: ComponentChildren;
  count?: ComponentChildren;
  back?: { label: string; onClick: () => void };
  children?: ComponentChildren;
}) {
  return (
    <header className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b px-4 py-[5px] md:h-10 md:flex-nowrap md:py-0">
      <div className="flex min-w-0 items-center gap-2">
        {back && (
          <Button variant="ghost" size="sm" className="-ml-1.5 shrink-0" onClick={back.onClick}>
            <ArrowLeft className="size-4" /> {back.label}
          </Button>
        )}
        <h1 className="truncate text-sm font-semibold">{title}</h1>
        {count !== undefined && <span className="tabular shrink-0 text-[0.8125rem] text-muted-foreground">{count}</span>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-1.5">{children}</div>}
    </header>
  );
}

/** The second toolbar row: the view's search and filters. */
export function FilterBar({ children }: { children: ComponentChildren }) {
  return <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-2 border-b px-4 py-2">{children}</div>;
}

/** Nothing to show yet: say what is missing and offer the way forward. */
export function EmptyState({ title, children, action }: { title: string; children?: ComponentChildren; action?: ComponentChildren }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <p className="text-[0.9375rem] font-semibold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Loading is the shape of the answer: a toolbar and the rows of a table. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="flex h-10 items-center border-b px-4">
        <div className="skeleton h-3 w-28 rounded-full" />
      </div>
      <div className="space-y-3 px-4 py-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="skeleton h-3 w-16 rounded-full" />
            <div className="skeleton h-3 flex-1 rounded-full" />
            <div className="skeleton h-3 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
