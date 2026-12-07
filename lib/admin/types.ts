export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  banReason: string | null;
  createdAt: string;
};
export type AdminUserPage = {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  actorId: string;
};
