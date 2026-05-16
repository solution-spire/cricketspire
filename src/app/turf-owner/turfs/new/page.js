"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function NewTurfPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post("/turfs", {
        ...data,
        pricePerHour: Number(data.pricePerHour) || 0,
        amenities: data.amenities
          ? data.amenities.split(",").map((s) => s.trim())
          : [],
      });
      toast.success("Turf created!");
      router.push(`/turfs/${res.data.turf.slug}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell title="Add Turf" nav={[{ href: "/turf-owner", label: "Dashboard" }]}>
      <Card className="max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input className="input-field" {...register("name", { required: true })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">City</label>
            <input className="input-field" {...register("city")} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Address</label>
            <input className="input-field" {...register("address")} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Price per hour (₹)</label>
            <input type="number" className="input-field" {...register("pricePerHour")} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Amenities (comma separated)</label>
            <input className="input-field" placeholder="Floodlights, Parking" {...register("amenities")} />
          </div>
          <Button type="submit" variant="primary" loading={loading}>
            Create Turf
          </Button>
        </form>
      </Card>
    </DashboardShell>
  );
}
