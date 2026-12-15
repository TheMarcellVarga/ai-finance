"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

export function SiteNavigation({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <nav className="site-nav" aria-label="Site" onKeyDown={event => {
      if (open && event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={toggle} type="button" aria-expanded={open} aria-controls="site-links"
        aria-label="Menu" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <div id="site-links" data-open={open} onClick={() => setOpen(false)}>
        <Link href="/#product">Platform</Link>
        <Link href="/#planner">Planner</Link>
        <Link href="/#security">Security</Link>
        {children}
      </div>
    </nav>
  );
}
