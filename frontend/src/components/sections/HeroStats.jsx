import AnimatedNumber from "../AnimatedNumber";

/**
 * The Hero's stat strip — pure presentational, takes the array of stats
 * and a section label. Kept tiny so `AigocyHero` stays focused on layout.
 */
export default function HeroStats({ stats, sectionLabel }) {
    return (
        <div className="mt-16 md:mt-24 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {stats.map((s, i) => (
                <div
                    key={s.id}
                    data-testid={`hero-stat-${s.id}`}
                    className="group relative rounded-3xl bg-surface border border-app p-5 md:p-7 hover:border-app-strong transition-all overflow-hidden"
                >
                    <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent-app">
                            {String(i + 1).padStart(2, "0")} / 0{stats.length}
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-app-3">
                            {sectionLabel}
                        </span>
                    </div>
                    <div className="font-heading text-4xl md:text-5xl font-extrabold text-app tracking-tighter tabular-nums">
                        <AnimatedNumber
                            value={s.value}
                            prefix={s.prefix || ""}
                            suffix={s.suffix || ""}
                        />
                    </div>
                    <div className="mt-3 text-sm text-app-2 leading-tight">
                        {s.label}
                    </div>
                    <div
                        className="absolute inset-x-6 -bottom-px h-px opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{
                            background:
                                "linear-gradient(90deg, transparent, var(--brand-accent), transparent)",
                        }}
                    />
                </div>
            ))}
        </div>
    );
}
