import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const SERVICES = [
    {
        id: "01",
        title: "AI-Verified Views",
        body: "Every view is audited through our multi-layer bot detection. You only pay for humans, never bot farms.",
        bullets: ["TikTok / IG / YT / X APIs", "VPN + bot filtering", "Real-time dashboards"],
    },
    {
        id: "02",
        title: "Creator Activation",
        body: "Hundreds of Nigerian creators respond to one brief — no DMs, no negotiations, no agency markup.",
        bullets: ["Niche-matched roster", "Pidgin & English creators", "Diaspora opt-in"],
    },
    {
        id: "03",
        title: "Pay-Per-View Escrow",
        body: "Budget held in escrow. Released proportionally as views verify. Stop. Pause. Refund — anytime.",
        bullets: ["Paystack-secured", "CPM you control", "Refund unspent budget"],
    },
    {
        id: "04",
        title: "Performance Reporting",
        body: "Verified CPM, audience demographics, creator scorecards. Plug-in to your CRM via webhook.",
        bullets: ["CSV + API exports", "Webhook events", "Slack / Email digests"],
    },
];

export default function BrandServices() {
    return (
        <section data-testid="brand-services" className="relative py-24 md:py-32">
            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="grid lg:grid-cols-12 gap-8 items-end mb-12">
                    <div className="lg:col-span-7">
                        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                            Services
                        </span>
                        <h2 className="mt-3 font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                            End-to-end{" "}
                            <em className="not-italic font-display text-accent-app">
                                creator activation
                            </em>{" "}
                            for brands.
                        </h2>
                    </div>
                    <div className="lg:col-span-5">
                        <p className="text-app-2 leading-relaxed">
                            We turn ambiguous campaign ideas into measurable
                            Nigerian-creator UGC — combining roster, brief
                            ops, verification, and reporting in one stack.
                        </p>
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                    {SERVICES.map((s, i) => (
                        <motion.div
                            key={s.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.6, delay: i * 0.08 }}
                            data-testid={`brand-service-${s.id}`}
                            className="group relative rounded-3xl bg-surface border border-app p-6 md:p-7 hover:border-app-strong hover:-translate-y-2 transition-all duration-500"
                        >
                            <div className="flex items-baseline justify-between mb-6">
                                <h3 className="font-heading text-xl md:text-2xl font-bold text-app tracking-tight">
                                    {s.title}
                                </h3>
                                <span className="font-mono text-xs text-app-3 tabular-nums">
                                    ({s.id})
                                </span>
                            </div>
                            <p className="text-sm text-app-2 leading-relaxed">
                                {s.body}
                            </p>
                            <ul className="mt-5 pt-5 border-t border-app space-y-2">
                                {s.bullets.map((b) => (
                                    <li
                                        key={b}
                                        className="flex items-center gap-2 text-xs text-app-2 group-hover:text-accent-app transition-colors"
                                    >
                                        <span className="h-1 w-1 rounded-full bg-accent-app" />
                                        {b}
                                    </li>
                                ))}
                            </ul>
                            <ArrowUpRight className="absolute top-6 right-6 h-4 w-4 text-app-3 opacity-0 group-hover:opacity-100 group-hover:text-accent-app group-hover:rotate-45 transition-all" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
