import * as React from 'react'
import { Accordion as AccordionPrimitive } from 'radix-ui'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils.js'

function Accordion({ className, ...props }) { return <AccordionPrimitive.Root data-slot="accordion" className={cn('w-full', className)} {...props} /> }
function AccordionItem({ className, ...props }) { return <AccordionPrimitive.Item data-slot="accordion-item" className={cn('border-b border-border', className)} {...props} /> }
function AccordionTrigger({ className, children, ...props }) { return <AccordionPrimitive.Header className="flex"><AccordionPrimitive.Trigger data-slot="accordion-trigger" className={cn('flex min-h-11 flex-1 items-center justify-between gap-3 rounded-control py-2 text-left text-sm font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&[data-state=open]>svg]:rotate-180', className)} {...props}>{children}<ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform" /></AccordionPrimitive.Trigger></AccordionPrimitive.Header> }
function AccordionContent({ className, children, ...props }) { return <AccordionPrimitive.Content data-slot="accordion-content" className={cn('overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down', className)} {...props}><div className="pb-3 pt-1">{children}</div></AccordionPrimitive.Content> }
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
