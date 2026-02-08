// all fetch calls

async function parseJsonSafe(res) {
    try {
        return await res.json();
    } catch {
        return {};
    }
}

export async function fetchExchangeRates ({ base, symbols, start_date, end_date}) {
    const qs = new URLSearchParams({
        base,
        symbols,
        start_date,
        end_date,
    });

    const res = await fetch(`/api/exchange-rates?${qs.toString()}`);
    const json = await parseJsonSafe(res);

    if (!res.ok) {
        const msg = json?.error || `HTTP ${res.status}`;
        throw new Error(msg);
    }
    return json;
}