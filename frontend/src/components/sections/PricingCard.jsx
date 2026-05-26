import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const FADE_UP_INITIAL = { opacity: 0, y: 30 };
const FADE_UP_SHOWN = { opacity: 1, y: 0 };
const VIEWPORT_ONCE = { once: true };

/**
 * Single pricing-tier card. Pure presentational.
 */
export default function PricingCard({ plan, index, total, transition }) {
    const popular = plan.popular;
    return (
        <motion.div
            initial={FADE_UP_INITIAL}
            whileInView={FADE_UP_SHOWN}
            viewport={VIEWPORT_ONCE}
            transition={transition}
            data-testid={`plan-${plan.id}`}
            className={`relative rounded-[2rem] p-7 md:p-8 border transition-all hover:-translate-y-2 ${
                popular
                    ? "bg-app-2 border-app-strong accent-glow md:scale-[1.04]"
                    : "bg-surface border-app hover:border-app-strong"
            }`}
        >
            {popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-app text-on-accent text-[10px] font-bold uppercase tracking-[0.2em]">
                    <Sparkles className="h-3 w-3" />
                    Most Popular
                </div>
            )}

            <div className="flex items-baseline justify-between mb-4">
                <h3 className="font-heading text-lg font-bold text-app">{plan.name}</h3>
                <span className="font-mono text-xs text-app-3 tabular-nums">
                    0{index + 1} / 0{total}
                </span>
            </div>
            <div className="flex items-baseline gap-2">
                <div
                    className={`font-heading text-5xl md:text-6xl font-extrabold tracking-tighter ${
                        popular ? "text-accent-app" : "text-app"
                    }`}
                >
                    {plan.price}
                </div>
                <div className="text-sm text-app-3">{plan.priceSub}</div>
            </div>

            <ul className="mt-7 space-y-3">
                {plan.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-app-2">
                        <Check className="h-4 w-4 mt-0.5 shrink-0 text-accent-app" />
                        <span>{b}</span>
                    </li>
                ))}
            </ul>

            <Link
                to="/contact"
                data-testid={`plan-${plan.id}-cta`}
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 px-5 py-3.5 rounded-full font-bold text-sm transition-all hover:scale-[1.02] ${
                    popular
                        ? "bg-accent-app text-on-accent hover:bg-accent-app-hover"
                        : "bg-app-2 text-app border border-app hover:border-app-strong"
                }`}
            >
                {plan.cta}
                <ArrowUpRight className="h-4 w-4" />
            </Link>
        </motion.div>
    );
}
