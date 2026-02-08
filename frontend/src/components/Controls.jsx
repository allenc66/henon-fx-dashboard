export default function Controls({
  currencyOptions = [],
  symbolOptions = [],
  presets = [],
  base,
  setBase,
  symbols = [],
  setSymbols,
  preset,
  setPreset,
  range = { start: "", end: "" },
}) {

  return (
      <div className="card cardPad" style={{ marginBottom: 12 }}> 
        <div className="cardHeader"> 
          <div>
            <div className="cardTitle">Filters</div> 
            <div className="cardDesc">Pick a base currency, quote currencies, and a date range.</div> 
          </div>
          <div className="badgeRow"> 
            <span className="badge">Range: {range.start} → {range.end}</span> 
            <span className="badge">Quotes: {symbols.length}</span> 
          </div>
        </div>

        <div className="controlsRow"> 
          {/* Base */}
          <div className="field"> 
            <div className="label">Base</div> 
            <select className="select" value={base} onChange={(e) => setBase(e.target.value)}> 
              {currencyOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Symbols */}
          <div className="field" style={{ minWidth: 260 }}> 
            <div className="label">Quotes</div> 
            <select
              className="select selectMultiple" 
              multiple
              value={symbols}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions).map((o) => o.value);
                setSymbols(selected);
              }}
            >
              {symbolOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <div className="helper"> 
              Tip: Hold <b>Ctrl</b> (Windows) or <b>⌘</b> (Mac) to pick multiple. Use <b>Shift</b> for a range.
            </div>
          </div>

          {/* Range */}
          <div className="field" style={{ minWidth: 260 }}> 
            <div className="label">Range</div> 
            <div className="pillsRow"> 
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreset(p)}
                  className={`pill ${preset === p ? "pillActive" : ""}`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="helper">{range.start} → {range.end}</div> 
          </div>
        </div>
      </div>
  );
}

