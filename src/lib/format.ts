export function formatNowHeader(now: Date) {
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
  const time = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${weekday} · ${time}`;
}

export function formatWon(n: number) {
  return `₩${n.toLocaleString("en-US")}`;
}
