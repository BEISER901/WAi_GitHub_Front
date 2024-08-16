import * as React from "react"

import { cn } from "@/lib/utils"

const Card = React.forwardRef<HTMLElement, any>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-xl p-8 border-0 bg-card text-card-foreground ", className)}
    {...props}>
      {props.children}
    </div>
))
Card.displayName = "Card"

const CardHeader = React.forwardRef<HTMLElement, any>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6 pb-2", className)}
    {...props} />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLElement, any>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn("font-semibold  leading-none tracking-tight", className)}
    {...props} />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<HTMLElement, any>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props} />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<HTMLElement, any>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<HTMLElement, any>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props} />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
