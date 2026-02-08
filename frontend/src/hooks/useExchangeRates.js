import { useEffect, useMemo, useState, useRef} from "react";
import { fetchExchangeRates } from "../services/api";

const CURRENCIES = ["CAD", "USD", "EUR"];
const PRESETS = ["1M", "6M", "1Y", "2Y"];
const LS_KEY = "fx_controls_v1"; 

function loadControls() { 
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveControls(next) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(next));
  } catch {}
}


function formatISO(d) {
    return d.toISOString().slice(0, 10);
}

function addDays(dateObj, days) {
    const d = new Date(dateObj);
    d.setDate(d.getDate() + days);
    return d;
}

function calcRange(preset) {
    const end = new Date();
    let start = end;

    if (preset === "1M") start = addDays(end, -30);
    if (preset === "6M") start = addDays(end, -182);
    if (preset === "1Y") start = addDays(end, -365);
    if (preset === "2Y") start = addDays(end, -730);

    return { start: formatISO(start), end: formatISO(end) };

}

export function useExchangeRates() {
    // const [base, setBase] = useState("CAD");
    // const [symbols, setSymbols] = useState(["USD", "EUR"]);
    // const [preset, setPreset] = useState("1M");

    const saved = loadControls();

    const [base, setBase] = useState(saved?.base ?? "CAD");
    const [symbols, setSymbols] = useState(saved?.symbols ?? ["USD", "EUR"]);
    const [preset, setPreset] = useState(saved?.preset ?? "1M"); 

    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const range = useMemo(() => calcRange(preset), [preset]);

    // options shown in the Symbols dropdown (available choices)
    const symbolOptions = useMemo(
        () => CURRENCIES.filter((c) => c !== base),
        [base]
    );

    // selected symbols, but guaranteed not to include base (used for fetching)
    const sanitizedSymbols = useMemo(
        () => symbols.filter((s) => s !== base),
        [symbols, base]
    );

    const reqIdRef = useRef(0);

    useEffect(() => {
        saveControls({ base, symbols, preset });
    }, [base, symbols, preset]);

    //keep symbols valid(never include base)
    useEffect(() => {
        setSymbols((prev) => prev.filter((s) => s !== base));
    }, [base]);

    useEffect(() => {
        async function run() {
            if (!sanitizedSymbols.length) {
                setData(null);
                return;
            }

            const reqId = ++reqIdRef.current; // mark this request as the latest

            setLoading(true);
            setError("");

            try {
                const json = await fetchExchangeRates({
                    base, 
                    symbols: sanitizedSymbols.join(","),
                    start_date: range.start,
                    end_date: range.end,
                });
                if (reqId !== reqIdRef.current) return; // ignore stale response
                setData(json);
            } catch (e) {
                if (reqId !== reqIdRef.current) return; // ignore stale error
                setError(e?.message || "Request failed");
                setData(null);
                } finally {
                if (reqId !== reqIdRef.current) return;
                setLoading(false);
            }
        }

        run();
    }, [base, sanitizedSymbols, range.start, range.end]);

    return {
        // constants
        currencyOptions: CURRENCIES,
        presets: PRESETS,

        // control state
        base, 
        setBase,
        symbols,
        setSymbols,
        preset, 
        setPreset,

        // derived
        range,
        symbolOptions,

        //data state
        data, 
        error,
        loading,
    };
}
