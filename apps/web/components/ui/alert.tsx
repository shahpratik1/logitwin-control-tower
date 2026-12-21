import * as React from "react";
import { cn } from "@/lib/utils";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "destructive" | "success" | "warning";
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "border-border bg-background text-foreground",
      destructive:
        "border-destructive/30 bg-destructive/10 text-destructive",
      success:
        "border-green-200/50 bg-green-50 text-green-700",
      warning:
        "border-amber-200/50 bg-amber-50 text-amber-700",
    };

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          "rounded-xl border p-4 text-sm font-medium relative w-full flex items-center gap-4",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Alert.displayName = "Alert";

interface AlertDescriptionProps extends React.HTMLAttributes<HTMLDivElement> {}
const AlertDescription = React.forwardRef<
  HTMLDivElement,
  AlertDescriptionProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm font-medium", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertDescription };
