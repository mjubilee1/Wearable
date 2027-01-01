import { BrandMark } from "@/components/brand-mark";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-border/80 bg-card/70">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <BrandMark />
        <p className="text-sm text-muted-foreground">
          Release QA with verified evidence. Fixture data and simulated economics only.
        </p>
      </div>
    </footer>
  );
}
