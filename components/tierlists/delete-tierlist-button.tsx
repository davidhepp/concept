"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteTierlistAction } from "@/lib/tierlists/actions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function DeleteTierlistButton({
  id,
  title,
  disabled = false,
  open: controlledOpen,
  onOpenChange,
}: {
  id: string;
  title: string;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  function setOpen(value: boolean) {
    setInternalOpen(value);
    onOpenChange?.(value);
  }
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function remove() {
    if (pending) return;
    setPending(true);
    setError(undefined);
    try {
      const result = await deleteTierlistAction(id);
      if (result.error) {
        setError(result.error);
        setPending(false);
      } else {
        router.replace("/tierlists");
        router.refresh();
      }
    } catch {
      setError("Unable to delete the tierlist. Try again.");
      setPending(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(value) => {
        if (!pending) {
          setOpen(value);
          setError(undefined);
        }
      }}
    >
      {controlledOpen === undefined && <AlertDialogTrigger
        render={<Button variant="destructive" size="lg" disabled={disabled} />}
      >
        <Trash2 aria-hidden="true" />
        Delete tierlist
      </AlertDialogTrigger>}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete tierlist?</AlertDialogTitle>
          <AlertDialogDescription className="break-words">
            “{title}” and its uploaded images will be permanently deleted. This
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending}
            onClick={remove}
          >
            {pending ? "Deleting…" : "Delete tierlist"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
