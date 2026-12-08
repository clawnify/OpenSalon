import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[0.8125rem] leading-5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "rounded-full bg-info-tint font-medium text-info",
        success: "rounded-full bg-success-tint font-medium text-success",
        warning: "rounded-full bg-warning-tint font-medium text-warning",
        destructive: "rounded-full bg-destructive-tint font-medium text-destructive",
        secondary: "rounded-xs bg-secondary text-muted-foreground",
        outline: "rounded-xs bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
