'use client';

import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full font-semibold text-xs px-3 py-1 transition-colors duration-200',
  {
    variants: {
      variant: {
        primary: 'bg-primary-100 text-primary-900',
        secondary: 'bg-gray-100 text-gray-900',
        success: 'bg-success-100 text-success-900',
        warning: 'bg-warning-100 text-warning-900',
        error: 'bg-error-100 text-error-900',
        info: 'bg-info-100 text-info-900',
        // Theme badges
        honeymoon: 'bg-pink-100 text-pink-900',
        pilgrimage: 'bg-purple-100 text-purple-900',
        student: 'bg-blue-100 text-blue-900',
        workation: 'bg-green-100 text-green-900',
        wellness: 'bg-teal-100 text-teal-900',
        adventure: 'bg-orange-100 text-orange-900',
      },
      size: {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-xs px-3 py-1',
        lg: 'text-sm px-4 py-1.5',
      },
      outline: {
        true: '',
      },
    },
    compoundVariants: [
      {
        variant: 'primary',
        outline: true,
        className: 'bg-transparent border border-primary-500 text-primary-600',
      },
      {
        variant: 'secondary',
        outline: true,
        className: 'bg-transparent border border-gray-300 text-gray-700',
      },
      {
        variant: 'success',
        outline: true,
        className: 'bg-transparent border border-success-500 text-success-600',
      },
      {
        variant: 'warning',
        outline: true,
        className: 'bg-transparent border border-warning-500 text-warning-600',
      },
      {
        variant: 'error',
        outline: true,
        className: 'bg-transparent border border-error-500 text-error-600',
      },
    ],
    defaultVariants: {
      variant: 'secondary',
      size: 'md',
    },
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  icon?: React.ReactNode;
  onRemove?: () => void;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, outline, icon, onRemove, children, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant, size, outline }), className)}
      {...props}
    >
      {icon && <span className="inline-block">{icon}</span>}
      {children}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 inline-flex items-center justify-center rounded-full hover:opacity-70 transition-opacity"
          aria-label="Remove"
        >
          <svg
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </span>
  )
);

Badge.displayName = 'Badge';

export { Badge, badgeVariants };
