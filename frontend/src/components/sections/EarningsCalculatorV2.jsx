import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calculator, Banknote, Info } from "lucide-react";
import AnimatedNumber from "../AnimatedNumber";
import { CPM_TIERS, NAIRA_RATE } from "../../lib/format";
import { useMode } from "../../contexts/ModeContext";
import TierSelector from "./TierSelector";
import ViewsSlider from "./ViewsSlider";
import EarningsBreakdown from "./EarningsBreakdown";

const T_CARD = { duration: 0.7, ease: [0.16, 1, 0.3, 1] };
const CARD_HIDDEN = { opacity: 0, y: 30 };
const CARD_SHOWN = { opacity: 1, y: 0 };
const CARD_VIEWPORT = { once: true, margin: "-100px" };

const COPY = {
    creator: {
        titlePrefix: "See your Naira before you",
        titleAccent: "film.",
        intro:
            "Pick the tier brands are paying. Slide your expected views. We do the math — at today's rate of ₦1,368/$1.",
        resultLabel: "Your estimated earnings",
        footer:
            "85% of CPM goes to creator · Paid to any Nigerian bank within 48 hrs.",
    },
    brand: {
        titlePrefix: "Project your campaign",
        titleAccent: "budget.",
        intro:
            "Pick a CPM tier and target views. Get your total spend and creator payout pool — instantly.",
        resultLabel: "Total campaign budget",
        footer:
            "15% platform fee, 85% creator payout pool · escrow held.",
    },
};

function CalculatorCard({ earnings, usd, copy, tierIdx, setTierIdx, views, setViews }) {
    return (
        <motion.div
            initial={CARD_HIDDEN}
            whileInView={CARD_SHOWN}
            viewport={CARD_VIEWPORT}
            transition={T_CARD}
            className="relative glass-strong rounded-[2rem] p-6 md:p-10 border border-app accent-glow"
            data-testid="calculator-widget"
        >
            <div className="text-center pb-8 border-b border-app">
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-app-3 mb-3">
                    {copy.resultLabel}
                </div>
                <div className="font-heading text-5xl md:text-7xl font-extrabold text-app tracking-tighter tabular-nums">
                    <AnimatedNumber
                        value={earnings}
                        prefix="₦"
                        duration={0.7}
                        data-testid="calculator-earnings-display"
                    />
                </div>
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-app-2 border border-app">
                    <Banknote className="h-3.5 w-3.5 text-accent-app" />
                    <span className="font-mono text-xs text-accent-app">
                        ≈ ${usd.toFixed(2)} USD
                    </span>
                </div>
            </div>

            <div className="mt-8">
                <TierSelector value={tierIdx} onChange={setTierIdx} />
            </div>
            <div className="mt-8">
                <ViewsSlider value={views} onChange={setViews} />
            </div>

            <div className="mt-6 flex items-start gap-2 text-xs text-app-3 leading-relaxed">
                <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <p>
                    Rate: $1 = ₦{NAIRA_RATE.toLocaleString()} · {copy.footer}
                </p>
            </div>
        </motion.div>
    );
}

export default function EarningsCalculatorV2() {
    const { isBrand } = useMode();
    const [tierIdx, setTierIdx] = useState(1);
    const [views, setViews] = useState(100_000);

    const tier = CPM_TIERS[tierIdx];
    const earnings = useMemo(
        () => (tier.value * views * 0.85) / 1000,
        [tier, views]
    );
    const usd = earnings / NAIRA_RATE;
    const copy = isBrand ? COPY.brand : COPY.creator;

    return (
        <section
            id="calculator"
            data-testid="earnings-calculator-v2"
            className="relative py-24 md:py-32 overflow-hidden"
        >
            <div className="absolute inset-0 -z-10">
                <div
                    className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-[140px] opacity-25"
                    style={{ background: "var(--brand-primary)" }}
                />
            </div>

            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    <div className="lg:col-span-5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-app-2 border border-app mb-6">
                            <Calculator className="h-3.5 w-3.5 text-accent-app" />
                            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent-app">
                                Live Calculator
                            </span>
                        </div>
                        <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                            {copy.titlePrefix}{" "}
                            <em className="not-italic font-display text-accent-app">
                                {copy.titleAccent}
                            </em>
                        </h2>
                        <p className="mt-5 text-app-2 text-base md:text-lg leading-relaxed max-w-md">
                            {copy.intro}
                        </p>
                        <EarningsBreakdown tierValue={tier.value} />
                    </div>

                    <div className="lg:col-span-7">
                        <CalculatorCard
                            earnings={earnings}
                            usd={usd}
                            copy={copy}
                            tierIdx={tierIdx}
                            setTierIdx={setTierIdx}
                            views={views}
                            setViews={setViews}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
