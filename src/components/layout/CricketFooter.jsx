import Link from "next/link";
import Image from "next/image";
import { ExternalLink } from "lucide-react";

const policyLinks = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
  { href: "/cookie-policy", label: "Cookie Policy" },
];

const quickLinks = [
  { href: "/matches", label: "Matches" },
  { href: "/tournaments", label: "Tournaments" },
  { href: "/clubs", label: "Clubs" },
  { href: "/turfs", label: "Turfs" },
  { href: "/leaderboards", label: "Rankings" },
];

export function CricketFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div className="flex flex-col gap-3">
            <Link href="/">
              <Image
                src="/images/site/crickspire.png"
                alt="CricketSpire"
                width={140}
                height={40}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="max-w-xs text-sm text-muted leading-relaxed">
              Your all-in-one platform for cricket matches, tournaments, clubs,
              and live scoring.
            </p>
          </div>

          {/* Quick links */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">
              Quick Links
            </p>
            <ul className="flex flex-col gap-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Parent company */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">
              A Product by
            </p>
            <a
              href="https://solutionspire.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-2"
            >
              <Image
                src="/images/site/solutionspire-logo.webp"
                alt="SolutionSpire"
                width={140}
                height={40}
                className="h-9 w-auto object-contain opacity-80 transition group-hover:opacity-100"
              />
              <span className="flex items-center gap-1 text-xs text-muted transition group-hover:text-primary">
                Visit SolutionSpire
                <ExternalLink className="h-3 w-3" />
              </span>
            </a>
            <p className="max-w-xs text-xs text-muted leading-relaxed">
              SolutionSpire is an IT solutions company delivering innovative
              digital products and services.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="my-8 border-t border-border" />

        {/* Bottom row — copyright + policy links */}
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-xs text-muted">
            &copy; {currentYear} CricketSpire, a product of SolutionSpire. All
            rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            {policyLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs text-muted transition hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default CricketFooter;
