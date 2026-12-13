import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { cn } from "@/lib/utils/cn";

interface SeparatorProps {
  orientation?: "horizontal" | "vertical";
  className?: string;
}

function Separator({ orientation = "horizontal", className }: SeparatorProps) {
  if (orientation === "horizontal") {
    return (
      <SeparatorPrimitive.Root
        className={cn("h-px w-full bg-line", className)}
        decorative
      />
    );
  }
  return (
    <SeparatorPrimitive.Root
      className={cn("w-px h-full bg-line", className)}
      decorative
    />
  );
}

export { Separator };
