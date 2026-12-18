import type { ReactNode } from "react";
import { Button } from "../../../shared/ui/Button";

type OwnedListProps<T extends { id: string }> = {
  items: T[];
  canDelete: (item: T) => boolean;
  onDelete: (id: string) => void;
  render: (item: T) => ReactNode;
  className?: string;
};

/** Renders a section's items with a delete control for the people allowed to use it. */
export function OwnedList<T extends { id: string }>({ items, canDelete, onDelete, render, className }: OwnedListProps<T>) {
  const confirmDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir?")) {
      onDelete(id);
    }
  };

  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.id} className="relative">
          {render(item)}
          {canDelete(item) && (
            <Button variant="danger" className="absolute top-2 right-2 px-2 py-1 text-sm" onClick={() => confirmDelete(item.id)}>
              Excluir
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
