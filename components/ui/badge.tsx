import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-amber-50 text-amber-700 border border-amber-200/50",
        secondary: "bg-slate-100 text-slate-700",
        destructive: "bg-red-50 text-red-700 border border-red-200/50",
        warning: "bg-amber-50 text-amber-700 border border-amber-200/50",
        outline: "border border-slate-200 text-slate-600",
        accent: "bg-amber-50 text-amber-700 border border-amber-200/50",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
