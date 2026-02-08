from datetime import datetime, timedelta, date as date_type
from typing import Iterable
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

def _parse_yyyy_mm_dd(d: str) -> date_type:
    return datetime.strptime(d, "%Y-%m-%d").date()

def business_days_inclusive(start_date: str, end_date: str) -> list[str]:
    """
    Returns all business days (Mon-Fri) as YYYY-MM-DD strings, inclusive.
    """
    start = _parse_yyyy_mm_dd(start_date)
    end = _parse_yyyy_mm_dd(end_date)

    days = []
    cur = start
    while cur <= end:
        if cur.weekday() < 5:  # Mon=0 ... Fri=4
            days.append(cur.isoformat())
        cur += timedelta(days=1)
    return days

def rows_cover_business_days(rows: list[dict], symbols: list[str], start_date: str, end_date: str) -> bool:
    """
    rows format: [{"date": "YYYY-MM-DD", "USD": 0.74, "EUR": 0.68}, ...]
    Coverage rule:
      - For every business day in [start_date, end_date],
        there must be a row with that date AND all requested symbols present.
    """
    if not rows:
        return False

    required_dates = set(business_days_inclusive(start_date, end_date))

    # Map date -> row
    row_by_date = {r.get("date"): r for r in rows if "date" in r}

    # Every required business day must exist and contain all symbols
    for d in required_dates:
        r = row_by_date.get(d)
        if not r:
            return False
        for s in symbols:
            if s not in r:
                return False

    return True

class FxRate(db.Model):
    __tablename__ = "fx_rates"

    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.String(10), nullable=False)   # YYYY-MM-DD
    base = db.Column(db.String(3), nullable=False)    # CAD
    quote = db.Column(db.String(3), nullable=False)   # USD
    rate = db.Column(db.Numeric(18, 8), nullable=False)
    fetched_at = db.Column(db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        db.UniqueConstraint("date", "base", "quote", name="uq_fx_rates_date_base_quote"),
        db.Index("ix_fx_rates_base_quote_date", "base", "quote", "date"),
    )

