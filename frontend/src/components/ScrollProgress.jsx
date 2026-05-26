import { useCallback, useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const x = useSpring(scrollYProgress, { stiffness: 200, damping: 30, mass: 0.3 });
    const [hidden, setHidden] = useState(true);

    const handleScroll = useCallback(() => {
        setHidden(window.scrollY < 80);
    }, []);

    useEffect(() => {
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    return (
        <motion.div
            data-testid="scroll-progress"
            className={`fixed top-0 left-0 right-0 z-[60] h-[2px] bg-brand-lime origin-left transition-opacity duration-300 ${
                hidden ? "opacity-0" : "opacity-100"
            }`}
            style={{ scaleX: x }}
        />
    );
}
