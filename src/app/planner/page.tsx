"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { X, ChevronLeft, Shuffle, Share2, Bookmark, Play } from "lucide-react";
import { VibePlanInput, VibePlan } from "@/lib/types";
import { buildVibePlan } from "@/lib/recommendation/engine";
import { getNeighborhoodBySlug } from "@/lib/store";
import { formatWon } from "@/lib/format";
import { cn } from "@/lib/cn";

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 6 = result

const WHO = [
  { value: "solo", en: "Solo" },
  { value: "date", en: "Date" },
  { value: "friends", en: "Friends" },
  { value: "family", en: "Family" },
] as const;

const MOOD = [
  { value: "chill", en: "Chill" },
  { value: "food", en: "Food" },
  { value: "art", en: "Art" },
  { value: "explore", en: "Explore" },
  { value: "active", en: "Active" },
  { value: "romantic", en: "Romantic" },
  { value: "nightlife", en: "Nightlife" },
  { value: "surprise", en: "Surprise me" },
] as const;

const DURATION = [
  { value: 60, en: "1 hour" },
  { value: 120, en: "2 hours" },
  { value: 180, en: "3 hours" },
  { value: 300, en: "Half-day" },
] as const;

const BUDGET = [
  { value: 0, en: "Free" },
  { value: 10000, en: "Under ₩10,000" },
  { value: 30000, en: "Under ₩30,000" },
  { value: 50000, en: "Under ₩50,000" },
  { value: null, en: "No preference" },
] as const;

const CROWD = [
  { value: "no_preference", en: "Don't care" },
  { value: "prefer_quieter", en: "Prefer quieter" },
  { value: "avoid_crowds", en: "Avoid crowds" },
] as const;

const RADIUS = [
  { value: "walking", en: "Walking only" },
  { value: "15min", en: "15 min" },
  { value: "30min", en: "30 min" },
  { value: "anywhere", en: "Anywhere" },
] as const;

function StepShell({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-paper)] px-5 pt-8 animate-fade">
      <div className="flex items-center justify-between">
        <button onClick={onBack} aria-label="Back" className="p-2 -ml-2">
          <ChevronLeft size={22} />
        </button>
        <button onClick={() => router.push("/")} aria-label="Close" className="p-2 -mr-2">
          <X size={20} />
        </button>
      </div>
      <h1 className="mt-6 font-[var(--font-display)] text-3xl italic leading-tight">
        {title}
      </h1>
      <div className="mt-8 flex flex-1 flex-col justify-center pb-24">{children}</div>
    </div>
  );
}

function OptionGrid<T extends { value: unknown; en: string }>({
  options,
  onPick,
}: {
  options: readonly T[];
  onPick: (v: T["value"]) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((o) => (
        <button
          key={o.en}
          onClick={() => onPick(o.value)}
          className="rounded-2xl border border-[var(--color-line)] bg-white/60 px-4 py-6 text-left font-[var(--font-display)] text-lg transition-colors active:scale-[0.98] hover:border-[var(--color-ink)]"
        >
          {o.en}
        </button>
      ))}
    </div>
  );
}

function PlannerFlow() {
  const params = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [input, setInput] = useState<Partial<VibePlanInput>>({
    mood: (params.get("mood") as VibePlanInput["mood"]) || undefined,
    neighborhoodId: getNeighborhoodBySlug("seongsu")?.id,
  });
  const [plan, setPlan] = useState<VibePlan | null>(null);

  const moodPreset = Boolean(params.get("mood"));

  const goNext = () =>
    setStep((s) => {
      let next = Math.min(s + 1, 6);
      if (next === 1 && moodPreset) next = 2; // skip mood step if preselected from Now screen
      return next as Step;
    });
  const goBack = () => (step === 0 ? router.push("/") : setStep((s) => (Math.max(s - 1, 0) as Step)));

  const REQUIRED: (keyof VibePlanInput)[] = [
    "who",
    "mood",
    "durationMinutes",
    "budgetMax",
    "crowdPreference",
    "travelRadius",
    "neighborhoodId",
  ];

  const finalize = (patch: Partial<VibePlanInput>) => {
    const full = { ...input, ...patch };
    setInput(full);
    const isComplete = REQUIRED.every((k) => full[k] !== undefined);
    if (isComplete) {
      const built = buildVibePlan(full as VibePlanInput);
      setPlan(built);
      setStep(6);
    } else {
      goNext();
    }
  };

  if (step === 0)
    return (
      <StepShell title="Who's this for?" onBack={goBack}>
        <OptionGrid options={WHO} onPick={(v) => finalize({ who: v as VibePlanInput["who"] })} />
      </StepShell>
    );

  if (step === 1)
    return (
      <StepShell title="What's the mood?" onBack={goBack}>
        <OptionGrid options={MOOD} onPick={(v) => finalize({ mood: v as VibePlanInput["mood"] })} />
      </StepShell>
    );

  if (step === 2)
    return (
      <StepShell title="How long do you have?" onBack={goBack}>
        <OptionGrid options={DURATION} onPick={(v) => finalize({ durationMinutes: v as number })} />
      </StepShell>
    );

  if (step === 3)
    return (
      <StepShell title="What's the budget?" onBack={goBack}>
        <OptionGrid options={BUDGET} onPick={(v) => finalize({ budgetMax: v as number | null })} />
      </StepShell>
    );

  if (step === 4)
    return (
      <StepShell title="Crowd preference?" onBack={goBack}>
        <div className="flex flex-col gap-3">
          {CROWD.map((o) => (
            <button
              key={o.value}
              onClick={() => finalize({ crowdPreference: o.value })}
              className="rounded-2xl border border-[var(--color-line)] bg-white/60 px-5 py-4 text-left font-[var(--font-display)] text-lg hover:border-[var(--color-ink)]"
            >
              {o.en}
            </button>
          ))}
        </div>
      </StepShell>
    );

  if (step === 5)
    return (
      <StepShell title="Travel radius?" onBack={goBack}>
        <OptionGrid options={RADIUS} onPick={(v) => finalize({ travelRadius: v as VibePlanInput["travelRadius"] })} />
      </StepShell>
    );

  return <PlanResult plan={plan} onRestart={() => { setStep(0); setPlan(null); }} onShuffle={() => setPlan(buildVibePlan(input as VibePlanInput))} />;
}

