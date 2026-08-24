import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';
import { getInitials } from '../../lib/utils';

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
}

const sizeClasses = {
  xs: 'w-6 h-6 text-[0.5rem]',
  sm: 'w-8 h-8 text-body-xs',
  md: 'w-10 h-10 text-body-sm',
  lg: 'w-12 h-12 text-body',
  xl: 'w-16 h-16 text-body-lg',
};

const statusSizeClasses = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

const statusColorClasses = {
  online: 'bg-green-500',
  offline: 'bg-navy-400',
  busy: 'bg-red-500',
  away: 'bg-amber-500',
};

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = 'md', shape = 'circle', status, ...props }, ref) => {
    const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';
    const statusNode = status ? (
      <span
        className={cn(
          'absolute bottom-0 right-0 border-2 border-surface-light dark:border-surface-dark rounded-full',
          statusSizeClasses[size],
          statusColorClasses[status]
        )}
        aria-label={status}
      />
    ) : null;

    if (src) {
      return (
        <div
          ref={ref}
          className={cn('relative inline-flex shrink-0 overflow-hidden', shapeClass, sizeClasses[size], className)}
          {...props}
        >
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="w-full h-full object-cover"
          />
          {statusNode}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          'relative inline-flex items-center justify-center shrink-0 bg-vital-100 dark:bg-vital-900/30 text-vital-700 dark:text-vital-300 font-medium',
          shapeClass,
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {name ? getInitials(name) : '?'}
        {statusNode}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export const AvatarGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { max?: number }>(
  ({ className, children, max = 5, ...props }, ref) => {
    const kids = Array.from({ length: max }, (_, i) => i).map((_, index) => {
      const child = Array.isArray(children) ? children[index] : (children as React.ReactElement);
      if (!child) return null;
      return React.cloneElement(child as React.ReactElement, {
        className: cn('-ml-2', index === 0 && 'ml-0', (child as React.ReactElement).props.className),
      });
    });

    return (
      <div ref={ref} className={cn('flex items-center', className)} {...props}>
        {kids}
      </div>
    );
  }
);
AvatarGroup.displayName = 'AvatarGroup';