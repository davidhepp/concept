import type { VoicePeriod } from "./period";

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
  period: VoicePeriod;
  users: VoiceUser[];
  totalSeconds: number;
  participants: number;
  online: number;
  connected: boolean;
  lastSeen: string | null;
  you: VoiceUser | null;
};
