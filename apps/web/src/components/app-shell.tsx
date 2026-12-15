import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import type { ReactNode } from "react";
import { Settings } from "lucide-react";

import { BrandMark } from "@/components/brand";
import { WorkspaceNavigation } from "@/components/workspace-navigation";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="page-stage workspace-stage min-h-dvh text-white">
      <header className="desk-header">
        <div className="desk-width">
          <BrandMark />
          <WorkspaceNavigation />
          <div className="flex items-center gap-3">
            <Link href="/app/settings" aria-label="Settings" className="inline-flex size-11 items-center justify-center rounded-full text-zinc-300 hover:bg-white/5 hover:text-white">
              <Settings className="size-5" />
            </Link>
            <UserButton userProfileMode="navigation" userProfileUrl="/app/settings/account" />
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="desk-width">{children}</main>
    </div>
  );
}
