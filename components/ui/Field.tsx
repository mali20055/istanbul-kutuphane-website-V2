'use client';
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export const inputClass =
  'h-12 md:h-11 w-full rounded-s border border-input bg-card px-3 text-ink placeholder:text-muted outline-none transition-shadow focus-visible:outline-none focus:border-gold focus:shadow-[0_0_0_1px_var(--gold),0_0_24px_-4px_rgb(217_174_72/.35)] aria-[invalid=true]:border-coral';

export function Field({
  label,
  hint,
  error,
  required,
  children,
  className,
  htmlFor,
  tag,
}: {
  label: string;
  /** Etiketin yanında küçük not (ör. "künyeden": alan fotoğraftan dolduruldu). */
  tag?: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="t-ui-s text-ink-2">
        {label}
        {required ? <span className="text-gold"> *</span> : null}
        {tag ? <span className="ml-2 rounded-xs bg-gold/12 px-1.5 py-px text-[12px] text-gold">{tag}</span> : null}
      </label>
      {children}
      {/* Kutu bu açıklamaya `aria-describedby={describedBy(htmlFor)}` ile bağlanır: ekran okuyucu hatayı okur. */}
      {error ? (
        <p id={htmlFor ? describedBy(htmlFor) : undefined} className="flex items-center gap-1.5 t-ui-s text-coral" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {error}
        </p>
      ) : hint ? (
        <p id={htmlFor ? describedBy(htmlFor) : undefined} className="t-ui-s text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { suffix?: ReactNode }>(function Input(
  { className, suffix, ...rest },
  ref,
) {
  if (!suffix) return <input ref={ref} className={cn(inputClass, className)} {...rest} />;
  return (
    <div className="relative">
      <input ref={ref} className={cn(inputClass, 'pr-9', className)} {...rest} />
      <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-muted">{suffix}</span>
    </div>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cn(inputClass, 'h-auto min-h-28 py-2.5 leading-relaxed [field-sizing:content]', className)} {...rest} />;
});

/** Field'ın ipucu/hata paragrafının kimliği. */
export const describedBy = (inputId: string) => `${inputId}-not`;

export function useFieldId(prefix: string) {
  const id = useId();
  return `${prefix}-${id}`;
}
