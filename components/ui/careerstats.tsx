import type { WikiFact } from "@/lib/wikipedia";

interface CareerStatsProps {
  stats: WikiFact[];
  label?: string;
}

/** The career record from the Wikipedia infobox, as a compact tile grid. */
export default function CareerStats({
  stats,
  label = "Career statistics",
}: CareerStatsProps) {
  return (
    <section className="rounded-2xl border p-6">
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </h2>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
        {stats.map((stat) => (
          <div key={stat.label} className="min-w-0">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {stat.label}
            </dt>
            <dd className="mt-1 text-sm font-bold leading-tight tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
