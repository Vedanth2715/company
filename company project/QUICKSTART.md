# Quick Start Guide

## Prerequisites
- Python 3.8+
- Node.js 14+ and npm
- Git (optional)

## One-Command Setup (Windows PowerShell)

### Option 1: Manual Setup

#### Step 1: Start Backend
```powershell
cd backend
pip install -r requirements.txt
python app.py
```
Wait for: `Running on http://127.0.0.1:5000`

#### Step 2: Start Frontend (in a new terminal)
```powershell
cd frontend
npm install
npm start
```
Browser will open at `http://localhost:3000`

### Option 2: Run Both Servers

Create a file called `run_project.ps1` in the project root:

```powershell
# Start backend in background
Start-Process python -ArgumentList "backend/app.py" -NoNewWindow

# Start frontend
cd frontend
npm install
npm start
```

Then run: `powershell -ExecutionPolicy Bypass -File run_project.ps1`

## Test Credentials

### Admin Login
- Email: `admin@test.com`
- Password: `password123`
- Select: Admin during signup

### Employee Login
- Email: `employee@test.com`
- Password: `password123`
- Select: Employee during signup

## First Steps

1. **Start both servers** (see above)
2. **Sign up** as Employee or Admin
3. **Employee Users**:
   - Complete your profile
   - Add a project
   - Submit feedback
4. **Admin Users**:
   - View employees in "Employees" tab
   - Click "View Details" to see details
   - Approve/Reject submissions
   - Check "Company Dashboard" for analytics
   - Download reports as Excel

## Common Tasks

### Create a Project
1. Login as employee
2. Go to "Projects" tab
3. Fill in project details
4. Click "Add Project"

### Review Employee
1. Login as admin
2. Click "View Details" on employee
3. Review their info, projects, feedback
4. Click "Approve" or "Reject"

### View Company Stats
1. Login as admin
2. Click "Company Dashboard" tab
3. See overview and visualizations
4. Click "Download Dashboard Report" for Excel

### Export Reports
- **Individual**: View employee → "Download Report"
- **Company-wide**: Company Dashboard tab → "Download Dashboard Report"

## Database Reset

If you want to start fresh:
1. Stop both servers
2. Delete `backend/company.db`
3. Restart backend server
4. All data will be reset

## Ports

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`

If ports are already in use:
- Backend: Edit `app.run(port=5001)` in `app.py`
- Frontend: Set `PORT=3001` before running `npm start`

## Troubleshooting

### "Port 3000 already in use"
```powershell
# Kill the process
Get-Process node | Stop-Process -Force
# Or set new port
$env:PORT=3001; npm start
```

### "Port 5000 already in use"
```powershell
# Kill the process
Get-Process python | Stop-Process -Force
# Or change port in app.py: app.run(port=5001)
```

### "No module named 'flask'"
```powershell
cd backend
pip install -r requirements.txt
```

### "npm install fails"
```powershell
cd frontend
rm -r node_modules package-lock.json
npm install
```

## Project Structure

```
company project/
├── backend/
│   ├── app.py              # Main API
│   ├── excel_exporter.py   # Export to Excel
│   ├── requirements.txt    # Python packages
│   └── .env                # Config
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── api.js
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── EmployeePortal.js
│   │   │   └── AdminPortal.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## Next Steps

1. Customize company colors/logo
2. Add real employee data
3. Configure email notifications
4. Add more dashboard visualizations
5. Deploy to production server

Enjoy!
