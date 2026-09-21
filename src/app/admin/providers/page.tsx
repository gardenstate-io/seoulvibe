import { isSeoulCityConfigured } from "@/lib/providers/seoulCity";
import { isKtoConfigured } from "@/lib/providers/kto";
import { isKakaoConfigured, isKakaoMapJsConfigured } from "@/lib/providers/kakao";
import { hasDatabase } from "@/lib/db";
import { CheckCircle2, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

function Row({ name, configured, envVar }: { name: string; configured: boolean; envVar: string }) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--color-line)] py-4">
      <div>
        <p className="font-medium">{name}</p>
        <p className="text-xs text-[var(--color-ink-faint)]">{envVar}</p>
      </div>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
          configured
            ? "bg-[var(--color-crowd-relaxed)]/10 text-[var(--color-crowd-relaxed)]"
            : "bg-[var(--color-ink-faint)]/10 text-[var(--color-ink-faint)]"
        }`}
      >
        {configured ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
        {configured ? "Connected" : "Missing credentials"}
      </span>
    </div>
  );
}

export default function AdminProvidersPage() {
  return (
    <main className="min-h-dvh bg-[var(--color-paper)] px-5 pt-10">
      <h1 className="font-[var(--font-display)] text-2xl">Provider status</h1>
      <p className="mt-1 text-sm text-[var(--color-ink-faint)]">
        SeoulVibe runs beautifully on seeded DEMO_DATA until these are configured.
        Adding credentials switches provider adapters over automatically — no code
        changes required.
      </p>

      <div className="mt-6">
        <Row name="Seoul Real-Time City Data" configured={isSeoulCityConfigured()} envVar="SEOUL_OPEN_DATA_KEY" />
        <Row name="Korea Tourism Organization" configured={isKtoConfigured()} envVar="KTO_API_KEY" />
        <Row name="Kakao Map (REST)" configured={isKakaoConfigured()} envVar="KAKAO_REST_API_KEY" />
        <Row name="Kakao Map (JS SDK)" configured={isKakaoMapJsConfigured()} envVar="NEXT_PUBLIC_KAKAO_MAP_KEY" />
        <Row name="Postgres database" configured={hasDatabase()} envVar="DATABASE_URL" />
      </div>

      <div className="mt-8 rounded-2xl border border-[var(--color-line)] bg-white/60 p-4 text-sm text-[var(--color-ink-soft)]">
        Sync jobs, admin moderation (feature/hide/merge/edit tags) and API error
        logs attach to this page once a database connection is configured — the
        schema for SyncJob, DataSource and Interaction already exists in
        <code className="mx-1 rounded bg-black/5 px-1">lib/db/schema.ts</code>.
      </div>
    </main>
  );
}
