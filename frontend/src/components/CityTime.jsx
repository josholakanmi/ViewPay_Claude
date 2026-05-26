import { useEffect, useState } from "react";

/**
 * Aigocy-style city + 24-hour timezone indicator (e.g. "LOS 16:24:08").
 * Lagos/Africa-Lagos timezone. Updates every second.
 */
export default function CityTime({ city = "LOS", tz = "Africa/Lagos", className = "" }) {
    const [time, setTime] = useState(() => formatNow(tz));

    useEffect(() => {
        const i = setInterval(() => setTime(formatNow(tz)), 1000);
        return () => clearInterval(i);
    }, [tz]);

    return (
        <span
            data-testid="city-time"
            className={`font-mono text-[10px] uppercase tracking-[0.25em] text-app-3 ${className}`}
        >
            {city} {time}
        </span>
    );
}

function formatNow(tz) {
    try {
        return new Date().toLocaleTimeString("en-GB", {
            hour12: false,
            timeZone: tz,
        });
    } catch {
        return new Date().toLocaleTimeString("en-GB", { hour12: false });
    }
}
