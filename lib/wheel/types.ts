export type WheelEntry = { id: string; label: string; avatar?: string | null };
export type WheelChannel = { id: string; name: string; members: WheelEntry[] };
export type VoicePresence = {
  ownerId: string;
  roles: { id: string; permissions: string }[];
  channels: {
    id: string;
    name: string;
    members: { id: string; name: string; avatar: string | null }[];
    overwrites: { id: string; type: number; allow: string; deny: string }[];
  }[];
};
