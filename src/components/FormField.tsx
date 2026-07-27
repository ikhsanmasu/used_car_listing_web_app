export const inputClasses =
  "w-full rounded-md border border-hairline bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ink";

export function FormField({
  label,
  name,
  error,
  required,
  idPrefix = "",
  children,
}: {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  idPrefix?: string;
  children: React.ReactNode;
}) {
  const id = `${idPrefix}${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-ink">
        {label}
        {required ? <span className="ml-0.5 text-xs text-sold-ink">*</span> : null}
      </label>
      {children}
      {error ? <p className="mt-2 text-xs text-sold-ink">{error}</p> : null}
    </div>
  );
}
