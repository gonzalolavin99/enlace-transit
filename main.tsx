import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { stops, routes, lines, time } from "./network.ts";
import "./style.css";
function points(path: string[]) {
  return path
    .flatMap((s, i) => {
      const prev = path[i - 1];
      if (prev === "Museum" && s === "Park")
        return [[215, 22], [510, 22], stops[s]];
      if (prev === "Park" && s === "Museum")
        return [[510, 22], [215, 22], stops[s]];
      return [stops[s]];
    })
    .map((p) => p.join(","))
    .join(" ");
}
function App() {
  const [from, start] = useState("Harbor"),
    [to, end] = useState("Pier"),
    [when, setTime] = useState("08:10"),
    [field, setField] = useState("from");
  const [h, m] = when.split(":").map(Number),
    at = h * 60 + m;
  const choices = when ? routes(from, to, at) : [],
    best = choices[0];
  const station = (label: string, value: string, set: (s: string) => void) => (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {Object.keys(stops)
          .sort()
          .map((s) => (
            <option key={s}>{s}</option>
          ))}
      </select>
    </label>
  );
  function pick(s: string) {
    if (field === "from") {
      start(s);
      setField("to");
    } else {
      end(s);
      setField("from");
    }
  }
  return (
    <main>
      <header>
        <b>⇄ &nbsp;enlace</b>
        <span>METRO GUIDE &nbsp; / &nbsp; 01</span>
      </header>
      <h1>Plan a journey</h1>
      <div className="controls">
        {station("From", from, start)}
        <button
          aria-label="Swap"
          onClick={() => {
            start(to);
            end(from);
          }}
        >
          ⇄
        </button>
        {station("To", to, end)}
        <label>
          Leave at
          <input
            type="time"
            value={when}
            onChange={(e) => setTime(e.target.value)}
          />
        </label>
      </div>
      <div className="grid">
        <article>
          <section>
            <strong>Network map</strong>
            <span>
              Pick {field === "from" ? "origin" : "destination"} on map
            </span>
          </section>
          <svg viewBox="0 0 620 396" aria-label="Transit map">
            {lines.map((l) => (
              <polyline
                key={l.id}
                points={points(l.path)}
                stroke={l.color}
                opacity={best ? 0.22 : 1}
              />
            ))}
            {best?.map((l) => (
              <polyline
                key={l.line}
                points={points(l.path)}
                stroke={lines.find((x) => x.id === l.line)!.color}
              />
            ))}
            {Object.entries(stops).map(([name, [x, y]]) => (
              <g
                role="button"
                aria-label={name}
                tabIndex={0}
                key={name}
                onClick={() => pick(name)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") pick(name);
                }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={name === from || name === to ? 11 : 6}
                  fill={name === from || name === to ? "#f8cf45" : "white"}
                />
                <text textAnchor="middle" x={x} y={y + 30}>
                  {name}
                </text>
              </g>
            ))}
          </svg>
          <div className="legend">
            {lines.map((l) => (
              <div key={l.id}>
                <i style={{ background: l.color }}>{l.id}</i>
                {l.name} · {l.headway} min
              </div>
            ))}
          </div>
        </article>
        <aside>
          <span>EARLIEST ARRIVAL</span>
          {best ? (
            <>
              <h2>{time(best.at(-1)!.arrive)}</h2>
              <p>
                {best.at(-1)!.arrive - at} min total ·{" "}
                {best.length === 1 ? "Direct" : "1 transfer"}
              </p>
              {best.map((l, i) => (
                <div className="leg" key={l.line}>
                  <small>
                    {i ? "Transfer" : "Wait"} ·{" "}
                    {l.depart - (i ? best[i - 1].arrive : at)} min
                  </small>
                  <h3>
                    <i
                      style={{
                        background: lines.find((x) => x.id === l.line)!.color,
                      }}
                    >
                      {l.line}
                    </i>
                    {l.from} → {l.to}
                  </h3>
                  <div>
                    {time(l.depart)} – {time(l.arrive)} · {l.path.length - 1}{" "}
                    stops
                  </div>
                </div>
              ))}
              {choices.length > 1 && (
                <details>
                  <summary>Other routes ({choices.length - 1})</summary>
                  {choices.slice(1).map((p, i) => (
                    <p key={i}>
                      {p.map((l) => l.line + " " + l.from).join(" → ")} ·{" "}
                      {time(p.at(-1)!.arrive)}
                    </p>
                  ))}
                </details>
              )}
            </>
          ) : (
            <h3>
              {from === to
                ? "Choose two different stations."
                : "No service at this time. Try 08:00."}
            </h3>
          )}
        </aside>
      </div>
      <footer>
        Fictional weekday service · Departures from 05:00 to midnight · Allow 4
        min to transfer · +1 means next day
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
