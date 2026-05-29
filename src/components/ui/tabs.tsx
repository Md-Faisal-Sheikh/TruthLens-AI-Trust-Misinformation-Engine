import { cn } from "@/lib/utils";

export interface TabItem {
  value: string;
  label: string;
}

export function Tabs({
  value,
  items,
  onChange
}: {
  value: string;
  items: TabItem[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="inline-flex rounded-md border bg-muted p-1">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onChange(item.value)}
          className={cn(
            "h-8 rounded-sm px-3 text-sm font-medium text-muted-foreground transition-colors",
            value === item.value && "bg-background text-foreground shadow-sm"
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
