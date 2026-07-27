import Link from "next/link";
import { buttonClasses } from "./Button";

export function StateBlock({
  title,
  body,
  actionHref,
  actionLabel,
}: {
  title: string;
  body?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="space-y-4 rounded-md bg-surface p-12 text-center">
      <h2 className="font-display text-xl font-semibold italic text-ink">{title}</h2>
      {body ? <p className="text-ink-muted">{body}</p> : null}
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={buttonClasses("primary")}>
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
