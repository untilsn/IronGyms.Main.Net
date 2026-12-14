import { useId } from "react";
import { cn } from "@/utils/cn";
import {
  fieldBaseClass,
  fieldNormalClass,
  fieldErrorClass,
} from "@/utils/fieldStyles";

export default function FormField({
  label,
  labelClassName = "mb-1.5 block text-sm text-base-content/80",
  error,
  children,
  register,
  className,
  ...inputProps
}) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...register}
          {...inputProps}
          className={cn(
            fieldBaseClass,
            error ? fieldErrorClass : fieldNormalClass,
            children && "pr-10",
            className,
          )}
        />
        {children}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
