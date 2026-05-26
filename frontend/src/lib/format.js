// Shared utility: format Naira with thousand separators
export const formatNaira = (n) => {
    if (!isFinite(n)) return "₦0";
    return "₦" + Math.round(n).toLocaleString("en-NG");
};

export const formatCompact = (n) => {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(n >= 10_000 ? 0 : 1) + "K";
    return String(n);
};

export const NAIRA_RATE = 1368; // ₦ per $1

export const CPM_TIERS = [
    { label: "Starter", value: 684 },
    { label: "Standard", value: 2052 },
    { label: "Premium", value: 4104 },
    { label: "Elite", value: 6840 },
];

export const VIEW_PRESETS = [10_000, 50_000, 100_000, 500_000];
