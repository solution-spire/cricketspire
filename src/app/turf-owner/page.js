"use client";

import useSWR from "swr";
import Link from "next/link";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { fetcher } from "@/hooks/useFetch";
import { MapPin, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function TurfOwnerPage() {
  const { data: turfsData } = useSWR("/turfs", fetcher);
  const { data: bookingsData, mutate } = useSWR("/bookings", fetcher);

  const turfs = turfsData?.turfs || [];
  const bookings = bookingsData?.bookings || [];
  const pending = bookings.filter((b) => b.status === "PENDING");

  const updateBooking = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}`, { status });
      toast.success(status === "CONFIRMED" ? "Booking confirmed" : "Updated");
      mutate();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardShell
      title="Turf Owner"
      subtitle="Manage venues and bookings"
      nav={[
        { href: "/turf-owner", label: "Dashboard" },
        { href: "/turf-owner/turfs/new", label: "Add Turf" },
        { href: "/turfs", label: "Public Listing" },
      ]}
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="My Turfs" value={turfs.length} icon={MapPin} />
        <StatCard
          label="Pending"
          value={pending.length}
          icon={Calendar}
          accent="secondary"
        />
        <StatCard label="All Bookings" value={bookings.length} icon={Calendar} />
      </div>

      <Link href="/turf-owner/turfs/new" className="mb-6 inline-block">
        <Button variant="primary">+ Add Turf</Button>
      </Link>

      <h2 className="mb-3 font-semibold">Bookings</h2>
      <div className="space-y-3">
        {bookings.map((b) => (
          <Card key={b._id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{b.turf?.name}</p>
              <p className="text-sm text-muted">
                {b.user?.name} · {format(new Date(b.date), "dd MMM yyyy")}{" "}
                {b.startTime}–{b.endTime}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-primary-50 px-2 py-1 text-xs font-medium text-primary">
                {b.status}
              </span>
              {b.status === "PENDING" && (
                <>
                  <Button
                    variant="primary"
                    className="py-1.5 text-xs"
                    onClick={() => updateBooking(b._id, "CONFIRMED")}
                  >
                    Confirm
                  </Button>
                  <Button
                    variant="outline"
                    className="py-1.5 text-xs"
                    onClick={() => updateBooking(b._id, "CANCELLED")}
                  >
                    Decline
                  </Button>
                </>
              )}
            </div>
          </Card>
        ))}
        {!bookings.length && (
          <Card className="text-center text-muted">No bookings yet.</Card>
        )}
      </div>
    </DashboardShell>
  );
}
