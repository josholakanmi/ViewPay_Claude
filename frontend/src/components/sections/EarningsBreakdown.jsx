import { TrendingUp } from "lucide-react";
import { formatNaira } from "../../lib/format";

/**
 * Static breakdown rows shown on the left of the calculator widget.
 */
export default function EarningsBreakdown({ tierValue }) {
    const rows = [10_000, 50_000, 100_000, 500_000].map((v) => ({
        v,
        amt: (tierValue * v * 0.85) / 1000,
    }));

    return (
        <div className="mt-8 space-y-3">
            {rows.map((r) => (
                <div
                    key={r.v}
                    className="flex items-center justify-between px-4 py-3 rounded-2xl bg-surface border border-app"
                >
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-app-2 grid place-items-center">
                            <TrendingUp className="h-4 w-4 text-accent-app" />
                        </div>
                        <div className="font-mono text-sm text-app-2">
                            {r.v.toLocaleString()} views
                        </div>
                    </div>
                    <div className="font-heading font-bold text-app tabular-nums">
                        {formatNaira(r.amt)}
                    </div>
                </div>
            ))}
        </div>
    );
}
