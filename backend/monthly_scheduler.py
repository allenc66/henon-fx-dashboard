import os
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger

def start_scheduler(app, job_func):
    """
    Starts APScheduler exactly once (avoid double scheduling in Flask debug reloader).
    """
    # When Flask debug is ON, Werkzeug spawns a reloader process.
    # Only start scheduler in the "main" process.
    if app.debug and os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        return None

    scheduler = BackgroundScheduler(timezone="US/Eastern")

    scheduler.add_job(
        func=job_func,
        trigger=CronTrigger(day=1, hour=0, minute=5),  # 00:05 Eastern time on 1st of each month
        id="monthly_fx_backfill",
        replace_existing=True,
        max_instances=1,
        coalesce=True,
        misfire_grace_time=3600,  # 1 hour grace if app was down
    )

    scheduler.start()
    return scheduler
