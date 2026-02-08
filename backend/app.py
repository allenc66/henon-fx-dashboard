from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import date, timedelta
from db import db, rows_cover_business_days
from fx_repo import load_rows, upsert_rates
from frankfurter import fetch_rates
from monthly_scheduler import start_scheduler
from jobs import backfill_previous_month

def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///fx_cache.db"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)

    with app.app_context():
        db.create_all()

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})

    @app.get("/api/exchange-rates")
    def exchange_rates():
        base = request.args.get("base", "CAD").upper()
        symbols_str = request.args.get("symbols", "USD,EUR").upper()
        symbols = [s.strip() for s in symbols_str.split(",") if s.strip()]

        start_date = request.args.get("start_date")
        end_date = request.args.get("end_date")

        today = date.today()
        if not end_date:
            end_date = today.isoformat()
        if not start_date:
            start_date = (today - timedelta(days=30)).isoformat()

        # try DB
        rows = load_rows(base, symbols, start_date, end_date)
        if rows_cover_business_days(rows, symbols, start_date, end_date):
            return jsonify({
                "base": base,
                "start_date": start_date,
                "end_date": end_date,
                "symbols": symbols,
                "rows": rows
            })

        # fetch + persist
        try:
            data = fetch_rates(base, symbols, start_date, end_date)
        except Exception as e:
            return jsonify({"error": "Failed to fetch data from Frankfurter", "details": str(e)}), 502

        upsert_rates(base, data.get("rates", {}))
        rows = load_rows(base, symbols, start_date, end_date)

        return jsonify({
            "base": base,
            "start_date": start_date,
            "end_date": end_date,
            "symbols": symbols,
            "rows": rows
        })
    
    @app.route("/api/debug/run-monthly-backfill", methods=["GET", "POST"])
    def run_backfill_now():
        run_job_with_app_context(app)
        return jsonify({
            "ok": True,
            "message": "Monthly backfill job executed"
            })

    return app

app = create_app()

def run_job_with_app_context(app):
    with app.app_context():
        backfill_previous_month()

scheduler = start_scheduler(app, job_func=lambda: run_job_with_app_context(app))

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
