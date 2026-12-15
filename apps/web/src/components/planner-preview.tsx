"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const controls = [
  { label: "Starting balance", key: "start", min: 0, max: 50000, step: 500 },
  { label: "Monthly contribution", key: "monthly", min: 0, max: 2000, step: 25 },
  { label: "Time horizon", key: "years", min: 1, max: 20, step: 1 },
] as const;
const example = { start: 12500, monthly: 650, years: 10 };
const goal = 100000;

export function PlannerPreview() {
  const [values, setValues] = useState(example);
  const { start, monthly, years } = values;
  const total = start + monthly * 12 * years;
  const scale = Math.max(goal, total) * 1.15;
  const gap = total - goal;
  return (
    <section id="planner" className="preview">
      <div className="frame home-section">
        <div>
          <h2>What would it take<br />to save <em>$100,000?</em></h2>
          <p>Try a contribution-only scenario. These example inputs stay in this tab.</p>
          <div className="sliders">
            {controls.map(({ label, key, min, max, step }) => {
              const value = values[key];
              const display = key === "years" ? `${value} ${value === 1 ? "year" : "years"}` : money.format(value);
              return (
                <label key={key}>
                  {label}<span>{display}</span>
                  <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
                    aria-valuetext={display} onChange={event => setValues({ ...values, [key]: event.target.valueAsNumber })} />
                </label>
              );
            })}
          </div>
        </div>
        <div className="illustration">
          <div className="chart-title">
            <h3>Balance after {years} {years === 1 ? "year" : "years"}</h3>
            <button type="button" onClick={() => setValues(example)}><RotateCcw size={14} /> Reset</button>
          </div>
          <output aria-live="polite">
            <strong>{money.format(total)}</strong>
            <span>{gap ? `${money.format(Math.abs(gap))} ${gap < 0 ? "below" : "above"} target` : "At target"}</span>
          </output>
          <div className="bars" aria-hidden="true">
            {Array.from({ length: years + 1 }, (_, year) => (
              <span key={year} style={{ height: (start + monthly * year * 12) / scale * 100 + "%" }} />
            ))}
            <div style={{ bottom: goal / scale * 100 + "%" }}><span>$100k</span></div>
          </div>
          <div className="axis"><span>Today</span><span>Year {years}</span></div>
          <p>Illustration in USD with monthly deposits, 0% annual return, no fees and no inflation adjustment. This is not a forecast or financial advice.</p>
        </div>
      </div>
    </section>
  );
}
