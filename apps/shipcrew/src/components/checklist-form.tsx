import { toggleChecklistItem } from "@/lib/actions";
import { CATEGORY_LABEL } from "@/lib/format";
import type { ChecklistCategory } from "@prisma/client";

type Item = {
  id: string;
  title: string;
  category: ChecklistCategory;
  done: boolean;
};

export function ChecklistForm({ items, editable }: { items: Item[]; editable: boolean }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 rounded-lg border px-3 py-2">
          {editable ? (
            <form action={toggleChecklistItem}>
              <input type="hidden" name="itemId" value={item.id} />
              <input type="hidden" name="done" value={item.done ? "false" : "true"} />
              <button
                type="submit"
                className="mt-0.5 flex size-4 items-center justify-center rounded border border-input bg-background text-[10px]"
                aria-pressed={item.done}
                aria-label={`${item.done ? "Mark incomplete" : "Mark complete"}: ${item.title}`}
              >
                {item.done ? "✓" : ""}
              </button>
            </form>
          ) : (
            <span className="mt-0.5 flex size-4 items-center justify-center rounded border text-[10px]">
              {item.done ? "✓" : ""}
            </span>
          )}
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {CATEGORY_LABEL[item.category]}
            </p>
            <p className={item.done ? "text-muted-foreground line-through" : ""}>{item.title}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
