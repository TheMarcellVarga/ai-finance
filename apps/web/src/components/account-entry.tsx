import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand";
import { ClockGlobe } from "@/components/world-clock";

export function AccountEntry({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" tabIndex={-1} className="account-entry">
      <ClockGlobe active={3} />
      <div>
        <BrandMark />
        {children}
      </div>
    </main>
  );
}
