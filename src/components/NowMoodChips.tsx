"use client";

import { useRouter } from "next/navigation";
import MoodChips from "./MoodChips";

export default function NowMoodChips() {
  const router = useRouter();
  return <MoodChips onSelect={(slug) => router.push(`/planner?mood=${slug}`)} />;
}
