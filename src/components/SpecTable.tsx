export function SpecTable({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl>
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-2 gap-4 border-t border-hairline py-3 first:border-t-0"
        >
          <dt className="text-sm text-ink-muted">{row.label}</dt>
          <dd className="font-data text-sm text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
