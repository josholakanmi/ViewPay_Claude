import { Link } from "react-router-dom";

const COLS = [
    {
        title: "Product",
        links: [
            { id: "home", label: "Home", to: "/" },
            { id: "pricing", label: "Pricing", to: "/pricing" },
            { id: "contact", label: "Contact", to: "/contact" },
        ],
    },
    {
        title: "Company",
        links: [
            { id: "about", label: "About", to: "/about" },
            { id: "yosh", label: "Yosh Digitals", to: "/about" },
            { id: "press", label: "Press", to: "/contact" },
        ],
    },
    {
        title: "Resources",
        links: [
            { id: "creator-guide", label: "Creator Guide",             to: "/resources/creator-guide" },
            { id: "brand-guide",   label: "Brand Guide",               to: "/resources/brand-guide" },
            { id: "method",        label: "Verification Methodology",   to: "/resources/verification" },
        ],
    },
    {
        title: "Legal",
        links: [
            { id: "terms",   label: "Terms of Service", to: "/legal/terms" },
            { id: "privacy", label: "Privacy Policy",   to: "/legal/privacy" },
            { id: "refund",  label: "Refund Policy",    to: "/legal/refund" },
        ],
    },
];

export default function FooterLinks() {
    return (
        <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-7">
            {COLS.map((c) => (
                <div key={c.title}>
                    <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-app mb-4">
                        {c.title}
                    </div>
                    <ul className="space-y-2.5">
                        {c.links.map((l) => (
                            <li key={l.id}>
                                <Link
                                    to={l.to}
                                    className="text-sm text-app-2 hover:text-app transition-colors"
                                >
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
