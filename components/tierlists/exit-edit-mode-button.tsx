"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function ExitEditModeButton({ dirty, disabled, onExit }: {
  dirty: boolean;
  disabled: boolean;
  onExit: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <Button variant="outline" size="lg" disabled={disabled} onClick={() => dirty ? setConfirming(true) : onExit()}>
        <ArrowLeft aria-hidden="true" />
        Exit edit mode
      </Button>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>Your changes haven’t been saved. Exit edit mode and discard them?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { setConfirming(false); onExit(); }}>Discard and exit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
