"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Compass, MapPin, Radio, Bookmark, User } from "lucide-react";

const ITEMS = [
  { href: "/", labelKo: "지금", labelEn: "NOW", icon: Radio },
  { href: "/explore", labelKo: "탐색", labelEn: "EXPLORE", icon: Compass },
  { href: "/map", labelKo: "지도", labelEn: "MAP", icon: MapPin },
  { href: "/saved", labelKo: "저장", labelEn: "SAVED", icon: Bookmark },
  { href: "/me", labelKo: "나", labelEn: "ME", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  if (pathname?.startsWith("/planner")) return null;
  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[560px] border-t border-[var(--color-line)] bg-[var(--color-paper)]/95 backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ href, labelEn, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 py-3 text-[10px] font-medium tracking-wide transition-colors",
                  active ? "text-[var(--color-ink)]" : "text-[var(--color-ink-faint)]"
                )}
              >
                <Icon
                  size={20}
                  strokeWidth={active ? 2.25 : 1.6}
                  className={active ? "fill-[var(--color-vibe)]/10" : ""}
                />
                {labelEn}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
