import { cva } from 'class-variance-authority'
import { cn } from '../lib/utils.js'

const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center rounded-control border px-4 py-2 text-sm font-normal transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'border-transparent bg-primary text-on-primary hover:enabled:bg-primary-hover',
        secondary: 'border-control-border bg-surface text-foreground hover:enabled:bg-accent',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

export { buttonVariants }

export default function Button({ variant, type = 'button', className, children, ...props }) {
  return (
    <button
      {...props}
      type={type}
      className={cn(buttonVariants({ variant }), className)}
    >
      {children}
    </button>
  )
}
