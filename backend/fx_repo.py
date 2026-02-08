from datetime import datetime, timezone
from db import db, FxRate

def load_rows(base: str, symbols: list[str], start_date: str, end_date: str) -> list[dict]:
    results = (FxRate.query
               .filter(FxRate.base == base)
               .filter(FxRate.quote.in_(symbols))
               .filter(FxRate.date >= start_date)
               .filter(FxRate.date <= end_date)
               .all())

    by_date: dict[str, dict] = {}
    for r in results:
        d = r.date
        if d not in by_date:
            by_date[d] = {"date": d}
        by_date[d][r.quote] = float(r.rate)

    return [by_date[d] for d in sorted(by_date.keys())]

def upsert_rates(base: str, rates_by_date: dict):
    now = datetime.now(timezone.utc)
    for d, quotes_map in rates_by_date.items():
        for quote, rate_value in quotes_map.items():
            quote = quote.upper()
            row = FxRate.query.filter_by(date=d, base=base, quote=quote).first()
            if row:
                row.rate = rate_value
                row.fetched_at = now
            else:
                db.session.add(FxRate(date=d, base=base, quote=quote, rate=rate_value, fetched_at=now))
    db.session.commit()
