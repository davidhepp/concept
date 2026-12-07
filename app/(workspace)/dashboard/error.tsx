"use client";
import { Button } from "@/components/ui/button";
export default function DashboardError({ reset }: { reset: () => void }) {
  return <div className="space-y-4"><h2 className="font-semibold">Voice activity is unavailable</h2><p className="text-sm text-muted-foreground">The activity data couldn’t be loaded. Please try again.</p><Button variant="outline" onClick={reset}>Try again</Button></div>;
}
