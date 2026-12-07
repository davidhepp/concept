import Image from "next/image";

export function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100">
      <Image
        src="/brand/concept-logo.svg"
        width={32}
        height={32}
        alt=""
        className="size-8 shrink-0 rounded-lg"
      />
      Concept
    </div>
  );
}
