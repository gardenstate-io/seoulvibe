import { ReactNode } from "react";

export default function HorizontalSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="py-4">
      <div className="mb-3 flex items-center justify-between px-5">
        <h2 className="font-[var(--font-display)] text-[19px] italic text-[var(--color-ink)]">
          {title}
        </h2>
        {action}
      </div>
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">{children}</div>
    </section>
  );
}
