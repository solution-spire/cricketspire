import Link from "next/link";
import { Trophy, Zap, Users, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const features = [
  {
    icon: Zap,
    title: "Live Scoring",
    desc: "Event-sourced ball-by-ball scoring with instant undo and scorecards.",
  },
  {
    icon: Trophy,
    title: "Tournaments",
    desc: "League, IPL-style groups, knockouts, NRR and points tables.",
  },
  {
    icon: Users,
    title: "Clubs & Teams",
    desc: "Auto shuffle, drag-drop XI builder, and internal rankings.",
  },
  {
    icon: Calendar,
    title: "Turf Booking",
    desc: "Book turfs with recurring slots and owner dashboards.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary-50 via-background to-secondary-50">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="mb-3 inline-block rounded-full bg-secondary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary-700">
            Gully · Club · Turf · Pro
          </p>
          <h1 className="max-w-2xl text-4xl font-bold leading-tight text-foreground md:text-5xl">
            Score every ball. Run every tournament.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            CricketSpire is built for local cricket — live scoring, flexible XIs,
            impact players, and IPL-style tournaments on a premium light UI.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register">
              <Button variant="primary">Get Started Free</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline">Sign In</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-8 text-center text-2xl font-bold">Everything you need on the pitch</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <Card key={title} hover className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{desc}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
