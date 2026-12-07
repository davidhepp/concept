"use client";

import { MoreHorizontal } from "lucide-react";
import type { AdminUser } from "@/lib/admin/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { UserAction } from "./user-action-dialog";

export function UserTable({
  users,
  actorId,
  onAction,
}: {
  users: AdminUser[];
  actorId: string;
  onAction: (selection: UserAction) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!users.length && (
            <TableRow>
              <TableCell
                colSpan={5}
                className="h-28 text-center text-muted-foreground"
              >
                No users found.
              </TableCell>
            </TableRow>
          )}
          {users.map((user) => {
            const admin = user.role.split(",").includes("admin");
            const guest = !admin && !user.role.split(",").includes("user");
            const self = actorId === user.id;
            return (
              <TableRow key={user.id}>
                <TableCell>
                  <p className="max-w-72 truncate font-medium">
                    {user.name}
                    {self && (
                      <span className="ml-2 text-xs text-muted-foreground">
                        You
                      </span>
                    )}
                  </p>
                  <p className="mt-1 max-w-72 truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge variant={admin ? "default" : "secondary"}>
                    {admin ? "Admin" : guest ? "Guest" : "User"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={user.banned ? "destructive" : "outline"}>
                    {user.banned ? "Banned" : guest ? "Pending approval" : "Active"}
                  </Badge>
                  {user.banned && user.banReason && (
                    <p
                      className="mt-1 max-w-48 truncate text-xs text-muted-foreground"
                      title={user.banReason}
                    >
                      {user.banReason}
                    </p>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(user.createdAt).toLocaleDateString("en-GB", {
                    timeZone: "Europe/Berlin",
                  })}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={self}
                          aria-label={`Manage ${user.name}`}
                        />
                      }
                    >
                      <MoreHorizontal aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {guest && <DropdownMenuItem onClick={() => onAction({ user, action: "role", role: "user" })}>Approve user</DropdownMenuItem>}
                      <DropdownMenuItem
                        onClick={() =>
                          onAction({
                            user,
                            action: "role",
                            role: admin ? "user" : "admin",
                          })
                        }
                      >
                        {admin ? "Remove admin role" : "Make admin"}
                      </DropdownMenuItem>
                      {!guest && <DropdownMenuItem onClick={() => onAction({ user, action: "role", role: "guest" })}>Revoke approval</DropdownMenuItem>}
                      <DropdownMenuItem
                        onClick={() =>
                          onAction({
                            user,
                            action: user.banned ? "unban" : "ban",
                          })
                        }
                      >
                        {user.banned ? "Unban user" : "Ban user"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onAction({ user, action: "revoke" })}
                      >
                        Revoke sessions
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => onAction({ user, action: "delete" })}
                      >
                        Delete user
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
