import { Suspense } from "react";
import { submitIntake } from "@/lib/actions";
import { PageSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { requirePageRole } from "@/lib/session";

async function SubmitWork() {
  await requirePageRole("client");
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <Card>
        <CardHeader>
          <h1 className="font-heading text-2xl font-semibold">Submit release QA work</h1>
          <CardDescription>
            Describe the outcome to verify. A deterministic fixture provider drafts a bounded scope for your approval.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={submitIntake} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="request">What release flow should be verified?</Label>
              <Textarea
                id="request"
                name="request"
                required
                minLength={20}
                placeholder="Verify checkout address validation on the authorized staging fixture, including one failure path."
                className="min-h-32"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentTools">Environment and test surface</Label>
              <Input id="currentTools" name="currentTools" placeholder="Web checkout fixture, Chrome, synthetic buyer account" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="links">Authorized staging reference (optional in demo)</Label>
              <Input id="links" name="links" placeholder="Fixture name or approved staging URL" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" name="deadline" type="date" />
            </div>
            <label className="flex items-start gap-3 rounded-xl border bg-muted/30 p-4 text-sm">
              <input type="checkbox" name="authorized" required className="mt-1 size-4 accent-primary" />
              <span>
                I’m authorized to test this resource and will use synthetic credentials and test data only. I have not supplied production secrets.
              </span>
            </label>
            <Button type="submit" size="lg">
              Draft QA scope
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SubmitPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SubmitWork />
    </Suspense>
  );
}
