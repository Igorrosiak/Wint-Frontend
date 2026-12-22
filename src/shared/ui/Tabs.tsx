type TabsProps<T extends string> = {
  label: string;
  items: readonly { id: T; label: string }[];
  active: T;
  onSelect: (id: T) => void;
};

/** Underlined tabs, aligned with the text of the sheets below them. */
export function Tabs<T extends string>({ label, items, active, onSelect }: TabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-7 px-5 sm:px-8">
      {items.map((item) => (
        <button key={item.id} type="button" role="tab" aria-selected={active === item.id} onClick={() => onSelect(item.id)}
          className={`-mb-px min-h-11 border-b-[3px] pt-2 pb-1.5 font-semibold ${
            active === item.id ? "border-brand-900 text-brand-900" : "border-transparent text-gray-600 hover:text-gray-900"
          }`}>
          {item.label}
        </button>
      ))}
    </div>
  );
}
