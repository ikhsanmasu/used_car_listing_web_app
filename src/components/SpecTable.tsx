export function SpecTable({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl>
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-2 gap-4 border-b border-dotted border-border py-3"
        >
          <dt className="text-xs uppercase tracking-wider text-steel">{row.label}</dt>
          <dd className="font-data text-sm text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
