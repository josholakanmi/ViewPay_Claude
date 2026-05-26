import Marquee from "react-fast-marquee";

const PARTNERS = [
    "Paystack",
    "GTBank",
    "Kuda",
    "MTN",
    "Glo",
    "Airtel",
    "Jumia",
    "Konga",
    "Flutterwave",
    "Access",
    "Zenith",
    "OPay",
];

const STREAM = [
    ...PARTNERS.map((p) => ({ key: `a-${p}`, label: p })),
    ...PARTNERS.map((p) => ({ key: `b-${p}`, label: p })),
];

export default function PartnerMarquee({ title = "Trusted by 100+ Nigerian brands & creators" }) {
    return (
        <section
            data-testid="partner-marquee"
            className="py-16 md:py-20 border-y border-app marquee-mask"
        >
            <div className="mx-auto max-w-7xl px-6 md:px-10 mb-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-app-3">
                    {title}
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3">
                    [ 012 partners — and counting ]
                </span>
            </div>
            <Marquee gradient={false} speed={48} pauseOnHover>
                {STREAM.map((item) => (
                    <div
                        key={item.key}
                        className="flex items-center gap-10 mx-9 group"
                    >
                        <span className="font-heading text-3xl md:text-4xl font-extrabold tracking-tight text-app-2 opacity-40 group-hover:opacity-100 group-hover:text-accent-app transition-all">
                            {item.label}
                        </span>
                        <span className="text-accent-app text-2xl">✦</span>
                    </div>
                ))}
            </Marquee>
        </section>
    );
}
