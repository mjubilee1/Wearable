import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({
  href = "/",
  className,
  inverted = false,
}: {
  href?: string;
  className?: string;
  inverted?: boolean;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid size-8 place-items-center rounded-md",
          inverted ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
        )}
        aria-hidden
      >
        <svg viewBox="0 0 32 32" className="size-5" fill="none">
          <path
            d="M7 20.5c2.4-1.2 4.6-1.8 9-1.8s6.6.6 9 1.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M16 7.5v11.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M16 8.2c3.8 1.4 6.4 3.8 7.6 7.3-2.6-.8-5.1-1.2-7.6-1.2"
            fill="currentColor"
          />
          <path
            d="M8.2 23.8c2.3 1.5 4.8 2.2 7.8 2.2s5.5-.7 7.8-2.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="font-heading text-lg font-semibold tracking-tight">ShipCrew</span>
    </Link>
  );
}
