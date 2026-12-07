export type VoiceUser = {
  userId: string;
  name: string;
  avatar: string | null;
  seconds: number;
  sessions: number;
  online: boolean;
  accountUserId: string | null;
  rank: number;
};

export type VoiceOverview = {
  users: VoiceUser[];
  totalSeconds: number;
  participants: number;
  online: number;
  connected: boolean;
  lastSeen: string | null;
  you: VoiceUser | null;
};
