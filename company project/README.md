# Company Portal - Employee & Admin System

A comprehensive two-portal application for managing employees and projects with real-time dashboards and Excel export functionality.

## Project Structure

```
company project/
├── backend/          # Flask API server
│   ├── app.py       # Main Flask application
│   ├── excel_exporter.py  # Excel export utilities
│   ├── requirements.txt
│   └── .env         # Environment variables
└── frontend/        # React application
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Login.js
    │   │   ├── EmployeePortal.js
    │   │   └── AdminPortal.js
    │   ├── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## Features

### Employee Portal
- **Sign Up / Login**: User authentication with JWT tokens
- **Profile Management**: Create and update employee profile
- **Project Management**: Add, update, and track projects with completion percentages
- **Feedback System**: Submit feedback with ratings and types
- **Dashboard**: View personal projects and feedback

### Admin Portal
- **Employee Management**: View all employees and their details
- **Approval System**: Approve or reject employee submissions
- **Individual Dashboards**: Real-time visualizations for each employee
- **Company Dashboard**: 
  - Total employees and projects statistics
  - Project status distribution (Pie chart)
  - Completion rates and success metrics
  - Team overview
- **Excel Export**: 
  - Individual employee reports
  - Company-wide dashboard reports

### Real-Time Visualizations
- Project status distribution (Pie chart)
- Completion rate trends
- Employee performance metrics
- Project progress tracking with progress bars

## Installation & Setup

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create a virtual environment** (optional but recommended):
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask server**:
   ```bash
   python app.py
   ```
   The server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   The application will open on `http://localhost:3000`

## Usage

### Creating Test Accounts

#### Employee Account
1. Click "Sign Up"
2. Enter email: `employee@test.com`
3. Enter password: `password123`
4. Select role: `Employee`
5. Complete profile setup

#### Admin Account
1. Click "Sign Up"
2. Enter email: `admin@test.com`
3. Enter password: `password123`
4. Select role: `Admin`

### Workflow

**For Employees**:
1. Log in with employee credentials
2. Complete profile information
3. Add projects with details and timeline
4. Submit feedback on projects and performance
5. Track project completion

**For Admins**:
1. Log in with admin credentials
2. View all employees in the "Employees" tab
3. Click "View Details" on any employee to see:
   - Employee information
   - All projects and their status
   - Submitted feedback
4. Approve or reject employee submissions
5. View company-wide dashboard in the "Company Dashboard" tab
6. Download reports in Excel format

## Excel Export

### Individual Employee Report
- Contains employee profile
- All projects with status and completion info
- Feedback history with ratings
- Professional formatting

### Company Dashboard Report
- Key metrics (total employees, projects, completion rates)
- Employee directory
- Performance summaries
- Ready for management analysis

## Database

The application uses SQLite by default. The database schema includes:

- **Users**: Authentication and role management
- **Employees**: Employee profiles and details
- **Projects**: Project tracking and progress
- **Feedback**: Performance and project feedback
- **Approvals**: Admin approval records

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Employee
- `POST /api/employee/profile` - Create profile
- `GET /api/employee/profile` - Get profile
- `PUT /api/employee/profile` - Update profile
- `POST /api/projects` - Create project
- `PUT /api/projects/<id>` - Update project
- `GET /api/projects/employee/<id>` - Get employee projects
- `POST /api/feedback` - Create feedback
- `GET /api/feedback/employee/<id>` - Get feedback

### Admin
- `GET /api/admin/employees` - Get all employees
- `GET /api/admin/employee/<id>` - Get employee details
- `POST /api/admin/approve/<id>` - Approve/Reject employee
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/export/employee/<id>` - Export employee report
- `GET /api/export/company-dashboard` - Export company dashboard

## Technologies Used

### Backend
- Flask 2.3.2
- Flask-SQLAlchemy (Database ORM)
- Flask-JWT-Extended (Authentication)
- Flask-CORS (Cross-Origin Support)
- openpyxl (Excel generation)
- pandas (Data manipulation)

### Frontend
- React 18.2.0
- React Router 6.8.0
- Axios (HTTP client)
- Recharts (Data visualization)
- Chart.js (Charts)

## Customization

### Adding New Fields
1. Update the database model in `backend/app.py`
2. Update the API endpoints
3. Update the React forms

### Changing Styling
- Modify `frontend/src/index.css` for global styles
- Component-specific styles are in `<style>` tags within components

### Updating Company Logo
- Place logo in `frontend/public/`
- Update header component to reference it

## Troubleshooting

### CORS Errors
- Ensure Flask is running on `http://localhost:5000`
- Check that CORS is enabled in Flask (`Flask-CORS` already imported)

### Database Issues
- Delete `company.db` in the backend folder and restart the server to reset
- Ensure SQLite is installed

### Port Already in Use
- Backend: Change port in `app.run(port=5001)`
- Frontend: Set environment variable `PORT=3001`

## Future Enhancements

- Email notifications
- Advanced analytics and reporting
- User role customization
- Multi-company support
- Performance analytics
- Team collaboration features
- API rate limiting
- Two-factor authentication

## License

This project is created for internal company use.

## Support

For issues or questions, contact the development team.
