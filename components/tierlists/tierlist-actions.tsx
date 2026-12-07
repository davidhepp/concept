"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2, Users } from "lucide-react";
import type { AccessEntry } from "@/lib/tierlists/access";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EditAccessDialog } from "./edit-access-dialog";
import { DeleteTierlistButton } from "./delete-tierlist-button";

export function TierlistActions({ id, title, canManage, entries, onChanged, onEdit, disabled = false }: {
  id: string;
  title: string;
  canManage: boolean;
  entries: AccessEntry[];
  onChanged: () => Promise<void>;
  onEdit?: () => void;
  disabled?: boolean;
}) {
  const [dialog, setDialog] = useState<"access" | "delete" | null>(null);
  const requests = entries.filter((entry) => entry.status === "pending").length;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" disabled={disabled} aria-label="Tierlist actions" />}>
          <MoreHorizontal aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {onEdit && <DropdownMenuItem onClick={onEdit}><Pencil aria-hidden="true" />Edit</DropdownMenuItem>}
          {canManage && <>
            <DropdownMenuItem onClick={() => setDialog("access")}><Users aria-hidden="true" />Access{requests ? ` (${requests})` : ""}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setDialog("delete")}><Trash2 aria-hidden="true" />Delete</DropdownMenuItem>
          </>}
        </DropdownMenuContent>
      </DropdownMenu>
      {canManage && <>
        <EditAccessDialog id={id} entries={entries} onChanged={onChanged} open={dialog === "access"} onOpenChange={(open) => setDialog(open ? "access" : null)} />
        <DeleteTierlistButton id={id} title={title} open={dialog === "delete"} onOpenChange={(open) => setDialog(open ? "delete" : null)} disabled={disabled} />
      </>}
    </>
  );
}
