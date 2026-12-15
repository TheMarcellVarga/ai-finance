"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, CircleGauge, Goal, Layers3, WalletCards } from "lucide-react";

const destinations = [
  { href: "/app", label: "Overview", icon: CircleGauge },
  { href: "/app/monitors", label: "Markets", icon: Layers3 },
  { href: "/app/portfolio", label: "Portfolio", icon: WalletCards },
  { href: "/app/goals", label: "Plan", icon: Goal },
  { href: "/app/learn", label: "Learn", icon: BookOpenCheck },
];

export function WorkspaceNavigation() {
  const pathname = usePathname();
  const currentPath = pathname === "/learn-preview" ? "/app/learn" : pathname;

  return (
    <nav aria-label="Primary workspace navigation" className="desk-nav">
      {destinations.map(({ href, label, icon: Icon }) => {
        const active = href === "/app"
          ? currentPath === href
          : currentPath === href || currentPath.startsWith(`${href}/`)
            || (href === "/app/monitors" && ["/app/crypto-monitor", "/app/assets", "/app/watchlist"].includes(currentPath));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
