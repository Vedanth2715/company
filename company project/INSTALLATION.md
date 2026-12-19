# Installation & Getting Started Guide

## 🎯 Project Overview

**Company Portal** is a comprehensive employee and project management system featuring:
- ✅ Dual-portal design (Employee & Admin)
- ✅ User authentication with JWT
- ✅ Project tracking with progress monitoring
- ✅ Performance feedback system
- ✅ Real-time dashboards with visualizations
- ✅ Excel export functionality
- ✅ Responsive web interface

---

## 📋 Pre-Installation Requirements

Before starting, ensure you have:

1. **Python 3.8 or higher**
   - Download: https://www.python.org/
   - Verify: `python --version`

2. **Node.js 14+ with npm**
   - Download: https://nodejs.org/
   - Verify: `node --version` and `npm --version`

3. **Git** (optional)
   - Download: https://git-scm.com/

4. **Text Editor/IDE**
   - VS Code recommended: https://code.visualstudio.com/

---

## 🚀 Installation Methods

### Method 1: Automated Setup (Recommended for Windows)

1. **Navigate to project directory**:
   ```bash
   cd "c:\Users\aitha\Downloads\company project"
   ```

2. **Run setup batch file**:
   ```bash
   setup.bat
   ```
   This will automatically:
   - Verify Python and Node.js
   - Install backend dependencies
   - Install frontend dependencies
   - Display next steps

### Method 2: Manual Setup (All Platforms)

#### Step 1: Install Backend Dependencies

```bash
# Navigate to backend folder
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install Python packages
pip install -r requirements.txt

# Return to project root
cd ..
```

#### Step 2: Install Frontend Dependencies

```bash
# Navigate to frontend folder
cd frontend

# Install npm packages
npm install

# Return to project root
cd ..
```

### Method 3: Python Setup Script

```bash
# From project root
python setup.py
```

---

## 🔧 Starting the Application

### Start Backend Server

```bash
cd backend
python app.py
```

Expected output:
```
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
```

**Keep this terminal window open!**

### Start Frontend Server (in new terminal)

```bash
cd frontend
npm start
```

Expected output:
```
Compiled successfully!

You can now view company-portal in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

Browser will automatically open to `http://localhost:3000`

---

## 🔑 Test Credentials

### Admin Account
- **Email**: `admin@test.com`
- **Password**: `password123`
- **Role**: Admin

### Employee Account
- **Email**: `employee@test.com`
- **Password**: `password123`
- **Role**: Employee

### First Time Setup
If accounts don't exist:
1. Click "Sign Up"
2. Enter credentials above
3. Select appropriate role
4. Click "Sign Up"

---

## 📱 First Steps After Login

### For Employees

1. **Complete Profile**
   - Go to "Profile" tab
   - Enter your details (Name, Department, Position, etc.)
   - Click "Create Profile" or "Update Profile"

2. **Add a Project**
   - Go to "Projects" tab
   - Fill in project details
   - Set completion percentage
   - Click "Add Project"

3. **Submit Feedback**
   - Go to "Feedback" tab
   - Select feedback type
   - Add rating and comments
   - Click "Submit Feedback"

### For Admins

1. **View Employees**
   - Go to "Employees" tab
   - See list of all employees
   - Click "View Details" on any employee

2. **Review Employee Details**
   - See profile, projects, and feedback
   - Approve or Reject submissions
   - Add comments if needed
   - Download individual report

3. **View Company Dashboard**
   - Go to "Company Dashboard" tab
   - See overall statistics
   - View project status distribution
   - Download company report

---

## 🌐 Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Docs**: See README.md or FEATURES.md

---

## 📊 Features Overview

### Employee Features
- ✅ User authentication
- ✅ Profile management
- ✅ Project creation and tracking
- ✅ Project status updates
- ✅ Performance feedback submission
- ✅ Personal dashboard
- ✅ Project progress visualization

### Admin Features
- ✅ User authentication
- ✅ View all employees
- ✅ Individual employee dashboards
- ✅ Approve/reject submissions
- ✅ Company-wide dashboard
- ✅ Real-time statistics
- ✅ Project status visualizations
- ✅ Export to Excel (individual & company)
- ✅ Feedback review

---

## 📁 Project Structure

