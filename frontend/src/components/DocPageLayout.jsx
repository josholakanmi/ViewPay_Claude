import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

/* Shared layout for all documentation / legal pages.
   Props:
   - category: string shown above the title ("Resources" | "Legal")
   - title: page title
   - subtitle: short description
   - lastUpdated: optional date string (shown on legal pages)
   - sections: [{ id, label }] — drives the sticky ToC
   - children: content
*/
export default function DocPageLayout({ category, title, subtitle, lastUpdated, sections, children }) {
    const [activeSection, setActiveSection] = useState(sections?.[0]?.id ?? "");
    const contentRef = useRef(null);

    // Highlight active ToC item on scroll
    useEffect(() => {
        if (!sections?.length) return;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActiveSection(entry.target.id);
                });
            },
            { rootMargin: "-20% 0px -70% 0px" }
        );
        sections.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [sections]);

    return (
        <div className="min-h-screen bg-app">
            {/* ── Hero banner ── */}
            <div className="relative pt-32 pb-16 overflow-hidden bg-app-2 border-b border-app">
                <div
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-[120px] opacity-20 pointer-events-none"
                    style={{ background: "var(--brand-accent)" }}
                />
                <div className="relative mx-auto max-w-7xl px-6 md:px-10">
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-1.5 mb-5">
                        <Link to="/" className="font-mono text-[10px] uppercase tracking-[0.25em] text-app-3 hover:text-app transition-colors">
                            Home
                        </Link>
                        <ChevronRight className="h-3 w-3 text-app-3" />
                        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-app">
                            {category}
                        </span>
                    </div>
                    <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-app text-balance">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-4 text-app-2 text-base md:text-lg leading-relaxed max-w-2xl">
                            {subtitle}
                        </p>
                    )}
                    {lastUpdated && (
                        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-app-3">
                            Last updated: {lastUpdated}
                        </p>
                    )}
                </div>
            </div>

            {/* ── Body: sticky ToC + scrollable content ── */}
            <div className="mx-auto max-w-7xl px-6 md:px-10 py-14 lg:py-20">
                <div className="lg:grid lg:grid-cols-12 lg:gap-14">
                    {/* ToC — sticky on desktop */}
                    {sections?.length > 0 && (
                        <aside className="hidden lg:block lg:col-span-3">
                            <div className="sticky top-28">
                                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-app-3 mb-4">
                                    On this page
                                </p>
                                <nav className="space-y-1">
                                    {sections.map(({ id, label }) => (
                                        <a
                                            key={id}
                                            href={`#${id}`}
                                            className={`block py-1.5 pl-3 text-sm border-l-2 transition-all ${
                                                activeSection === id
                                                    ? "border-accent-app text-app font-semibold"
                                                    : "border-transparent text-app-3 hover:text-app hover:border-app-strong"
                                            }`}
                                        >
                                            {label}
                                        </a>
                                    ))}
                                </nav>
                            </div>
                        </aside>
                    )}

                    {/* Content */}
                    <div
                        ref={contentRef}
                        className={sections?.length ? "lg:col-span-9" : "lg:col-span-12"}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* Reusable section heading anchor */
export function DocSection({ id, title, children, className = "" }) {
    return (
        <section id={id} className={`mb-12 scroll-mt-28 ${className}`}>
            <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-app mb-5 pb-3 border-b border-app">
                {title}
            </h2>
            <div className="space-y-4 text-app-2 leading-relaxed">
                {children}
            </div>
        </section>
    );
}

/* Sub-heading within a section */
export function DocH3({ children }) {
    return (
        <h3 className="font-heading text-lg font-bold text-app mt-7 mb-2">{children}</h3>
    );
}

/* Highlighted info box */
export function DocCallout({ accent = false, children }) {
    return (
        <div
            className={`rounded-2xl border p-4 my-4 text-sm leading-relaxed ${
                accent
                    ? "bg-accent-app/8 border-accent-app/20 text-app"
                    : "bg-app-2/30 border-app text-app-2"
            }`}
        >
            {children}
        </div>
    );
}
