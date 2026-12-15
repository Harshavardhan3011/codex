"use client";
import { useState } from "react";
import { MobileNavigation } from "./MobileNavigation";
import Link from "next/link";
import { Brand } from "./Brand";
export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className="nav wrap">
        <Brand />
        <MobileNavigation open={open} onToggle={() => setOpen(!open)} />
        <Link href="/apply" className="button header-apply">
          Start application
        </Link>
      </div>
    </header>
  );
}
