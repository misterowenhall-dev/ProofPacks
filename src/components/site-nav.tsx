import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/settings", label: "World Settings" },
  { href: "/kingdoms", label: "Kingdoms" },
  { href: "/timeline", label: "Timeline" },
];

export function SiteNav() {
  return (
    <nav className="flex gap-4 text-sm">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="underline">
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
