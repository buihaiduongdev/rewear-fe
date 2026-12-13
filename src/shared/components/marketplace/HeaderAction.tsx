import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const headerActionVariants = cva(
  'inline-flex min-h-10 items-center gap-1.5 text-sm leading-5 font-semibold whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        ghost: 'hover:bg-rewear-soft rounded-md px-2.5',
        pill: 'border-rewear-border bg-rewear-soft/50 hover:bg-rewear-soft cursor-pointer rounded-full border px-3.5',
      },
    },
    defaultVariants: {
      variant: 'ghost',
    },
  },
);

export function headerActionClass(
  options?: VariantProps<typeof headerActionVariants> & { className?: string },
) {
  return cn(
    headerActionVariants({ variant: options?.variant }),
    options?.className,
  );
}
