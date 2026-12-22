import type { TextareaHTMLAttributes } from 'react'

import { controlClass } from '@/components/ui/field'
import { cn } from '@/lib/cn'

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(controlClass, 'border-control min-h-24 py-2.5', className)}
      {...props}
    />
  )
}
