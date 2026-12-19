# Company Portal - Setup & Run Guide

## ✅ System Status

- ✓ Database initialized with all tables
- ✓ 51 employees imported from Excel
- ✓ Admin account created
- ✓ Backend API running on http://localhost:5000
- ✓ Frontend app running on http://localhost:3000 or http://localhost:3001

---

## 🚀 Quick Start

### 1. **Login to Admin Portal**

Open your browser and go to: **http://localhost:3000** (or 3001 if port 3000 is busy)

Click on **Login** and use these credentials:

```
Email: admin@company.com
Password: Admin@123
```

After login, you'll be redirected to the **Admin Portal**.

---

## 👥 Admin Portal - Features

### **Employees Tab**

1. **View Employee List**
   - Displays all 51 employees in a colorful table
   - Shows: Employee ID, Name, Department, Actions

2. **Click "View Details" to:**
   - See employee's projects with completion percentage
   - View employee's feedback and ratings
   - Approve or Reject the employee
   - Download the employee report (Excel)

3. **Import Employees**
   - Use the file upload box at the top
   - Upload an Excel (.xlsx) or CSV file with employee data
   - System will process and add new employees

---

### **Company Dashboard Tab**

1. **Feedback Factors Analysis**
   - Filter by:
     - **From Date** - Start date for feedback period
     - **To Date** - End date for feedback period
     - **Department** - Filter by specific department
   - Click **Apply** to update the chart
   - Click **CSV** to download feedback data as CSV

2. **Company Overview Cards** (displays 4 metrics)
   - Total Employees
   - Total Projects
   - Completed Projects
   - Success Rate %

3. **Download Dashboard Report**
   - Click the button to download company dashboard as Excel
   - Contains overview data and visualizations

---

## 🔧 API Endpoints

### Auth
- `POST /api/auth/login` - Login user
- `POST /api/auth/signup` - Sign up (requires invite code for admin)
- `GET /api/auth/me` - Get current user info

### Admin Endpoints
- `GET /api/admin/employees` - Get all employees
- `GET /api/admin/employee/<id>` - Get employee details with projects/feedback
- `POST /api/admin/approve/<id>` - Approve/reject employee
- `GET /api/admin/dashboard/stats` - Get company dashboard stats
- `GET /api/admin/feedback/factors` - Get feedback analysis (supports filters: start_date, end_date, department)
- `POST /api/admin/import-employees` - Import employees from file

### Export Endpoints
- `GET /export/employee/<id>` - Download employee report (Excel)
- `GET /export/company-dashboard` - Download company dashboard (Excel)

### Employee Endpoints
- `POST /api/employee/profile` - Create/update employee profile
- `GET /api/employee/profile` - Get employee profile
- `POST /api/projects` - Create project
- `GET /api/projects/employee/<id>` - Get employee's projects
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/employee/<id>` - Get employee's feedback

---

## 🎨 UI Features

### Colors & Design
- **Header**: Blue gradient with icons
- **Tables**: Alternating row colors (white/light blue) for readability
- **Buttons**: Color-coded by action:
  - 🔵 Blue: View/Browse
  - 🟢 Green: Approve/Success
  - 🔴 Red: Reject/Cancel
  - 🟠 Orange: Export/Download

### Responsive Sections
- Employee table with department badges
- Detail panel with projects and feedback
- Dashboard with multiple analysis cards
- Filter controls with date pickers

---

## 📊 Sample Employee Data

The system includes 50 pre-loaded employees with:
- Names, Employee IDs (EMP001-EMP050)
- Departments: Development, QA, DevOps, Data Science, HR, Support
- Projects with completion percentages
- Feedback entries with ratings (1-5) and comments

---

## 🐛 Troubleshooting

### "View Details" Not Working
1. Ensure you're logged in as admin (admin@company.com)
2. Check browser console for errors (F12 → Console tab)
3. Verify JWT token is in localStorage
4. Backend should return 200 status for `/api/admin/employee/<id>`

### Table Shows "No employees found"
1. Database may not be initialized. Run:
   ```
   python -c "from app import app, db; app.app_context().push(); db.create_all()"
   ```
2. Employees may not be imported. Import from Excel file via UI

### Port Already in Use
- If port 3000 is busy, React will ask to use port 3001 - say **yes**
- Access frontend at: http://localhost:3001

### Backend Not Responding
1. Check if Flask server is running on port 5000
2. Restart backend: `python app.py` in `backend/` folder

---

## 📝 Database Location

SQLite database file: `backend/company.db`

Tables:
- `user` - User accounts
- `employee` - Employee details
- `project` - Employee projects
- `feedback` - Employee feedback
- `approval` - Approval records

---

## 🔑 Environment Variables

Create a `.env` file in the `backend/` folder:

```
JWT_SECRET_KEY=your-secret-key
ADMIN_INVITE_CODE=INVITE-ADMIN-123
```

(Already configured with defaults)

---

## ✨ Next Steps

1. **Login** → Admin Portal opens
2. **View Employees** → Click any employee to see details
3. **Test Approval** → Approve/Reject employees
4. **Download Reports** → Export employee or company data
5. **Test Filters** → In Company Dashboard, filter feedback by date/department

---

Enjoy the application! 🎉
