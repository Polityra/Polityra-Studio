import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { CheckCircle2, XCircle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: "success" | "error" | "warning" | "info";
}

type UseToastReturn = {
  toast: (options: ToastOptions) => void;
};

const TOAST_ICONS = {
  success: <CheckCircle2 className="h-5 w-5 text-ok" />,
  error: <XCircle className="h-5 w-5 text-danger" />,
  warning: <AlertCircle className="h-5 w-5 text-warn" />,
  info: <Info className="h-5 w-5 text-cobalt" />,
};

function ToastRoot({ children, className, ...props }: React.ComponentProps<typeof ToastPrimitive.Root>) {
  return (
    <ToastPrimitive.Provider>
      <ToastPrimitive.Root
        className={cn(
          "flex gap-3 items-start rounded-lg border border-line bg-surface p-4 shadow-panel",
          className,
        )}
        {...props}
      >
        {children}
      </ToastPrimitive.Root>
      <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm" />
    </ToastPrimitive.Provider>
  );
}

interface ToastProps extends ToastOptions {
  open: boolean;
  onClose: () => void;
}

function Toast({ title, description, variant = "info", open, onClose }: ToastProps) {
  return (
    <ToastRoot open={open} onOpenChange={onClose} duration={variant === "success" ? 3000 : 5000}>
      {TOAST_ICONS[variant]}
      <div className="flex-1">
        {title && <p className="font-medium text-ink">{title}</p>}
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
    </ToastRoot>
  );
}

export { Toast, ToastRoot };
export type { ToastOptions, UseToastReturn };
