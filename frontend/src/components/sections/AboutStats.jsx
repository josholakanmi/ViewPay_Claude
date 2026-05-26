import { motion } from "framer-motion";
import AnimatedNumber from "../AnimatedNumber";

const FADE_UP_INITIAL = { opacity: 0, y: 20 };
const FADE_UP_SHOWN = { opacity: 1, y: 0 };
const VIEWPORT_ONCE = { once: true };

const STATS = [
    {
        id: "nigerians",
        value: 200,
        suffix: "M+",
        label: "Nigerians. One creator economy waiting to happen.",
    },
    {
        id: "tiktok-pay",
        value: 0,
        prefix: "$",
        label: "What TikTok pays Nigerian creators directly.",
    },
    {
        id: "min-wage",
        value: 70,
        prefix: "₦",
        suffix: "K",
        label: "Nigerian minimum wage. One good video matches it.",
    },
];

export default function AboutStats() {
    return (
        <div className="mt-12 grid sm:grid-cols-3 gap-4">
            {STATS.map((s, i) => (
                <motion.div
                    key={s.id}
                    initial={FADE_UP_INITIAL}
                    whileInView={FADE_UP_SHOWN}
                    viewport={VIEWPORT_ONCE}
                    transition={{ delay: i * 0.1 }}
                    data-testid={`about-stat-${i}`}
                    className="rounded-3xl bg-surface border border-app p-7"
                >
                    <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-app-3 mb-3">
                        {String(i + 1).padStart(2, "0")} / 03
                    </div>
                    <div className="font-heading text-5xl md:text-6xl font-extrabold tracking-tighter text-accent-app">
                        <AnimatedNumber
                            value={s.value}
                            prefix={s.prefix || ""}
                            suffix={s.suffix || ""}
                        />
                    </div>
                    <div className="mt-3 text-sm text-app-2 leading-snug">
                        {s.label}
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
