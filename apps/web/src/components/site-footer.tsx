import Link from "next/link";

import { BrandMark } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="frame">
        <BrandMark />
        <p>© 2026 Aperture Financial Intelligence</p>
        <nav aria-label="Footer">
          <Link href="/app" prefetch={false}>Workspace</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
