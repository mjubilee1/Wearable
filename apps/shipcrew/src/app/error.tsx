"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[55vh] w-full max-w-xl items-center px-4 py-16">
      <div className="w-full rounded-3xl border bg-card p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Action not completed</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold">Your work is still safe.</h1>
        <p className="mt-3 text-muted-foreground">
          ShipCrew could not complete that step. Review the required fields or return to your role home and try again.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className={buttonVariants()}>
            Try again
          </button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
