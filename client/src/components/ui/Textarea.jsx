import { useId } from "react";
import { cn } from "@/utils/cn";
import {
  fieldBaseClass,
  fieldNormalClass,
  fieldErrorClass,
} from "@/utils/fieldStyles";

export default function Textarea({
  label,
  labelClassName = "mb-1.5 block text-sm text-base-content/80",
  error,
  register,
  className,
  rows = 5,
  ...props
}) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>

      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...register}
        {...props}
        className={cn(
          fieldBaseClass,
          "resize-none",
          error ? fieldErrorClass : fieldNormalClass,
          className,
        )}
      />

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
