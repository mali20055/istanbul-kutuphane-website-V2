'use client';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Semse } from '@/components/ornament/Semse';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid';
type Size = 's' | 'm' | 'l';

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-m font-sans font-bold select-none transition-[background-color,color,transform,box-shadow] duration-150 ease-[var(--ease-press)] active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap';
const variants: Record<Variant, string> = {
  primary: 'bg-gold text-on-gold bg-[linear-gradient(180deg,rgb(255_255_255/.12),transparent)] hover:bg-gold-bright',
  secondary: 'border border-gold text-gold hover:bg-gold/10',
  ghost: 'text-ink-2 font-medium hover:bg-card hover:text-ink',
  danger: 'border border-coral text-coral hover:bg-coral/10',
  'danger-solid': 'bg-coral text-[#1a0a06] hover:brightness-110',
};
const sizes: Record<Size, string> = { s: 'h-9 px-3 text-sm', m: 'h-11 px-4 text-[15px]', l: 'h-13 px-6 text-base' };

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean; icon?: ReactNode };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'm', loading, icon, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button ref={ref} className={cn(base, variants[variant], sizes[size], className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Semse className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'm',
  icon,
  className,
  children,
  ...rest
}: { href: string; variant?: Variant; size?: Size; icon?: ReactNode; className?: string; children: ReactNode } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  'href'
>) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}

export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string; size?: 's' | 'm' }>(
  function IconButton({ label, size = 'm', className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        aria-label={label}
        title={label}
        className={cn(
          'inline-grid place-items-center rounded-m text-ink-2 transition-colors hover:bg-card hover:text-ink disabled:opacity-40',
          size === 'm' ? 'h-11 w-11' : 'h-9 w-9',
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    );
  },
);
