import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const fieldBase =
  "w-full rounded-[10px] border border-line-strong bg-surface text-sm text-ink placeholder:text-muted/70 " +
  "transition-[border-color,box-shadow] hover:border-ink/25 " +
  "focus-visible:border-cobalt focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cobalt/15 " +
  "disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/10";

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => (
  <input type={type} ref={ref} className={cn(fieldBase, "flex h-11 px-3.5", className)} {...props} />
));
Input.displayName = "Input";

export { Input };
