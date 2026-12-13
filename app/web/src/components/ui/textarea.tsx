import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { fieldBase } from "./input";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(fieldBase, "flex min-h-[110px] resize-y px-3.5 py-3 leading-6", className)} {...props} />
));
Textarea.displayName = "Textarea";

export { Textarea };
