export type PlatformRoleRule = {
  roleId: string;
  label: string;
  autoApprove: boolean;
  showBadge: boolean;
};
export type PlatformSettings = {
  guildId: string;
  version: number;
  roles: PlatformRoleRule[];
};
