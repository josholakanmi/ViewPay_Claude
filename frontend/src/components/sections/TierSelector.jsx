import { CPM_TIERS } from "../../lib/format";

export default function TierSelector({ value, onChange }) {
    return (
        <div>
            <div className="flex items-center justify-between mb-3">
                <label className="font-mono text-[11px] uppercase tracking-[0.25em] text-app-2">
                    Campaign tier — CPM (₦/1K views)
                </label>
                <span className="font-mono text-xs text-accent-app">
                    ₦{CPM_TIERS[value].value.toLocaleString()}/K
                </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
                {CPM_TIERS.map((t, i) => {
                    const active = i === value;
                    return (
                        <button
                            key={t.label}
                            data-testid={`tier-${t.label.toLowerCase()}`}
                            onClick={() => onChange(i)}
                            className={`relative px-2 py-3 rounded-2xl text-xs md:text-sm font-bold transition-all ${
                                active
                                    ? "bg-accent-app text-on-accent shadow-[0_8px_24px_-8px_var(--shimmer-1)]"
                                    : "bg-surface text-app border border-app hover:border-app-strong"
                            }`}
                        >
                            <div className="font-mono text-[9px] uppercase tracking-wider opacity-70">
                                {t.label}
                            </div>
                            <div className="mt-1 font-heading">
                                ₦{(t.value / 1000).toFixed(1)}K
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
