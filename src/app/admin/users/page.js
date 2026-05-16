"use client";

import { useState } from "react";
import useSWR from "swr";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { fetcher } from "@/hooks/useFetch";
import { ROLES } from "@/config/roles";

export default function AdminUsersPage() {
  const { data, mutate } = useSWR("/admin/users", fetcher);
  const [updating, setUpdating] = useState(null);

  const updateRole = async (userId, role) => {
    setUpdating(userId);
    try {
      await api.patch(`/admin/users/${userId}`, { role });
      toast.success("Role updated");
      mutate();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <DashboardShell
      title="Users"
      subtitle="Assign roles across the platform"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/users", label: "Users" },
      ]}
    >
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-background text-left text-muted">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {data?.users?.map((u) => (
              <tr key={u._id} className="border-b border-border/60">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-muted">{u.email}</td>
                <td className="px-4 py-3">
                  <select
                    className="input-field max-w-[200px] py-1.5"
                    value={u.role}
                    disabled={updating === u._id}
                    onChange={(e) => updateRole(u._id, e.target.value)}
                  >
                    {Object.values(ROLES).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </DashboardShell>
  );
}
