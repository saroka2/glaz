"use client";

type Props = {
  children: React.ReactNode;
  href?: string;
  onClick?: (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => void;
  variant?: "solid" | "ghost";
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
};

/**
 * Press feedback via CSS :active (pointer-down feel on mobile).
 * Motion library avoided — CSS compositor stays smooth under load.
 */
export function Button({
  children,
  href,
  onClick,
  variant = "solid",
  type = "button",
  className = "",
  disabled,
}: Props) {
  const base =
    "pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm tracking-wide transition-[transform,background,color,border-color] duration-200 ease-[var(--ease-out)] focus-ring disabled:opacity-50 disabled:pointer-events-none";
  const styles = variant === "solid" ? "btn-solid" : "btn-ghost";

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={`${base} ${styles} ${className}`}
        aria-disabled={disabled || undefined}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
