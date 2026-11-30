import * as React from "react"

import { cn } from "../../lib/utils"

// The site look: a thin border on the surface color, no shadow.
const Card = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("border border-line bg-surface text-ink", className)}
    {...props}
  />
))
Card.displayName = "Card"

export { Card }
