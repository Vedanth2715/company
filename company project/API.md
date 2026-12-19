# API Endpoint Documentation

Base URL: `http://localhost:5000/api`

---

## 🔐 Authentication Endpoints

### Sign Up
Create a new user account

```
POST /auth/signup
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "password123",
  "role": "employee" or "admin"
}

Response (201):
{
  "message": "User created successfully",
  "access_token": "eyJ0eXAiOiJKV1QiLC...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "employee",
    "created_at": "2024-01-01T12:00:00"
  }
}
```

### Login
Authenticate and get access token

```
POST /auth/login
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "access_token": "eyJ0eXAiOiJKV1QiLC...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "employee",
    "created_at": "2024-01-01T12:00:00"
  }
}
```

### Get Current User
Retrieve current authenticated user

```
GET /auth/me
Authorization: Bearer {access_token}

Response (200):
{
  "id": 1,
  "email": "user@example.com",
  "role": "employee",
  "created_at": "2024-01-01T12:00:00"
}
```

---

## 👥 Employee Profile Endpoints

### Create Profile
Create employee profile (first time setup)

```
POST /employee/profile
Authorization: Bearer {access_token}
Content-Type: application/json

Request Body:
{
  "first_name": "John",
  "last_name": "Doe",
  "employee_id": "EMP001",
  "department": "Engineering",
  "position": "Software Engineer",
  "phone": "555-1234",
  "address": "123 Main St, City, State"
}

Response (201):
{
  "id": 1,
  "user_id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "employee_id": "EMP001",
  "department": "Engineering",
  "position": "Software Engineer",
  "phone": "555-1234",
  "address": "123 Main St, City, State",
  "created_at": "2024-01-01T12:00:00",
  "updated_at": "2024-01-01T12:00:00"
}
```

### Get Profile
Retrieve current employee's profile

```
GET /employee/profile
Authorization: Bearer {access_token}

Response (200):
{
  "id": 1,
  "user_id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "employee_id": "EMP001",
  "department": "Engineering",
  "position": "Software Engineer",
  "phone": "555-1234",
  "address": "123 Main St, City, State",
  "created_at": "2024-01-01T12:00:00",
  "updated_at": "2024-01-01T12:00:00"
}
```

### Update Profile
Update employee profile information

```
PUT /employee/profile
Authorization: Bearer {access_token}
Content-Type: application/json

Request Body:
{
  "first_name": "John",
  "last_name": "Doe",
  "department": "Product",
  "position": "Senior Engineer",
  "phone": "555-5678",
  "address": "456 Oak Ave, City, State"
}

Response (200):
{
  "id": 1,
  "user_id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "employee_id": "EMP001",
  "department": "Product",
  "position": "Senior Engineer",
  "phone": "555-5678",
  "address": "456 Oak Ave, City, State",
  "created_at": "2024-01-01T12:00:00",
  "updated_at": "2024-01-02T12:00:00"
}
```

---

## 📊 Project Endpoints

### Create Project
Create a new project

```
POST /projects
Authorization: Bearer {access_token}
Content-Type: application/json

Request Body:
{
  "project_name": "Website Redesign",
  "description": "Redesign company website",
  "status": "pending",
  "completion_percentage": 0,
  "start_date": "2024-01-15T09:00:00",
  "end_date": "2024-02-15T17:00:00"
}

Response (201):
{
  "id": 1,
  "employee_id": 1,
  "project_name": "Website Redesign",
  "description": "Redesign company website",
  "status": "pending",
  "completion_percentage": 0,
  "start_date": "2024-01-15T09:00:00",
  "end_date": "2024-02-15T17:00:00",
  "created_at": "2024-01-01T12:00:00",
  "updated_at": "2024-01-01T12:00:00"
}
```

### Update Project
Update project details

```
PUT /projects/{project_id}
Authorization: Bearer {access_token}
Content-Type: application/json

Request Body:
{
  "project_name": "Website Redesign",
  "status": "in_progress",
  "completion_percentage": 50,
  "description": "Website redesign is in progress"
}

Response (200):
{
  "id": 1,
  "employee_id": 1,
  "project_name": "Website Redesign",
  "description": "Website redesign is in progress",
  "status": "in_progress",
  "completion_percentage": 50,
  "start_date": "2024-01-15T09:00:00",
  "end_date": "2024-02-15T17:00:00",
  "created_at": "2024-01-01T12:00:00",
  "updated_at": "2024-01-02T12:00:00"
}
```

### Get Employee Projects
Get all projects for an employee

```
GET /projects/employee/{employee_id}
Authorization: Bearer {access_token}

Response (200):
[
  {
    "id": 1,
    "employee_id": 1,
    "project_name": "Website Redesign",
    "description": "Redesign company website",
    "status": "in_progress",
    "completion_percentage": 50,
    "start_date": "2024-01-15T09:00:00",
    "end_date": "2024-02-15T17:00:00",
    "created_at": "2024-01-01T12:00:00",
    "updated_at": "2024-01-02T12:00:00"
  },
  ...more projects
]
```