function PlanResult({
  plan,
  onRestart,
  onShuffle,
}: {
  plan: VibePlan | null;
  onRestart: () => void;
  onShuffle: () => void;
}) {
  const router = useRouter();
  if (!plan || plan.stops.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="font-[var(--font-display)] text-2xl italic">Nothing quite fits yet</p>
        <p className="text-sm text-[var(--color-ink-soft)]">
          Try a longer duration or a wider travel radius. The demo catalogue is small.
        </p>
        <button onClick={onRestart} className="rounded-full bg-[var(--color-ink)] px-6 py-3 text-[var(--color-paper)]">
          Start a new plan
        </button>
      </div>
    );
  }

  const totalHrs = Math.floor(plan.totalMinutes / 60);
  const totalMin = plan.totalMinutes % 60;

  return (
    <div className="min-h-dvh bg-[var(--color-paper)] px-5 pb-32 pt-8 animate-fade">
      <div className="flex items-center justify-between">
        <button onClick={() => router.push("/")} className="p-2 -ml-2" aria-label="Close the plan and go home">
          <X size={20} />
        </button>
      </div>
      <h1 className="mt-4 font-[var(--font-display)] text-3xl italic">Your SeoulVibe</h1>

      <ol className="mt-8 space-y-6 border-l border-[var(--color-line)] pl-5">
        {plan.stops.map((stop, i) => {
          const item = stop.item;
          const title = item.kind === "place" ? item.nameEn : item.titleEn;
          const time = new Date(stop.arriveAt).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          });
          return (
            <li key={item.id} className="relative">
              <span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full bg-[var(--color-vibe)]" />
              <p className="text-xs font-semibold text-[var(--color-ink-faint)]">{time}</p>
              <p className="font-[var(--font-display)] text-lg">{title}</p>
              <div className="mt-1 flex gap-3 text-xs text-[var(--color-ink-soft)]">
                <span>{stop.estimatedCost === 0 ? "FREE" : formatWon(stop.estimatedCost)}</span>
                {i > 0 && <span>{stop.travelMinutesFromPrev} min walk</span>}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 rounded-2xl border border-[var(--color-line)] bg-white/60 p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--color-ink-faint)]">Total</span>
          <span className="font-[var(--font-display)] text-xl">{formatWon(plan.totalCost)}</span>
        </div>
        <div className="mt-2 flex justify-between text-xs text-[var(--color-ink-faint)]">
          <span>Walking: {plan.totalWalkKm} km</span>
          <span>
            Total time: {totalHrs}h {totalMin.toString().padStart(2, "0")}m
          </span>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 mx-auto max-w-[560px] border-t border-[var(--color-line)] bg-[var(--color-paper)]/95 p-4 backdrop-blur">
        <div className="grid grid-cols-4 gap-2">
          <button className="flex flex-col items-center gap-1 rounded-xl bg-[var(--color-ink)] py-3 text-[var(--color-paper)]">
            <Play size={16} />
            <span className="text-[11px]">Start</span>
          </button>
          <button className="flex flex-col items-center gap-1 rounded-xl border border-[var(--color-line)] py-3">
            <Bookmark size={16} />
            <span className="text-[11px]">Save</span>
          </button>
          <button onClick={onShuffle} className="flex flex-col items-center gap-1 rounded-xl border border-[var(--color-line)] py-3">
            <Shuffle size={16} />
            <span className="text-[11px]">Shuffle</span>
          </button>
          <button className="flex flex-col items-center gap-1 rounded-xl border border-[var(--color-line)] py-3">
            <Share2 size={16} />
            <span className="text-[11px]">Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  return (
    <Suspense fallback={null}>
      <PlannerFlow />
    </Suspense>
  );
}
