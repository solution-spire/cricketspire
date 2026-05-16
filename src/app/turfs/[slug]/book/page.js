"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function BookTurfPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { data } = useSWR(`turf-${slug}`, () =>
    api.get(`/turfs/${slug}`).then((r) => r.data)
  );
  const { register, handleSubmit } = useForm();
  const turf = data?.turf;

  const onSubmit = async (form) => {
    setLoading(true);
    try {
      await api.post("/bookings", {
        turfId: turf._id,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        notes: form.notes,
      });
      toast.success("Booking requested!");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!turf) return <p className="p-8 text-center text-muted">Loading…</p>;

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-xl font-bold">Book {turf.name}</h1>
      <Card className="mt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Date</label>
            <input type="date" className="input-field" {...register("date", { required: true })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Start</label>
            <input type="time" className="input-field" {...register("startTime", { required: true })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">End</label>
            <input type="time" className="input-field" {...register("endTime", { required: true })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Notes</label>
            <input className="input-field" {...register("notes")} />
          </div>
          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Request booking
          </Button>
        </form>
      </Card>
    </div>
  );
}
