import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

const VARIANT_CLASS = {
  primary:
    "border border-transparent bg-primary text-primary-content hover:opacity-90",

  secondary:
    "border border-transparent bg-secondary text-secondary-content hover:opacity-90",

  accent:
    "border border-transparent bg-accent text-accent-content hover:opacity-90",

  neutral:
    "border border-transparent bg-neutral text-neutral-content hover:opacity-90",

  error:
    "border border-transparent bg-error text-error-content hover:opacity-90",

  ghost:
    "border border-transparent bg-transparent text-base-content hover:bg-base-300",

  outline:
    "border border-base-content/15 bg-transparent text-base-content hover:border-base-content/30 hover:bg-base-content/5",
};

const SIZE_CLASS = {
  xs: "px-3 py-1.5 text-xs",
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

// Không set radius mặc định - nơi gọi tự quyết định (rounded-lg cho form,
// rounded-none cho các nút phong cách editorial như Hero). Nhờ tailwind-merge,
// className truyền vào luôn thắng, không xung đột với base.
const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    className,
    disabled,
    children,
    to,
    href,
    ...props
  },
  ref,
) {
  const classes = cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-display font-semibold tracking-wide uppercase transition-all duration-200 disabled:pointer-events-none disabled:opacity-60 disabled:hover:scale-100",
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    fullWidth && "w-full",
    className,
  );

  const content = (
    <>
      {loading ? <Loader2 size={16} className="animate-spin" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </>
  );

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {content}
    </button>
  );
});

export default Button;
