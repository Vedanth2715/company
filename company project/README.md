# Company Portal

A full-stack employee and administration portal with project tracking, feedback, approvals, dashboards, and Excel exports.

## Quick start

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

The API listens on `http://localhost:5000`.

### Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm start
```

The UI opens at `http://localhost:3000`.

## Environment

Create `backend/.env` with private values:

```dotenv
JWT_SECRET_KEY=replace-with-a-long-random-secret
ADMIN_INVITE_CODE=replace-with-a-private-admin-code
```

The backend uses SQLite by default. Database and build artifacts are generated locally and excluded from Git.

## Main capabilities

- Employee profile and project management
- Feedback ratings and project notes
- Admin employee review and approval
- Real-time approval updates
- Company and employee dashboards
- Excel report downloads

## Structure

```text
backend/
  app.py              Flask application and API routes
  excel_exporter.py   Excel report generation
  requirements.txt    Python dependencies
frontend/
  src/                React application source
  public/             Static public assets
  package.json        Frontend dependencies and scripts
```
