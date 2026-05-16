"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogIn, LogOut, Radio } from "lucide-react";
import { useAuthContext } from "@/context/AuthProvider";
import { Button } from "@/components/ui/Button";
import { getDashboardPath } from "@/lib/permissions";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import Image from "next/image";

const navLinks = [
  { href: "/matches", label: "Matches" },
  { href: "/tournaments", label: "Tournaments" },
  { href: "/clubs", label: "Clubs" },
  { href: "/turfs", label: "Turfs" },
  { href: "/leaderboards", label: "Rankings" },
];

export function CricketHeader() {
  const { user, isLoading, refresh } = useAuthContext();
  const pathname = usePathname();
  const dashPath = user ? getDashboardPath(user.role) : "/dashboard";

  const logout = async () => {
    try {
      await api.post("/auth/logout");
      await refresh();
      toast.success("Logged out");
      window.location.href = "/";
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center">
          <Image
            src="/images/site/crickspire.png"
            alt="CricketSpire"
            width={140}
            height={40}
            className="h-9 w-auto object-contain"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition",
                pathname.startsWith(link.href)
                  ? "bg-primary-50 text-primary"
                  : "text-muted hover:text-primary",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!isLoading && user ? (
            <>
              <Link href={dashPath} className="hidden sm:block">
                <Button
                  variant="outline"
                  className="gap-1.5 py-2 text-xs sm:text-sm"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              {(user.role === "LIVE_SCORER" ||
                user.role === "SUPER_ADMIN" ||
                user.role === "CLUB_CAPTAIN") && (
                <Link href="/dashboard/scorer" className="hidden lg:block">
                  <Button variant="secondary" className="gap-1 py-2 text-xs">
                    <Radio className="h-4 w-4" />
                    Score
                  </Button>
                </Link>
              )}
              <Button variant="ghost" className="py-2" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button variant="primary" className="gap-1.5 py-2">
                <LogIn className="h-4 w-4" />
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default CricketHeader;
