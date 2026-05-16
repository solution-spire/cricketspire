import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function QuickLinks({ links }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {links.map((link) => (
        <Card key={link.href} hover>
          {link.icon && (
            <link.icon className="mb-2 h-8 w-8 text-primary" />
          )}
          <h3 className="font-semibold">{link.title}</h3>
          <p className="mt-1 text-sm text-muted">{link.description}</p>
          <Link href={link.href} className="mt-4 inline-block">
            <Button variant={link.primary ? "primary" : "outline"} className="text-sm">
              {link.cta || "Open"}
            </Button>
          </Link>
        </Card>
      ))}
    </div>
  );
}