---

## 💬 Feedback Endpoints

### Create Feedback
Submit feedback

```
POST /feedback
Authorization: Bearer {access_token}
Content-Type: application/json

Request Body:
{
  "feedback_text": "Great progress on the project",
  "rating": 4,
  "feedback_type": "project",
  "project_id": 1
}

Response (201):
{
  "id": 1,
  "employee_id": 1,
  "project_id": 1,
  "feedback_text": "Great progress on the project",
  "rating": 4,
  "feedback_type": "project",
  "created_at": "2024-01-01T12:00:00"
}
```

### Get Employee Feedback
Get all feedback for an employee

```
GET /feedback/employee/{employee_id}
Authorization: Bearer {access_token}

Response (200):
[
  {
    "id": 1,
    "employee_id": 1,
    "project_id": 1,
    "feedback_text": "Great progress on the project",
    "rating": 4,
    "feedback_type": "project",
    "created_at": "2024-01-01T12:00:00"
  },
  ...more feedback
]
```

---

## 👨‍💼 Admin Endpoints

### Get All Employees
Get list of all employees (admin only)

```
GET /admin/employees
Authorization: Bearer {admin_access_token}

Response (200):
[
  {
    "id": 1,
    "user_id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "employee_id": "EMP001",
    "department": "Engineering",
    "position": "Software Engineer",
    "phone": "555-1234",
    "address": "123 Main St",
    "created_at": "2024-01-01T12:00:00",
    "updated_at": "2024-01-01T12:00:00"
  },
  ...more employees
]
```

### Get Employee Details
Get complete employee details including projects and feedback

```
GET /admin/employee/{employee_id}
Authorization: Bearer {admin_access_token}

Response (200):
{
  "employee": {
    "id": 1,
    "user_id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "employee_id": "EMP001",
    "department": "Engineering",
    "position": "Software Engineer",
    "phone": "555-1234",
    "address": "123 Main St",
    "created_at": "2024-01-01T12:00:00",
    "updated_at": "2024-01-01T12:00:00"
  },
  "projects": [
    {
      "id": 1,
      "employee_id": 1,
      "project_name": "Website Redesign",
      "status": "in_progress",
      "completion_percentage": 50,
      ...
    }
  ],
  "feedbacks": [
    {
      "id": 1,
      "employee_id": 1,
      "feedback_text": "Good progress",
      "rating": 4,
      ...
    }
  ],
  "approval": {
    "id": 1,
    "employee_id": 1,
    "admin_id": 1,
    "status": "pending",
    "comments": null,
    "created_at": "2024-01-01T12:00:00"
  }
}
```

### Approve/Reject Employee
Approve or reject employee submission

```
POST /admin/approve/{employee_id}
Authorization: Bearer {admin_access_token}
Content-Type: application/json

Request Body:
{
  "status": "approved",
  "comments": "All details verified"
}

Response (200):
{
  "id": 1,
  "employee_id": 1,
  "admin_id": 1,
  "status": "approved",
  "comments": "All details verified",
  "created_at": "2024-01-01T12:00:00",
  "updated_at": "2024-01-02T12:00:00"
}
```

### Get Dashboard Statistics
Get company-wide dashboard statistics

```
GET /admin/dashboard/stats
Authorization: Bearer {admin_access_token}

Response (200):
{
  "total_employees": 5,
  "total_projects": 12,
  "completed_projects": 3,
  "avg_completion": 45.5,
  "projects_by_status": {
    "pending": 4,
    "in_progress": 5,
    "completed": 3
  }
}
```

---

## 📥 Export Endpoints

### Export Employee Report
Export employee data as Excel file

```
GET /export/employee/{employee_id}
Authorization: Bearer {admin_access_token}

Response (200):
- Binary Excel file (.xlsx)
- Filename: employee_{employee_id}_report.xlsx
- Contains: Profile, Projects, Feedback
```

### Export Company Dashboard
Export company dashboard as Excel file

```
GET /export/company-dashboard
Authorization: Bearer {admin_access_token}

Response (200):
- Binary Excel file (.xlsx)
- Filename: company_dashboard_{date}.xlsx
- Contains: Stats, Employee directory, Summary
```

---

## ✅ Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Server Error |

---

## 🔒 Authentication

All endpoints require JWT token in header:

```
Authorization: Bearer {access_token}
```

Token obtained from `/auth/login` or `/auth/signup` endpoint.

---

## 📍 Base URL Note

Replace `http://localhost:5000/api` with your actual server URL in production.

---

## 🧪 Testing with cURL

### Login Example
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'
```

### Create Project Example
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "project_name":"Test Project",
    "description":"Test",
    "status":"pending",
    "completion_percentage":0
  }'
```

---

End of API Documentation
