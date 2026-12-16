import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const STATUS_BADGE_BASE =
  "bg-rewear-surface border-rewear-border text-rewear-text shadow-[0_1px_1px_rgba(26,28,29,0.04)] before:content-[''] before:h-2.5 before:w-[2.5px] before:shrink-0 before:rounded-full";

const badgeVariants = cva(
  'group/badge inline-flex h-[22px] w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-[4px] border border-transparent px-2 py-0.5 text-xs font-medium tracking-[-0.005em] whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary: `${STATUS_BADGE_BASE} bg-neutral-50 text-rewear-muted before:bg-neutral-400`,
        destructive: `${STATUS_BADGE_BASE} border-red-200 text-red-700 before:bg-red-600 focus-visible:ring-destructive/20`,
        warning: `${STATUS_BADGE_BASE} before:bg-amber-600`,
        info: `${STATUS_BADGE_BASE} before:bg-blue-600`,
        success: `${STATUS_BADGE_BASE} before:bg-emerald-600`,
        outline:
          'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost:
          'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Badge({
  className,
  variant = 'default',
  render,
  ...props
}: useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: 'badge',
      variant,
    },
  });
}

export { Badge, badgeVariants };
