import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-cobalt-50 text-cobalt-700",
        secondary: "bg-ink/[0.06] text-muted",
        destructive: "bg-danger-soft text-danger",
        outline: "border border-line-strong text-muted",
        success: "bg-ok-soft text-ok",
        warning: "bg-warn-soft text-warn",
        lime: "bg-lime text-ink",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants, Badge };
