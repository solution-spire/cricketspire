"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuickLinks } from "@/components/dashboard/QuickLinks";
import { Users, Shield, Trophy } from "lucide-react";

export default function GroupAdminDashboard() {
  return (
    <DashboardShell
      title="Group Admin"
      subtitle="Oversee multiple clubs and members"
      nav={[
        { href: "/dashboard/group-admin", label: "Overview" },
        { href: "/clubs", label: "All Clubs" },
        { href: "/clubs", label: "Clubs" },
      ]}
    >
      <QuickLinks
        links={[
          {
            href: "/clubs",
            title: "All Clubs",
            description: "View and manage club groups",
            icon: Users,
            primary: true,
          },
          {
            href: "/clubs/new",
            title: "New Club",
            description: "Register a club group",
            icon: Shield,
          },
          {
            href: "/tournaments",
            title: "Tournaments",
            description: "Cross-club competitions",
            icon: Trophy,
          },
        ]}
      />
    </DashboardShell>
  );
}
