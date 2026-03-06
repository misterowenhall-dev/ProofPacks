"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/settings", label: "World Settings" },
  { href: "/kingdoms", label: "Kingdoms" },
  { href: "/timeline", label: "Timeline" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-4 text-sm">
      {links.map((link) => {
        const isActive = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={isActive ? "underline font-semibold" : "underline"}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
