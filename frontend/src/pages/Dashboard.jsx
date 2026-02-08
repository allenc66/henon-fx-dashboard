import Controls from "../components/Controls.jsx"
import ExchangeChart from "../components/ExchangeChart.jsx";
import ExchangeGrid from "../components/ExchangeGrid.jsx";
import { useExchangeRates } from "../hooks/useExchangeRates.js";
import { useEffect, useState, useRef, useMemo } from "react";

const LS_UI_KEY = "fx_ui_v1"; 

function loadUI() {
  try {
    const raw = localStorage.getItem(LS_UI_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveUI(next) {
  try {
    localStorage.setItem(LS_UI_KEY, JSON.stringify(next));
  } catch {}
}

export default function Dashboard() {
  const {
    currencyOptions,
    symbolOptions,
    presets,
    base,
    setBase,
    symbols,
    setSymbols,
    preset,
    setPreset,
    range,
    data,
    error,
    loading,
  } = useExchangeRates();

  const savedUI = loadUI();

  const didInitUIRef = useRef(false);

  useEffect(() => {
    if (didInitUIRef.current) return;
    if (!savedUI) return;

    didInitUIRef.current = true;

    if (savedUI.base) setBase(savedUI.base);
    if (Array.isArray(savedUI.symbols)) setSymbols(savedUI.symbols);
    if (savedUI.preset) setPreset(savedUI.preset);
  }, [savedUI, setBase, setSymbols, setPreset]);


  const [showRaw, setShowRaw] = useState(savedUI?.showRaw ?? false);

  const [chartSymbols, setChartSymbols] = useState(savedUI?.chartSymbols ?? []);

  const didInitChartSymbolsRef = useRef(false);

  const rows = data?.rows ?? [];

  const apiSymbols = useMemo(() => {
      return data?.symbols ?? symbols;
    }, [
      (data?.symbols ?? []).join(","),  // stable signature
      (symbols ?? []).join(","),
    ]);

   // Persist UI settings
  useEffect(() => {
    saveUI({ showRaw, chartSymbols, base, symbols, preset });
  }, [showRaw, chartSymbols, base, symbols, preset]);

  useEffect(() => {
    // If chartSymbols is empty (or invalid), default to "all available series"
    setChartSymbols((prev) => {
      const valid = prev.filter((s) => apiSymbols.includes(s));
      // Only auto-select all once (first load)
      if (!didInitChartSymbolsRef.current) {
        didInitChartSymbolsRef.current = true;
        return apiSymbols; // default to all on first load
      }

      // After first load, allow empty (don’t force all)
      return valid;
    });
  }, [apiSymbols]);


  return (
    <div className="appShell">
      {/* 1. Header */}
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">FX Dashboard</h1>
        </div>

        {rows.length > 0 && (
          <div className="badgeRow">
            <span className="badge"><b>Base:</b> {data?.base ?? base}</span>
            <span className="badge"><b>Quotes:</b> {apiSymbols.join(", ")}</span>
            <span className="badge"><b>Data sets:</b> {rows.length}</span>
          </div>
        )}
      </div>

      {/* 2. Controls */}
      <Controls
        currencyOptions={currencyOptions}
        symbolOptions={symbolOptions}
        presets={presets}
        base={base}
        setBase={setBase}
        symbols={symbols}
        setSymbols={setSymbols}
        preset={preset}
        setPreset={setPreset}
        range={range}
      />

      {/* 3. Show raw toggle */}
      {!loading && !error && (
        <label
          className="badge"
          style={{
            display: "inline-flex",
            gap: 8,
            alignItems: "center",
            cursor: "pointer",
            marginBottom: 12,
          }}
        >
          <input
            id="showRaw"
            type="checkbox"
            checked={showRaw}
            onChange={(e) => setShowRaw(e.target.checked)}
          />
          Show raw data (debug)
        </label>
      )}

      {/* 4. Debug panel */}
      {showRaw && (
        <pre
          className="card cardPad"
          style={{ maxHeight: 280, overflow: "auto", marginBottom: 16 }}
        >
          {JSON.stringify(rows.slice(0, 50), null, 2)}
        </pre>
      )}

      {/* 5. Chart */}
      <ExchangeChart rows={rows} symbols={apiSymbols} />

      {/* 6. Table */}
      <ExchangeGrid rows={rows} symbols={symbols} base={base} />
    </div>
    
  );
}
