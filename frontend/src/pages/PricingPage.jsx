import { Sparkles } from "lucide-react";
import ModeSwitch from "../components/ModeSwitch";
import CityTime from "../components/CityTime";
import PricingCard from "../components/sections/PricingCard";
import { useMode } from "../contexts/ModeContext";

const CREATOR_PLANS = [
    {
        id: "free",
        name: "Creator Free",
        price: "₦0",
        priceSub: "always free to join",
        bullets: [
            "Access all live campaigns",
            "Submit unlimited videos",
            "Naira payouts to any Nigerian bank",
            "Basic earnings dashboard",
            "WhatsApp creator community",
        ],
        cta: "Sign Up Free",
        popular: false,
    },
    {
        id: "pro",
        name: "Creator Pro",
        price: "₦2,500",
        priceSub: "per month",
        bullets: [
            "Everything in Free",
            "Early access to high-CPM campaigns",
            "Advanced earnings analytics",
            "AI campaign recommendations",
            "Creator Certified badge",
            "Priority payout processing",
        ],
        cta: "Go Pro",
        popular: true,
    },
    {
        id: "ambassador",
        name: "Creator Ambassador",
        price: "Invite",
        priceSub: "top-tier only",
        bullets: [
            "Everything in Pro",
            "Exclusive elite campaigns",
            "Dedicated campaign manager",
            "Priority brand intros",
            "Quarterly retainer option",
        ],
        cta: "Apply",
        popular: false,
    },
];

const BRAND_PLANS = [
    {
        id: "starter",
        name: "Starter",
        price: "₦50K",
        priceSub: "min. campaign budget",
        bullets: [
            "Self-serve campaign builder",
            "Verified view reports",
            "Up to 25 creators",
            "Basic analytics dashboard",
            "Standard CPM tiers",
        ],
        cta: "Launch Starter",
        popular: false,
    },
    {
        id: "growth",
        name: "Growth",
        price: "15%",
        priceSub: "platform fee on spend",
        bullets: [
            "Everything in Starter",
            "Unlimited creators per campaign",
            "Bot detection & fraud guard",
            "Creator discovery tools",
            "Real-time analytics dashboard",
            "Webhook / API access",
        ],
        cta: "Launch Growth",
        popular: true,
    },
    {
        id: "enterprise",
        name: "Enterprise",
        price: "Custom",
        priceSub: "for large brands & agencies",
        bullets: [
            "Everything in Growth",
            "Dedicated account manager",
            "Custom CPM negotiation",
            "Multi-campaign reporting",
            "SLA & compliance support",
            "On-site briefings",
        ],
        cta: "Talk to Sales",
        popular: false,
    },
];

// Per-card transition stagger — built once per index value, not per render.
const cardTransition = (i) => ({ duration: 0.6, delay: i * 0.1 });

function PricingHeader({ isBrand }) {
    return (
        <>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-app">
                    <Sparkles className="h-3.5 w-3.5 text-accent-app" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-app">
                        Pricing · {isBrand ? "For Brands" : "For Creators"}
                    </span>
                </div>
                <CityTime />
            </div>

            <div className="text-center max-w-3xl mx-auto">
                <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-app text-balance">
                    {isBrand ? "From pilot to enterprise — " : "Start free. "}
                    <em className="not-italic font-display text-accent-app text-glow-accent">
                        {isBrand ? "transparent costs." : "scale as you grow."}
                    </em>
                </h1>
                <p className="mt-5 text-app-2 leading-relaxed">
                    {isBrand
                        ? "Performance-only pricing. You only pay for verified views. No setup fees, no retainers, no agency markup."
                        : "Creators pay nothing to join. Earn from every campaign you post — directly to your Nigerian bank."}
                </p>
                <div className="mt-8 flex justify-center">
                    <ModeSwitch size="md" />
                </div>
            </div>
        </>
    );
}

export default function PricingPage() {
    const { isBrand } = useMode();
    const plans = isBrand ? BRAND_PLANS : CREATOR_PLANS;

    return (
        <div data-testid="pricing-page" className="pt-32 md:pt-40 pb-20">
            <section className="mx-auto max-w-7xl px-6 md:px-10">
                <PricingHeader isBrand={isBrand} />

                <div className="mt-14 grid md:grid-cols-3 gap-5 md:gap-6 items-stretch">
                    {plans.map((p, i) => (
                        <PricingCard
                            key={p.id}
                            plan={p}
                            index={i}
                            total={plans.length}
                            transition={cardTransition(i)}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
}
