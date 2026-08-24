import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size = 'lg', children, ...props }, ref) => {
    const sizeClasses = {
      sm: 'max-w-3xl',
      md: 'max-w-5xl',
      lg: 'max-w-7xl',
      xl: 'max-w-[90rem]',
      full: 'max-full',
    };

    return (
      <div
        ref={ref}
        className={cn('mx-auto px-4 sm:px-6 lg:px-8', sizeClasses[size], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Container.displayName = 'Container';

interface SectionProps extends HTMLAttributes<HTMLSectionElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Section = forwardRef<HTMLSectionElement, SectionProps>(
  ({ className, size = 'lg', children, ...props }, ref) => {
    const sizeClasses = {
      sm: 'py-10 md:py-16',
      md: 'py-12 md:py-20',
      lg: 'py-16 md:py-24 lg:py-32',
      xl: 'py-20 md:py-28 lg:py-40',
    };

    return (
      <section ref={ref} className={cn(sizeClasses[size], className)} {...props}>
        {children}
      </section>
    );
  }
);
Section.displayName = 'Section';

export const Stack = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { gap?: number; direction?: 'vertical' | 'horizontal' }>(
  ({ className, gap = 4, direction = 'vertical', children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex',
        direction === 'vertical' ? 'flex-col' : 'flex-row',
        `gap-${gap}`,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
Stack.displayName = 'Stack';

export const Grid = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { cols?: 1 | 2 | 3 | 4 | 5 | 6 }>(
  ({ className, cols = 3, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'grid',
        `grid-cols-1`,
        `sm:grid-cols-${Math.min(cols, 2)}`,
        `lg:grid-cols-${cols}`,
        `gap-6`,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
Grid.displayName = 'Grid';