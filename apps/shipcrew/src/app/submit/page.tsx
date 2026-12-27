import { submitIntake } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function SubmitPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-2xl">Submit a job</CardTitle>
          <CardDescription>
            Describe what is broken or needed. ShipCrew will mock-scope it into a checklist and a flat quote.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={submitIntake} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="request">What is broken or needed?</Label>
              <Textarea
                id="request"
                name="request"
                required
                placeholder="The contact form spins and never sends. Weekend leads are disappearing."
                className="min-h-32"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentTools">Current tools</Label>
              <Input id="currentTools" name="currentTools" placeholder="WordPress, Contact Form 7, Gmail" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="links">Links</Label>
              <Input id="links" name="links" placeholder="https://your-site.com/contact" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" name="deadline" type="date" />
            </div>
            <Button type="submit" size="lg">
              Scope this job
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
