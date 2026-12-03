import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-[#0F172A]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            'min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2 text-base text-[#0F172A] placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:bg-slate-100',
            error
              ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-red-200'
              : 'border-slate-300 focus:border-[#0F766E] focus:ring-teal-100',
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-[#B91C1C]" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-[#475569]">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
