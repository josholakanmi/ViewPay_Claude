import { motion } from "framer-motion";

const STEPS = [
    {
        id: "01",
        title: "Discover & Scope",
        days: "1-2 DAYS",
        body: "We align on goals, audience, CPM target, and KPIs. You give us the product. We give you a brief blueprint, projected reach, and an opportunity dashboard.",
    },
    {
        id: "02",
        title: "Launch & Activate",
        days: "3-5 DAYS",
        body: "We push the brief to our matched creator roster. You see creators applying, content drafts, and approve before they post. Budget locked in escrow.",
    },
    {
        id: "03",
        title: "Verify & Report",
        days: "ROLLING",
        body: "Views verify daily via platform APIs + bot filters. You see effective CPM, demographic breakdown, and content performance in your dashboard.",
    },
];

export default function BrandProcess() {
    return (
        <section data-testid="brand-process" className="relative py-24 md:py-32 bg-app-2">
            <div className="mx-auto max-w-7xl px-6 md:px-10">
                <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-12">
                    <div>
                        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-app">
                            Process
                        </span>
                        <h2 className="mt-3 font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                            From brief to{" "}
                            <em className="not-italic font-display text-accent-app">
                                first verified view
                            </em>
                        </h2>
                    </div>
                    <span className="font-mono text-xs uppercase tracking-[0.25em] text-app-3">
                        [ Typical timeline: 5–7 days ]
                    </span>
                </div>

                <div className="grid md:grid-cols-3 gap-5">
                    {STEPS.map((s, i) => (
                        <motion.div
                            key={s.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: i * 0.1 }}
                            data-testid={`brand-step-${s.id}`}
                            className="relative rounded-3xl bg-surface border border-app p-7 md:p-8 hover:border-app-strong transition-all"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="font-heading text-2xl md:text-3xl font-bold text-app tracking-tight">
                                    {s.title}
                                </h3>
                                <span className="font-mono text-xs text-app-3 tabular-nums">
                                    {String(i + 1).padStart(2, "0")} / 03
                                </span>
                            </div>
                            <p className="text-app-2 leading-relaxed">{s.body}</p>
                            <div className="mt-6 pt-5 border-t border-app">
                                <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent-app">
                                    {s.days}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
