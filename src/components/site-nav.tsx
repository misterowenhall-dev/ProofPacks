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
    <nav className="flex flex-wrap items-center gap-2 text-sm sm:gap-2.5">
      {links.map((link) => {
        const isActive =
          pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));

        return (
          <Link
            key={link.href}
            href={link.href}
            className={
              isActive
                ? "whitespace-nowrap rounded-full border px-3 py-2 text-sm font-semibold leading-none no-underline"
                : "whitespace-nowrap rounded-full border border-transparent px-3 py-2 text-sm leading-none no-underline hover:border-[color:var(--line)]"
            }
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
