import { Card } from "@/components/ui/Card";

export function StatCard({ label, value, icon: Icon, accent = "primary" }) {
  const colors =
    accent === "secondary"
      ? "bg-secondary/10 text-secondary"
      : "bg-primary/10 text-primary";

  return (
    <Card className="flex items-center gap-4">
      {Icon && (
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${colors}`}>
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
      </div>
    </Card>
  );
}
