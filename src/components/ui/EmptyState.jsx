import { Card } from "@/components/ui/Card";

export function EmptyState({ title, message, action }) {
  return (
    <Card className="py-12 text-center">
      <h3 className="font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}
