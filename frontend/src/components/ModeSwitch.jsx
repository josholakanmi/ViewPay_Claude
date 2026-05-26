import { motion } from "framer-motion";
import { Sparkles, Briefcase } from "lucide-react";
import { useMode } from "../contexts/ModeContext";

const HIDE = { opacity: 0, scale: 0.8 };
const SHOW = { opacity: 1, scale: 1 };
const SPRING = { type: "spring", stiffness: 380, damping: 30 };

/**
 * Two-position pill toggle for switching between creator & brand experiences.
 * The active half slides; the icons + labels indicate mode.
 */
export default function ModeSwitch({ size = "md", className = "" }) {
    const { mode, setMode } = useMode();

    const sizes = {
        sm: { pad: "p-1", btn: "px-3 py-1.5 text-[11px]", icon: "h-3 w-3" },
        md: { pad: "p-1.5", btn: "px-4 py-2 text-xs", icon: "h-3.5 w-3.5" },
        lg: { pad: "p-2", btn: "px-6 py-3 text-sm", icon: "h-4 w-4" },
    }[size];

    const items = [
        { id: "creator", label: "I'm a Creator", Icon: Sparkles },
        { id: "brand", label: "I'm a Brand", Icon: Briefcase },
    ];

    return (
        <div
            data-testid="mode-switch"
            className={`relative inline-flex items-center rounded-full glass border border-app ${sizes.pad} ${className}`}
        >
            {items.map((it) => {
                const active = mode === it.id;
                const Icon = it.Icon;
                return (
                    <button
                        key={it.id}
                        type="button"
                        onClick={() => setMode(it.id)}
                        data-testid={`mode-switch-${it.id}`}
                        aria-pressed={active}
                        className={`relative z-10 inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-[0.18em] transition-colors ${sizes.btn} ${
                            active ? "text-on-accent" : "text-app-2 hover:text-app"
                        }`}
                    >
                        {active && (
                            <motion.span
                                layoutId="mode-switch-pill"
                                transition={SPRING}
                                initial={HIDE}
                                animate={SHOW}
                                className="absolute inset-0 -z-10 rounded-full bg-accent-app"
                            />
                        )}
                        <Icon className={sizes.icon} />
                        <span className="whitespace-nowrap">{it.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
