import Input from './Input.jsx'
import { cn } from '../lib/utils.js'

export default function TextField({ id, label, description, className, ...props }) {
  const descriptionId = description ? `${id}-description` : undefined

  return (
    <div className={cn('space-y-2', className)}>
      <label htmlFor={id} className="block text-sm font-normal">
        {label}
      </label>
      <Input
        {...props}
        id={id}
        aria-describedby={descriptionId}
      />
      {description && (
        <p id={descriptionId} className="text-sm text-muted">{description}</p>
      )}
    </div>
  )
}
