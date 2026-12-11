import type { ComponentProps } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const buttonVariants = cva('ui-button', {
  variants: {
    variant: { default: 'ui-primary', outline: 'ui-outline', ghost: 'ui-ghost', destructive: 'ui-destructive' },
    size: { default: '', icon: 'ui-icon', compact: 'ui-compact' },
  },
  defaultVariants: { variant: 'outline', size: 'default' },
});

export function Button({ asChild, variant, size, className, type = 'button', ...props }:
  ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button';
  return <Component data-slot="button" type={asChild ? undefined : type}
    className={twMerge(clsx(buttonVariants({ variant, size }), className))} {...props} />;
}
