# Company Portal

Company Portal is a full-stack employee and administration system for tracking employee profiles, projects, feedback, approvals, and Excel reports.

The application is in [`company project/`](company%20project/) and uses Flask, SQLAlchemy, and JWT authentication for the API, with React and Recharts for the user interface.

## Features

- Employee signup and login
- Employee profile management
- Project creation and status tracking
- Feedback collection and ratings
- Admin review and approval workflow
- Company-wide project dashboard
- Individual and company Excel reports
- Server-sent events for real-time approval updates

## Quick start

### 1. Start the backend

```bash
cd "company project/backend"
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

The API runs at `http://localhost:5000`.

### 2. Start the frontend

In a separate terminal:

```bash
cd "company project/frontend"
npm install
npm start
```

The application opens at `http://localhost:3000`.

## Configuration

Create `company project/backend/.env` if you need to override the defaults:

```dotenv
JWT_SECRET_KEY=replace-with-a-long-random-secret
ADMIN_INVITE_CODE=replace-with-a-private-admin-code
```

The default admin invite code is intended only for local development. SQLite is used by default and database files are not committed.

## Admin signup

Admin registration requires the configured `ADMIN_INVITE_CODE`. Set a private value in the backend `.env` before creating an admin account.

## Project layout

```text
company project/
├── backend/
│   ├── app.py
│   ├── excel_exporter.py
│   ├── requirements.txt
│   └── tests and utility scripts
└── frontend/
    ├── public/
    ├── src/
    └── package.json
```