```
company project/
├── backend/          # Flask API server
│   ├── app.py
│   ├── excel_exporter.py
│   ├── requirements.txt
│   └── .env
├── frontend/         # React web app
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── README.md         # Main documentation
├── QUICKSTART.md     # Quick start guide
├── FEATURES.md       # Feature documentation
└── setup.bat         # Windows setup script
```

---

## 🔧 Troubleshooting

### Port Already in Use

**Backend (Port 5000)**:
```python
# In backend/app.py, change the port:
app.run(debug=True, port=5001)  # Use 5001 instead
```

**Frontend (Port 3000)**:
```bash
# Set environment variable before running npm start
set PORT=3001
npm start
```

### Dependencies Installation Issues

```bash
# Clear cache and reinstall
# For Python:
pip cache purge
pip install -r requirements.txt --force-reinstall

# For npm:
rmdir node_modules /s
del package-lock.json
npm install
```

### Database Errors

```bash
# Reset the database
# 1. Stop both servers
# 2. Delete backend/company.db
# 3. Restart backend server
# Database will be recreated automatically
```

### CORS Errors

- Ensure backend is running on `http://localhost:5000`
- Frontend should be on `http://localhost:3000`
- Check that Flask-CORS is installed: `pip list | grep Flask-CORS`

### Can't Find Module Errors

```bash
# Python:
pip install -r requirements.txt

# Node:
npm install
npm install recharts
npm install chart.js react-chartjs-2
```

---

## 📝 Configuration

### Backend Configuration (.env)

Edit `backend/.env` to customize:

```env
FLASK_ENV=development
JWT_SECRET_KEY=your-secret-key-change-in-production
DATABASE_URL=sqlite:///company.db
```

### API Configuration

Change API URL in `frontend/src/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

---

## 🎨 Customization

### Change Color Scheme

In `frontend/src/index.css` and component styles, update:
```css
--primary-color: #366092;  /* Change this color */
```

### Add Company Logo

1. Place logo in `frontend/public/`
2. Update `Login.js` and `EmployeePortal.js` to display it

### Modify User Fields

1. Edit `Employee` model in `backend/app.py`
2. Update React forms in components
3. Update database migration

---

## 📈 Scaling & Deployment

### For Production:

1. **Database**: Switch from SQLite to PostgreSQL
2. **API**: Deploy backend using Gunicorn/uWSGI
3. **Frontend**: Build and deploy to hosting service
4. **Security**: Update JWT secret key, enable HTTPS
5. **Environment Variables**: Use secrets management

### Build Frontend for Production:

```bash
cd frontend
npm run build
# Creates optimized build in ./build folder
```

---

## 📚 Documentation

- **README.md**: Comprehensive project documentation
- **QUICKSTART.md**: Fast setup guide
- **FEATURES.md**: Detailed feature list
- **STRUCTURE.md**: Project structure explanation

---

## 🆘 Getting Help

### Common Issues

1. **"Flask not found"** → Run `pip install -r requirements.txt`
2. **"React is not defined"** → Run `npm install`
3. **"Port 5000 in use"** → Kill process or change port
4. **"Database locked"** → Stop servers and restart
5. **"CORS error"** → Check backend is running

### Resources

- Flask Documentation: https://flask.palletsprojects.com/
- React Documentation: https://react.dev/
- SQLAlchemy Documentation: https://docs.sqlalchemy.org/
- npm Documentation: https://docs.npmjs.com/

---

## ✅ Verification Checklist

After installation, verify:

- ✅ Both backend and frontend servers are running
- ✅ Can access http://localhost:3000
- ✅ Can log in with test credentials
- ✅ Can create profile (employee)
- ✅ Can view employees (admin)
- ✅ Can export reports
- ✅ Dashboard displays correctly
- ✅ Charts render properly

---

## 🎯 Next Steps

1. **Customize**: Add your company branding
2. **Test**: Create test data and workflows
3. **Deploy**: When ready, deploy to production server
4. **Integrate**: Add email notifications or other features
5. **Train**: Set up user documentation for your team

---

## 📞 Support

For issues, questions, or feature requests:
1. Check documentation files
2. Review FEATURES.md for limitations
3. Check browser console for error messages
4. Review backend logs in terminal

---

## 🎉 You're Ready!

Your Company Portal is now set up and ready to use. 

**Happy coding! 🚀**

---

Last Updated: December 3, 2025
Version: 1.0.0
