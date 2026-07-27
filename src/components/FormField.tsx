export const inputClasses =
  "w-full border-b-2 border-border bg-transparent px-0 py-2 text-sm transition-colors focus:border-ink focus:outline-none placeholder:text-steel";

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
        {required ? <span className="ml-0.5 text-xs text-clay">*</span> : null}
      </label>
      {children}
      {error ? <p className="mt-2 text-xs text-clay">{error}</p> : null}
    </div>
  );
}
