import { useApp } from "../context";
import { X } from "lucide-preact";
import { Button } from "@/components/ui/button";

export function ErrorBanner() {
  const { error, setError } = useApp();
  if (!error) return null;
  return (
    <div role="alert" className="fixed bottom-4 right-4 z-50 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-md bg-destructive-tint px-4 py-2.5 text-sm text-destructive shadow-float">
      <span>{error}</span>
      <Button variant="ghost" size="icon" className="text-destructive hover:bg-transparent hover:text-destructive" aria-label="Dismiss" onClick={() => setError(null)}>
        <X className="size-4" />
      </Button>
    </div>
  );
}
