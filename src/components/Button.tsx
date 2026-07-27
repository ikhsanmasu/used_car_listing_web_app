import type { ButtonHTMLAttributes } from "react";

const base =
  "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:opacity-40";

const variants = {
  primary: "bg-ink text-paper hover:opacity-90",
  secondary: "border border-border bg-paper text-ink hover:bg-surface",
  ghost: "text-steel hover:text-ink hover:bg-surface",
  danger: "text-clay hover:bg-clay-light",
} as const;

type ButtonVariant = keyof typeof variants;

export function buttonClasses(variant: ButtonVariant): string {
  return `${base} ${variants[variant]}`;
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button className={`${buttonClasses(variant)} ${className}`} {...props} />;
}
