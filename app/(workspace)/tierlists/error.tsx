"use client";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <Alert className="mx-auto max-w-xl">
      <AlertTitle>Unable to load tierlists</AlertTitle>
      <AlertDescription>
        <p>Please try again.</p>
        <Button variant="outline" onClick={reset}>
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}
