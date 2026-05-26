import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const FADE_UP_INITIAL = { opacity: 0, y: 20 };
const FADE_UP_SHOWN = { opacity: 1, y: 0 };
const VIEWPORT_ONCE = { once: true };

const VALUES = [
    {
        id: "creators-first",
        title: "Creators first, always",
        body: "We built the payment infrastructure before the marketing website. Creator payouts are not an afterthought — they are the product.",
    },
    {
        id: "transparency",
        title: "Radical transparency",
        body: "Every view count is audited. Every naira earned is explained. We publish our verification methodology openly — trust is non-negotiable.",
    },
    {
        id: "local-global",
        title: "Built local, scaled global",
        body: "Nigerian-first in every decision: Naira payments, Nigerian banks, local brand relationships, Pidgin onboarding. Then West Africa, then the world.",
    },
    {
        id: "performance",
        title: "Performance or nothing",
        body: "We don't charge for impressions. We don't charge for potential. We charge only when real views happen. Brands pay for results. Creators earn for results.",
    },
];

export default function AboutValues() {
    return (
        <section className="mt-20 md:mt-28 mx-auto max-w-7xl px-6 md:px-10">
            <div className="flex items-end justify-between mb-8">
                <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                        What we stand for
                    </span>
                    <h2 className="mt-2 font-heading text-3xl md:text-4xl lg:text-5xl font-extrabold text-app tracking-tighter">
                        Our values.
                    </h2>
                </div>
                <span className="hidden md:inline font-mono text-xs uppercase tracking-[0.25em] text-app-3">
                    [ 04 principles ]
                </span>
            </div>
            <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                {VALUES.map((v, i) => (
                    <motion.div
                        key={v.id}
                        initial={FADE_UP_INITIAL}
                        whileInView={FADE_UP_SHOWN}
                        viewport={VIEWPORT_ONCE}
                        transition={{ delay: i * 0.07 }}
                        data-testid={`value-${i}`}
                        className="rounded-3xl bg-surface border border-app p-7 hover:border-app-strong transition-all"
                    >
                        <div className="flex items-baseline justify-between mb-2">
                            <span className="font-mono text-xs text-app-3 tabular-nums">
                                {String(i + 1).padStart(2, "0")} / 04
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-app-3" />
                        </div>
                        <h3 className="font-heading text-xl md:text-2xl font-bold text-app tracking-tight">
                            {v.title}
                        </h3>
                        <p className="mt-3 text-app-2 leading-relaxed text-sm">
                            {v.body}
                        </p>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
