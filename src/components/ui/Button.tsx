import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  /** Renders a link when set (and not disabled). */
  href?: string;
  /** External links open in a new tab with rel="noopener". */
  external?: boolean;
  /**
   * Visibly disabled but still focusable and announced (aria-disabled), e.g. a link not supplied yet.
   * A disabled button never links anywhere.
   */
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
};

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 text-[0.95rem] font-medium whitespace-nowrap transition-[transform,background-color,border-color,color] duration-200 ease-[var(--ease-out-soft)] select-none";

const variants: Record<Variant, string> = {
  // Lime fill with dark label on both themes; the border carries the 3:1 shape contrast in light.
  primary: "border-accent-border bg-accent-fill text-on-accent hover:-translate-y-0.5",
  secondary: "border-line-strong bg-transparent text-ink hover:-translate-y-0.5 hover:border-ink",
  ghost: "border-transparent bg-transparent text-ink underline-offset-4 hover:underline",
};

const disabledStyle = "cursor-not-allowed border-dashed border-line-strong bg-transparent text-mute hover:translate-y-0";

export function Button({
  children,
  variant = "secondary",
  href,
  external,
  disabled,
  onClick,
  type = "button",
  className,
}: ButtonProps) {
  const classes = cn(base, disabled ? disabledStyle : variants[variant], className);

  if (disabled) {
    return (
      <button type="button" aria-disabled="true" className={classes}>
        {children}
      </button>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
