"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminUser } from "@/lib/admin/types";
import type { AdminMutation } from "@/lib/admin/policy";
import { manageUserAction } from "@/lib/admin/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export type UserAction = {
  user: AdminUser;
  action: AdminMutation["action"];
  role?: "guest" | "user" | "admin";
};

export function UserActionDialog({
  selection,
  onClose,
}: {
  selection: UserAction;
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const { user, action, role } = selection;
  const title =
    action === "role"
      ? role === "user" && user.role === "guest" ? "Approve user?" : `Change role to ${role}?`
      : action === "ban"
        ? "Ban user?"
        : action === "unban"
          ? "Unban user?"
          : action === "revoke"
            ? "Revoke all sessions?"
            : "Delete user?";
  const description =
    action === "delete"
      ? "Their account, owned tierlists, and uploaded images will be permanently deleted. This cannot be undone."
      : action === "ban"
        ? "They will be signed out and unable to sign in until unbanned."
        : action === "unban"
          ? "They will be able to sign in again."
          : action === "revoke"
            ? "They will be signed out on every device."
            : role === "admin"
              ? "Administrators can manage all users and tierlists."
              : role === "guest"
                ? "They will have guest access only. Creating, editing, and viewing community statistics will be disabled."
                : "They will have normal user access to Concept.";

  async function submit() {
    if (pending) return;
    const input: AdminMutation =
      action === "role"
        ? { action, userId: user.id, role: role! }
        : action === "ban"
          ? { action, userId: user.id, reason: reason.trim() }
          : { action, userId: user.id };
    setPending(true);
    setError(undefined);
    try {
      const result = await manageUserAction(input);
      if (result.error) setError(result.error);
      else {
        router.refresh();
        onClose();
      }
    } catch {
      setError("Unable to update the user. Try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <p className="break-words text-sm font-medium">
          {user.name}
          <span className="mt-1 block text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
        </p>
        {action === "ban" && (
          <div className="space-y-2">
            <Label htmlFor="ban-reason">Reason</Label>
            <Input
              id="ban-reason"
              value={reason}
              maxLength={500}
              disabled={pending}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={
              action === "delete" || action === "ban"
                ? "destructive"
                : "default"
            }
            disabled={pending || (action === "ban" && !reason.trim())}
            onClick={submit}
          >
            {pending ? "Updating…" : "Confirm"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
