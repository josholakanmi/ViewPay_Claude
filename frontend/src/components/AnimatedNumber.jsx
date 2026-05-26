import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

/**
 * Animated number counter — counts from 0 to `value` on mount/visible.
 * Use `prefix`/`suffix` for currency & symbols.
 */
export default function AnimatedNumber({
    value,
    prefix = "",
    suffix = "",
    duration = 1.6,
    decimals = 0,
    className = "",
    format,
    "data-testid": testId,
}) {
    const mv = useMotionValue(0);
    // useRef so the formatter is stable across renders without retriggering the effect.
    const formatRef = useRef(format);
    formatRef.current = format;
    const optsRef = useRef({ prefix, suffix, decimals });
    optsRef.current = { prefix, suffix, decimals };

    const formatNumber = (latest) => {
        if (formatRef.current) return formatRef.current(latest);
        const { prefix: p, suffix: s, decimals: d } = optsRef.current;
        return (
            p +
            Number(latest)
                .toFixed(d)
                .replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
            s
        );
    };

    const display = useTransform(mv, formatNumber);
    const [text, setText] = useState(() => formatNumber(0));

    useEffect(() => {
        const controls = animate(mv, value, {
            duration,
            ease: [0.16, 1, 0.3, 1],
        });
        const unsub = display.on("change", (v) => setText(v));
        return () => {
            controls.stop();
            unsub();
        };
    }, [value, duration, mv, display]);

    return (
        <motion.span data-testid={testId} className={className}>
            {text}
        </motion.span>
    );
}
