"use client";

import useSWR from "swr";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function TurfDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useSWR(`turf-${slug}`, () =>
    api.get(`/turfs/${slug}`).then((r) => r.data)
  );

  const turf = data?.turf;

  if (isLoading) return <p className="p-8 text-center text-muted">Loading…</p>;
  if (!turf) return <p className="p-8 text-center">Turf not found</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">{turf.name}</h1>
      <p className="text-muted">
        {turf.city} · {turf.pitchType} · ₹{turf.pricePerHour}/hour
      </p>

      <Card className="mt-6">
        <p className="text-sm">{turf.description || "Quality turf for cricket."}</p>
        {turf.amenities?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {turf.amenities.map((a) => (
              <span
                key={a}
                className="rounded-lg bg-primary-50 px-2 py-1 text-xs font-medium text-primary"
              >
                {a}
              </span>
            ))}
          </div>
        )}
      </Card>

      <Link href={`/turfs/${slug}/book`} className="mt-6 inline-block">
        <Button variant="primary">Book a slot</Button>
      </Link>
    </div>
  );
}
