import type { ButtonHTMLAttributes } from "react";

const base =
  "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-ink disabled:opacity-50";

const variants = {
  primary: "bg-signal text-ink hover:brightness-95",
  secondary: "border border-hairline bg-white text-ink hover:bg-paper",
  ghost: "text-ink-muted hover:bg-paper hover:text-ink",
  danger: "bg-sold-ink text-white hover:brightness-90",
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
