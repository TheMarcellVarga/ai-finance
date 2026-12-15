"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cities, createGlobe } from "./clock-globe";

const clocks = cities.map(city => new Intl.DateTimeFormat("en-GB", {
  timeZone: city.zone, hour: "2-digit", minute: "2-digit", second: "2-digit",
}));

function Dial({ time }: { time: string }) {
  const [hour, minute, second] = time.split(":").map(Number);
  return (
    <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor">
      <circle cx="18" cy="18" r="16.5" opacity=".45" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 30} 18 18)`} d="M18 3v2" opacity=".55" />
      ))}
      {time && <>
        <path strokeWidth="1.7" strokeLinecap="round" transform={`rotate(${hour * 30 + minute * .5} 18 18)`} d="M18 18v-7" />
        <path strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${minute * 6} 18 18)`} d="M18 18V7" />
        <path stroke="var(--mint)" transform={`rotate(${second * 6} 18 18)`} d="M18 21V5" />
        <circle cx="18" cy="18" r="1" fill="currentColor" />
      </>}
    </svg>
  );
}

export function WorldClock({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(3);
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const times = clocks.map(clock => now ? clock.format(now) : "");

  return (
    <section className="world">
      <div className="frame world-view">
        {children}
        <ClockGlobe active={active} time={times[active]} />
      </div>
      <div className="clock-strip">
        <div className="frame" role="group" aria-label="Local time by city. Select a city to focus the globe.">
          {cities.map((city, i) => (
            <button key={city.zone} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
              <Dial time={times[i]} />
              <span>{city.name}<time>{times[i] || "––:––:––"}</time></span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClockGlobe({ active, time }: { active: number; time?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const focus = useRef<HTMLDivElement>(null);
  const globe = useRef<ReturnType<typeof createGlobe>>(undefined);
  useEffect(() => {
    globe.current = createGlobe(canvas.current!, focus.current);
    return () => globe.current?.dispose();
  }, []);
  useEffect(() => { globe.current?.select(active); }, [active]);

  return (
    <div className="planet" aria-hidden="true">
      <canvas ref={canvas} />
      {time !== undefined && (
        <div className="pin" ref={focus}>
          <span>{cities[active].name}</span>
          <span>{time.slice(0, 5)}</span>
        </div>
      )}
    </div>
  );
}
