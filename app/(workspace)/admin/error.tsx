"use client";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <Alert className="mx-auto max-w-xl">
      <AlertTitle>Unable to load user management</AlertTitle>
      <AlertDescription>
        <p>Check your access and try again.</p>
        <Button variant="outline" onClick={reset}>
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}
