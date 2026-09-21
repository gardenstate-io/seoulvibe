"use client";

import { useState } from "react";
import Link from "next/link";
import { Globe, Bell, ShieldCheck, RotateCcw, ChevronRight, LucideIcon } from "lucide-react";

export default function MePage() {
  const [lang, setLang] = useState<"ko" | "en">("en");

  return (
    <main className="pt-8 animate-fade">
      <header className="px-5">
        <h1 className="font-[var(--font-display)] text-3xl italic">You&apos;re browsing as a guest</h1>
        <p className="mt-1 text-sm text-[var(--color-ink-faint)]">
          Guest browsing is fully supported — sign in only if you want your saves and preferences to sync across devices.
        </p>
        <button className="mt-4 rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm font-medium text-[var(--color-paper)]">
          Sign in / Create account
        </button>
      </header>

      <section className="mt-8 px-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">Language</p>
        <div className="flex gap-2 rounded-2xl border border-[var(--color-line)] bg-white/60 p-1">
          {(["ko", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`flex-1 rounded-xl py-2.5 text-sm font-medium ${
                lang === l ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "text-[var(--color-ink-soft)]"
              }`}
            >
              {l === "ko" ? "한국어" : "English"}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8 divide-y divide-[var(--color-line)] border-y border-[var(--color-line)] px-5">
        <Row icon={Globe} label="Home neighborhood" value="Seongsu" />
        <Row icon={Bell} label="Notifications" value="Off" />
        <Row icon={ShieldCheck} label="Privacy & location" value="" />
        <Row icon={RotateCcw} label="Reset personalization" value="" />
      </section>

      <p className="mt-8 px-5 text-xs text-[var(--color-ink-faint)]">
        Location is used to show what&apos;s nearby and is not stored as a history.
      </p>

      <div className="mt-6 px-5">
        <Link href="/admin/providers" className="text-xs text-[var(--color-ink-faint)] underline">
          Developer: provider status
        </Link>
      </div>
    </main>
  );
}

function Row({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <button className="flex w-full items-center justify-between py-4 text-left">
      <span className="flex items-center gap-3 text-sm">
        <Icon size={17} className="text-[var(--color-ink-faint)]" />
        {label}
      </span>
      <span className="flex items-center gap-1 text-sm text-[var(--color-ink-faint)]">
        {value}
        <ChevronRight size={16} />
      </span>
    </button>
  );
}
