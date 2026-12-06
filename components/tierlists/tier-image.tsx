import Image from "next/image";
import type { TierItem } from "@/lib/tierlists/board";

export function TierImage({ item }: { item: TierItem }) {
  return (
    <Image
      src={`/api/images/${item.imageId}`}
      alt={item.label}
      title={item.label}
      width={80}
      height={80}
      unoptimized
      draggable={false}
      className="size-16 rounded object-contain sm:size-20"
    />
  );
}
