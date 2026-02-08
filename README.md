# Henon – FX Dashboard

## Author
**Allen Chen**  

This project is a full-stack foreign exchange dashboard built as a take-home assignment for Henon.

## Architecture
- **Frontend:** React (Vite)
- **Backend:** Python (Flask)
- **API:** Frankfurter FX API
- **Database:** SQLite (local cache)
- **Scheduler:** APScheduler

## Key Features
- Fetches FX rates from the Frankfurter API
- Renders the fetched data in a chart (Chart.js) and a table (AG-Grid)
- User settings persist upon Refresh
- Supports displaying one or multiple currencies based on user selection
- Caches exchange rates in SQLite to avoid redundant API calls
- Monthly scheduled job that backfills previous month's FX data
- Manual trigger endpoint (`/api/debug/run-monthly-backfill`) for demo/testing of scheduled jobs
- Business-day coverage validation
- Clean separation of concerns (routes, services, repository, scheduler)

## How to Run
Run the application using two terminals.

### Backend Setup (Terminal 1)
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

### Frontend Setup (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
### Run Info
- Ensure the frontend is configured to call the backend at port 5001.
- Backend runs at: http://127.0.0.1:5001  
- Frontend runs at: http://localhost:5173