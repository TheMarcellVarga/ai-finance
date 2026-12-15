import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { BrandMark } from "@/components/brand";
import { SiteNavigation } from "@/components/site-navigation";
import { hasClerkRuntimeKeys } from "@/lib/clerk-config";

export function SiteHeader() {
  const authConfigured = hasClerkRuntimeKeys();
  const join = <Link className="mobile-join" href="/sign-up">Get started</Link>;
  const guests = (
    <>
      <Link href="/sign-in">Sign in</Link>
      <Link className="header-action" href="/sign-up">Get started <ArrowUpRight size={16} /></Link>
    </>
  );

  return (
    <header className="site-header">
      <div className="frame">
        <BrandMark />
        <SiteNavigation>
          {authConfigured ? (
            <>
              <Show when="signed-in"><Link className="mobile-join" href="/app" prefetch={false}>Workspace</Link></Show>
              <Show when="signed-out">{join}</Show>
            </>
          ) : join}
        </SiteNavigation>
        <div className="site-account">
          {authConfigured ? (
            <>
              <Show when="signed-in">
                <UserButton userProfileMode="navigation" userProfileUrl="/app/settings/account" />
                <Link className="header-action" href="/app" prefetch={false}>Workspace <ArrowUpRight size={16} /></Link>
              </Show>
              <Show when="signed-out">{guests}</Show>
            </>
          ) : guests}
        </div>
      </div>
    </header>
  );
}
