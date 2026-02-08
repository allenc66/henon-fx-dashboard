import { useEffect, useMemo, useState, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const PALETTE = [
  "#4f46e5", // indigo
  "#22c55e", // green
  "#0ea5e9", // sky
  "#f97316", // orange
  "#ec4899", // pink
  "#14b8a6", // teal
  "#a855f7", // purple
];

function colorForSymbol(symbol, index) {
  return PALETTE[index % PALETTE.length];
}

export default function ExchangeChart({ rows = [], symbols = [], selectedSymbols }) {
  // If empty => show all symbols by default
  const [selected, setSelected] = useState([]);
  const didInitRef = useRef(false); 

  // Keep selected valid when "symbols" changes (e.g., base changes)
  useEffect(() => {
    setSelected((prev) => {
      const valid = prev.filter((s) => symbols.includes(s));

      if (!didInitRef.current) {
        didInitRef.current = true;
        return [...symbols]; // default: show all
      }

      return valid; // keep user's intent (including empty)
    });
  }, [symbols]);

  const onToggle = (sym) => {
    setSelected((prev) => (prev.includes(sym) ? prev.filter((x) => x !== sym) : [...prev, sym]));
  };

  const onSelectAll = () => setSelected([...symbols]); // explicit all
  const onClear = () => setSelected([]);

   // Chart uses selected (and selected can be empty => chart empty)
  const plotSymbols = selected;

  const hasChartData = rows.length > 0 && plotSymbols.length > 0;

  // X-axis labels: dates
  const labels = useMemo(() => rows.map((r) => r.date), [rows]);

  const datasets = useMemo(
    () =>
      plotSymbols.map((sym, idx) => {
        const color = colorForSymbol(sym, idx);

        return {
          label: sym,
          data: rows.map((r) => r[sym] ?? null),
          borderColor: color,
          backgroundColor: color,
          tension: 0.25,
          pointRadius: 0,
          borderWidth: 2,
        };
      }),
    [plotSymbols, rows]
  );

  const data = useMemo(() => ({ labels, datasets }), [labels, datasets]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "top" },
        tooltip: { mode: "index", intersect: false },
      },
      scales: {
        x: { ticks: { maxTicksLimit: 10 } },
        y: { beginAtZero: false },
      },
    }),
    []
  );

  return (
    <div className="card cardPad"> {/* CHANGED */}
      <div className="cardHeader"> {/* NEW */}
        <div>
          <div className="cardTitle">Exchange Rates</div> {/* NEW */}
          <div className="cardDesc">Toggle currencies to show/hide series.</div> {/* NEW */}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn" type="button" onClick={onSelectAll} disabled={!symbols.length}> {/* CHANGED */}
            Select all
          </button>
          <button className="btn" type="button" onClick={onClear} disabled={!symbols.length}> {/* CHANGED */}
            Clear
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 12, boxShadow: "none" }}> {/* CHANGED */}
        <div className="badgeRow" style={{ marginBottom: 10 }}> {/* NEW */}
          <span className="badge">Shown: {plotSymbols.length}</span> {/* NEW */}
          <span className="badge">Total: {symbols.length}</span> {/* NEW */}
        </div>

        <div className="pillsRow"> {/* CHANGED */}
          {symbols.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => onToggle(sym)}
              className={`pill ${selected.includes(sym) ? "pillActive" : ""}`} /* CHANGED */
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        {!hasChartData ? (
          <div className="helper">No chart data.</div> /* CHANGED */
        ) : (
          <div style={{ height: 320 }}>
            <Line data={data} options={options} />
          </div>
        )}
      </div>
    </div>
  );
}
