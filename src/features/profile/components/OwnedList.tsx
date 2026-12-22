import type { ReactNode } from "react";

type OwnedListProps<T extends { id: string }> = {
  items: T[];
  canDelete: (item: T) => boolean;
  onDelete: (id: string) => void;
  render: (item: T) => ReactNode;
  className?: string;
  itemClassName?: string;
};

/**
 * Renders a section's items with a delete control, beside each, for the people allowed to use it.
 * With a mouse it shows on hover; it is always there on touch screens and when focused.
 */
export function OwnedList<T extends { id: string }>({ items, canDelete, onDelete, render, className, itemClassName = "" }: OwnedListProps<T>) {
  const confirmDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir?")) {
      onDelete(id);
    }
  };

  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.id} className={`group flex items-start gap-3 ${itemClassName}`}>
          <div className="min-w-0 flex-1">{render(item)}</div>
          {canDelete(item) && (
            <button type="button" onClick={() => confirmDelete(item.id)}
              className="-mr-2 min-h-8 shrink-0 rounded-full px-2 text-xs font-semibold text-gray-600 hover:bg-red-50 hover:text-red-700 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100 pointer-fine:group-focus-within:opacity-100">
              Excluir
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
