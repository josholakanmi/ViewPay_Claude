export default function ViewsSlider({ value, onChange }) {
    return (
        <div>
            <div className="flex items-center justify-between mb-3">
                <label className="font-mono text-[11px] uppercase tracking-[0.25em] text-app-2">
                    Target video views
                </label>
                <span
                    data-testid="views-value"
                    className="font-heading font-bold text-app text-lg tabular-nums"
                >
                    {value.toLocaleString()}
                </span>
            </div>
            <input
                type="range"
                min={5_000}
                max={1_000_000}
                step={5_000}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="vp-slider"
                data-testid="views-slider"
                aria-label="Video views"
            />
            <div className="mt-2 flex justify-between font-mono text-[10px] text-app-3 uppercase tracking-wider">
                <span>5K</span>
                <span>250K</span>
                <span>500K</span>
                <span>1M</span>
            </div>
        </div>
    );
}
