from datetime import date
from frankfurter import fetch_rates
from fx_repo import upsert_rates

def previous_month_range(today: date | None = None) -> tuple[str, str]:
    if today is None:
        today = date.today()

    first_of_this_month = today.replace(day=1)
    last_of_prev_month = first_of_this_month.fromordinal(first_of_this_month.toordinal() - 1)
    first_of_prev_month = last_of_prev_month.replace(day=1)

    return first_of_prev_month.isoformat(), last_of_prev_month.isoformat()

def backfill_previous_month():
    """
    Monthly job: fetch last month's FX data and store to SQLite cache.
    Demo scope: pre-warm CAD->USD/EUR.
    """
    start_date, end_date = previous_month_range()

    pairs = [
        ("CAD", ["USD", "EUR"]),
        # more options liek:
        # ("USD", ["CAD", "EUR"]),
        # ("EUR", ["USD", "CAD"]),
    ]

    for base, symbols in pairs:
        data = fetch_rates(base=base, symbols=symbols, start_date=start_date, end_date=end_date)
        upsert_rates(base, data.get("rates", {}))

    print(f"[scheduler] Backfilled {start_date}..{end_date} for {len(pairs)} base(s)")
