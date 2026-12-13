import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px]",
    "text-sm font-medium transition-colors duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:shrink-0",
  ] as const,
  {
    variants: {
      variant: {
        default: "bg-cobalt text-white hover:bg-cobalt-600 active:bg-cobalt-700",
        primary: "bg-cobalt text-white hover:bg-cobalt-600 active:bg-cobalt-700",
        dark: "bg-ink text-white hover:bg-ink/90",
        gradient:
          "bg-[linear-gradient(135deg,#4F5EFF_0%,#7B6CFF_100%)] text-white hover:brightness-105",
        destructive: "bg-danger text-white hover:bg-danger/90",
        outline: "border border-line-strong bg-surface text-ink hover:bg-canvas hover:border-ink/25",
        secondary: "bg-cobalt-50 text-cobalt-700 hover:bg-cobalt-100",
        subtle: "bg-ink/[0.05] text-ink hover:bg-ink/[0.08]",
        ghost: "text-muted hover:bg-ink/[0.05] hover:text-ink",
        link: "h-auto p-0 text-cobalt underline-offset-4 hover:underline",
        success: "bg-ok-soft text-ok",
      },
      size: {
        default: "h-10 px-4 has-[>svg]:px-3.5",
        sm: "h-9 px-3 text-[13px] has-[>svg]:px-2.5",
        lg: "h-12 px-6 text-[15px] has-[>svg]:px-5",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows a spinner and disables the button. Ignored with `asChild`. */
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props}>
          {children}
        </Slot>
      );
    }
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants, Button };
