import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

export function DiscordButton({
  children,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-11 w-full gap-2.5 text-sm"
      {...props}
    >
      <svg
        aria-hidden="true"
        width="21"
        height="16"
        viewBox="0 0 24 18"
        fill="currentColor"
      >
        <path d="M20.3 1.5A19 19 0 0 0 15.6 0l-.6 1.2a17.5 17.5 0 0 0-6 0L8.4 0a19 19 0 0 0-4.7 1.5C.7 6 .1 10.4.4 14.7A19 19 0 0 0 6.1 18l1.2-2a12 12 0 0 1-1.8-.9l.4-.3a13.6 13.6 0 0 0 12.2 0l.4.3a12 12 0 0 1-1.8.9l1.2 2a19 19 0 0 0 5.7-3.3c.4-5-1-9.4-3.3-13.2ZM8.1 12.3c-1.1 0-2-1-2-2.3s.9-2.3 2-2.3 2 1 2 2.3-.9 2.3-2 2.3Zm7.8 0c-1.1 0-2-1-2-2.3s.9-2.3 2-2.3 2 1 2 2.3-.9 2.3-2 2.3Z" />
      </svg>
      {children}
    </Button>
  );
}
