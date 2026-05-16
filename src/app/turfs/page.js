"use client";

import useSWR from "swr";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { fetcher } from "@/hooks/useFetch";
import { MapPin, Star } from "lucide-react";

export default function TurfsPage() {
  const { data, isLoading } = useSWR("/turfs", fetcher);
  const turfs = data?.turfs || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Book a Turf</h1>
      <p className="text-muted">Premium grounds for gully & club cricket</p>

      {isLoading && <p className="mt-8 text-muted">Loading…</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {turfs.map((turf) => (
          <Link key={turf._id} href={`/turfs/${turf.slug}`}>
            <Card hover>
              <MapPin className="mb-2 h-8 w-8 text-primary" />
              <h2 className="font-semibold">{turf.name}</h2>
              <p className="text-sm text-muted">{turf.city}</p>
              <p className="mt-2 flex items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-secondary text-secondary" />
                {turf.rating} · ₹{turf.pricePerHour}/hr
              </p>
            </Card>
          </Link>
        ))}
        {!isLoading && !turfs.length && (
          <Card className="col-span-full text-center text-muted">
            No turfs listed. Run npm run seed or add as turf owner.
          </Card>
        )}
      </div>
    </div>
  );
}
