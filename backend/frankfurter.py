import requests

FRANKFURTER_BASE_URL = "https://api.frankfurter.dev/v1"

def fetch_rates(base: str, symbols: list[str], start_date: str, end_date: str) -> dict:
    url = f"{FRANKFURTER_BASE_URL}/{start_date}..{end_date}"
    params = {"from": base, "to": ",".join(symbols)}
    resp = requests.get(url, params=params, timeout=10)
    resp.raise_for_status()
    return resp.json()
