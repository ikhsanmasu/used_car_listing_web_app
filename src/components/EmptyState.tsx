import Link from "next/link";
import { buttonClasses } from "./Button";

export function EmptyState({
  title,
  body,
  actionHref,
  actionLabel,
}: {
  title: string;
  body: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="text-sm text-slate-600 sm:text-base">{body}</p>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={buttonClasses("primary")}>
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
