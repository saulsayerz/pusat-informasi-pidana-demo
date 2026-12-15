import { cn } from '../lib/utils.js'

export default function Input({ className, type = 'text', ...props }) {
  return (
    <input
      {...props}
      type={type}
      className={cn(
        'min-h-11 w-full rounded-control border border-control-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    />
  )
}
