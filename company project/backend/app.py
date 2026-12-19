from flask import Flask, jsonify, request, send_file
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from excel_exporter import ExcelExporter
import tempfile
from queue import Queue
from threading import Lock
import json
from sqlalchemy.exc import IntegrityError

load_dotenv()

app = Flask(__name__)
CORS(app)

# SSE event queue for real-time approval updates
# Maps each client connection to its event queue
sse_clients = []
sse_clients_lock = Lock()


# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///company.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=30)

db = SQLAlchemy(app)
jwt = JWTManager(app)

# Admin invite code (single shared secret). For production set ADMIN_INVITE_CODE in your environment.
ADMIN_INVITE_CODE = os.getenv('ADMIN_INVITE_CODE', 'INVITE-ADMIN-123')

# Database Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'admin' or 'employee'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat()
        }

class Employee(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    first_name = db.Column(db.String(120), nullable=False)
    last_name = db.Column(db.String(120), nullable=False)
    employee_id = db.Column(db.String(50), unique=True, nullable=False)
    department = db.Column(db.String(100), nullable=True)
    position = db.Column(db.String(100), nullable=True)
    phone = db.Column(db.String(20), nullable=True)
    address = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = db.relationship('User', backref='employee_profile')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'employee_id': self.employee_id,
            'department': self.department,
            'position': self.position,
            'phone': self.phone,
            'address': self.address,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employee.id'), nullable=False)
    project_name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), default='pending')  # pending, in_progress, completed
    start_date = db.Column(db.DateTime, nullable=True)
    end_date = db.Column(db.DateTime, nullable=True)
    completion_percentage = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    employee = db.relationship('Employee', backref='projects')
    
    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'project_name': self.project_name,
            'description': self.description,
            'status': self.status,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'completion_percentage': self.completion_percentage,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class Feedback(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employee.id'), nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=True)
    feedback_text = db.Column(db.Text, nullable=False)
    rating = db.Column(db.Integer, nullable=True)  # 1-5
    feedback_type = db.Column(db.String(50), nullable=True)  # performance, project, general
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    employee = db.relationship('Employee', backref='feedbacks')
    project = db.relationship('Project', backref='feedbacks')
    
    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'project_id': self.project_id,
            'feedback_text': self.feedback_text,
            'rating': self.rating,
            'feedback_type': self.feedback_type,
            'created_at': self.created_at.isoformat()
        }

class Approval(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employee.id'), nullable=False)
    admin_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    status = db.Column(db.String(20), nullable=False)  # to be reviewed, approved, rejected
    comments = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    employee = db.relationship('Employee', backref='approvals')
    admin = db.relationship('User', backref='approvals_made')
    
    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'admin_id': self.admin_id,
            'status': self.status,
            'comments': self.comments,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

# Authentication Routes
@app.route('/api/auth/signup', methods=['POST'])
def signup():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password') or not data.get('role'):
        return jsonify({'message': 'Missing required fields'}), 400

    # If attempting to sign up as admin, require invite code
    if data.get('role') == 'admin':
        invite = data.get('invite_code')
        if not invite:
            return jsonify({'message': 'Invite code required for admin signup'}), 400
        if invite != ADMIN_INVITE_CODE:
            return jsonify({'message': 'Invalid invite code'}), 403
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'Email already exists'}), 409
    
    user = User(email=data['email'], role=data['role'])
    user.set_password(data['password'])
    
    db.session.add(user)
    db.session.commit()
    
    access_token = create_access_token(identity=str(user.id))
    
    return jsonify({
        'message': 'User created successfully',
        'access_token': access_token,
        'user': user.to_dict()
    }), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Missing email or password'}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not user.check_password(data['password']):
        return jsonify({'message': 'Invalid credentials'}), 401
    
    access_token = create_access_token(identity=str(user.id))
    
    return jsonify({
        'access_token': access_token,
        'user': user.to_dict()
    }), 200

@app.route('/api/auth/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'message': 'User not found'}), 404
    
    return jsonify(user.to_dict()), 200

# Employee Routes
@app.route('/api/employee/profile', methods=['POST'])
@jwt_required()
def create_employee_profile():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'employee':
        return jsonify({'message': 'Unauthorized'}), 403
    
    if Employee.query.filter_by(user_id=user_id).first():
        return jsonify({'message': 'Profile already exists'}), 409
    
    data = request.get_json()

    # Ensure employee_id is unique across all employees
    emp_id_value = data.get('employee_id') if data else None
    if emp_id_value and Employee.query.filter_by(employee_id=emp_id_value).first():
        return jsonify({'message': 'Employee ID already exists'}), 409
    
    employee = Employee(
        user_id=user_id,
        first_name=data.get('first_name'),
        last_name=data.get('last_name'),
        employee_id=emp_id_value,
        department=data.get('department'),
        position=data.get('position'),
        phone=data.get('phone'),
        address=data.get('address')
    )
    
    db.session.add(employee)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'message': 'Employee ID already exists'}), 409
    
    return jsonify(employee.to_dict()), 201

@app.route('/api/employee/profile', methods=['GET'])
@jwt_required()
def get_employee_profile():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    employee = Employee.query.filter_by(user_id=user_id).first()
    
    if not employee:
        return jsonify({'message': 'Profile not found'}), 404
    
    return jsonify(employee.to_dict()), 200

@app.route('/api/employee/profile', methods=['PUT'])
@jwt_required()
def update_employee_profile():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    employee = Employee.query.filter_by(user_id=user_id).first()
    
    if not employee:
        return jsonify({'message': 'Profile not found'}), 404
    
    data = request.get_json()
    
    employee.first_name = data.get('first_name', employee.first_name)
    employee.last_name = data.get('last_name', employee.last_name)
    employee.department = data.get('department', employee.department)
    employee.position = data.get('position', employee.position)
    employee.phone = data.get('phone', employee.phone)
    employee.address = data.get('address', employee.address)
    
    db.session.commit()
    
    return jsonify(employee.to_dict()), 200

# Project Routes
@app.route('/api/projects', methods=['POST'])
@jwt_required()
def create_project():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'employee':
        return jsonify({'message': 'Unauthorized'}), 403
    
    employee = Employee.query.filter_by(user_id=user_id).first()
    if not employee:
        return jsonify({'message': 'Employee profile not found'}), 404
    
    data = request.get_json()
    
    project = Project(
        employee_id=employee.id,
        project_name=data.get('project_name'),
        description=data.get('description'),
        status=data.get('status', 'pending'),
        start_date=datetime.fromisoformat(data['start_date']) if data.get('start_date') else None,
        end_date=datetime.fromisoformat(data['end_date']) if data.get('end_date') else None,
        completion_percentage=data.get('completion_percentage', 0)
    )

    db.session.add(project)

    # If this employee was previously verified, mark them back to "to be reviewed"
    approval = Approval.query.filter_by(employee_id=employee.id).first()
    if approval and approval.status == 'approved':
        approval.status = 'to be reviewed'

    db.session.commit()
    
    return jsonify(project.to_dict()), 201

@app.route('/api/projects/<int:project_id>', methods=['PUT'])
@jwt_required()
def update_project(project_id):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'message': 'Project not found'}), 404
    
    data = request.get_json()
    
    project.project_name = data.get('project_name', project.project_name)
    project.description = data.get('description', project.description)
    project.status = data.get('status', project.status)
    project.completion_percentage = data.get('completion_percentage', project.completion_percentage)
    
    db.session.commit()
    
    return jsonify(project.to_dict()), 200

@app.route('/api/projects/employee/<int:employee_id>', methods=['GET'])
@jwt_required()
def get_employee_projects(employee_id):
    projects = Project.query.filter_by(employee_id=employee_id).all()
    return jsonify([project.to_dict() for project in projects]), 200

# Feedback Routes
@app.route('/api/feedback', methods=['POST'])
@jwt_required()
def create_feedback():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'employee':
        return jsonify({'message': 'Unauthorized'}), 403
    
    employee = Employee.query.filter_by(user_id=user_id).first()
    if not employee:
        return jsonify({'message': 'Employee profile not found'}), 404
    
    data = request.get_json()
    
    feedback = Feedback(
        employee_id=employee.id,
        project_id=data.get('project_id'),
        feedback_text=data.get('feedback_text'),
        rating=data.get('rating'),
        feedback_type=data.get('feedback_type')
    )
    
    db.session.add(feedback)
    db.session.commit()
    
    return jsonify(feedback.to_dict()), 201

@app.route('/api/feedback/employee/<int:employee_id>', methods=['GET'])
@jwt_required()
def get_employee_feedback(employee_id):
    feedbacks = Feedback.query.filter_by(employee_id=employee_id).all()
    return jsonify([feedback.to_dict() for feedback in feedbacks]), 200

# Admin Routes
@app.route('/api/admin/employees', methods=['GET'])
@jwt_required()
def get_all_employees():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    employees = Employee.query.all()
    result = []
    for employee in employees:
        projects = getattr(employee, 'projects', []) or []
        project_names = [p.project_name for p in projects]
        # get latest approval status if any
        approval_status = None
        if employee.approvals:
            latest_approval = sorted(employee.approvals, key=lambda a: a.updated_at or a.created_at, reverse=True)[0]
            approval_status = latest_approval.status
        result.append({
            **employee.to_dict(),
            'projects': project_names,
            'project_count': len(projects),
            'approval_status': approval_status,
        })
    return jsonify(result), 200

@app.route('/api/admin/employee/<int:employee_id>', methods=['GET'])
@jwt_required()
def get_employee_details(employee_id):
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    employee = Employee.query.get(employee_id)
    if not employee:
        return jsonify({'message': 'Employee not found'}), 404
    
    return jsonify({
        'employee': employee.to_dict(),
        'projects': [p.to_dict() for p in employee.projects],
        'feedbacks': [f.to_dict() for f in employee.feedbacks],
        'approval': employee.approvals[0].to_dict() if employee.approvals else None
    }), 200

@app.route('/api/admin/approve/<int:employee_id>', methods=['POST'])
@jwt_required()
def approve_employee(employee_id):
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    employee = Employee.query.get(employee_id)
    if not employee:
        return jsonify({'message': 'Employee not found'}), 404
    
    data = request.get_json()
    
    approval = Approval.query.filter_by(employee_id=employee_id).first()
    
    if not approval:
        approval = Approval(employee_id=employee_id, admin_id=user_id)
    
    approval.status = data.get('status', 'to be reviewed')
    approval.comments = data.get('comments')
    
    db.session.add(approval)
    db.session.commit()
    # After approval, regenerate the employee's Excel report and company dashboard
    try:
        exporter = ExcelExporter()
        exporter.add_employee_sheet(employee.to_dict())
        exporter.add_projects_sheet([p.to_dict() for p in employee.projects])
        exporter.add_feedback_sheet([f.to_dict() for f in employee.feedbacks])

        exports_dir = os.path.join(os.path.dirname(__file__), 'exports')
        os.makedirs(exports_dir, exist_ok=True)
        emp_filepath = os.path.join(exports_dir, f"employee_{employee.employee_id}_report.xlsx")
        exporter.save(emp_filepath)

        # update company dashboard as well
        stats = {
            'Total Employees': Employee.query.count(),
            'Total Projects': Project.query.count(),
            'Completed Projects': Project.query.filter_by(status='completed').count(),
            'Average Completion %': f"{(db.session.query(db.func.avg(Project.completion_percentage)).scalar() or 0):.2f}%"
        }
        exporter2 = ExcelExporter()
        exporter2.add_company_dashboard_sheet(stats, [e.to_dict() for e in Employee.query.all()])
        company_filepath = os.path.join(exports_dir, f"company_dashboard_{datetime.now().strftime('%Y%m%d')}.xlsx")
        exporter2.save(company_filepath)
    except Exception as ex:
        # Log and continue - approval succeeded even if export failed
        print('Error while generating exports after approval:', ex)

    # Broadcast approval change to all SSE clients
    event = {
        'type': 'approval_updated',
        'employee_id': employee_id,
        'status': approval.status,
        'timestamp': datetime.utcnow().isoformat()
    }
    broadcast_sse_event(event)

    return jsonify(approval.to_dict()), 200


@app.route('/api/admin/import-employees', methods=['POST'])
@jwt_required()
def admin_import_employees():
    # Only admins
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403

    if 'file' not in request.files:
        return jsonify({'message': 'No file provided'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'message': 'Empty filename'}), 400

    # Save to temp file
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1])
    try:
        file.save(tmp.name)
        tmp.close()
        import import_employees
        summary = import_employees.import_from_xlsx(tmp.name)
    finally:
        try:
            os.unlink(tmp.name)
        except Exception:
            pass

    return jsonify({'summary': summary}), 200

@app.route('/api/admin/dashboard/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    verified_employees_query = db.session.query(Employee).join(
        Approval, Approval.employee_id == Employee.id
    ).filter(Approval.status == 'approved').distinct()
    verified_employees = verified_employees_query.all()
    verified_employee_ids = [emp.id for emp in verified_employees]

    total_employees = len(verified_employee_ids)

    projects = []
    total_projects = 0
    completed_projects = 0
    avg_completion = 0

    if verified_employee_ids:
        projects_query = Project.query.filter(Project.employee_id.in_(verified_employee_ids))
        projects = projects_query.all()
        total_projects = projects_query.count()
        completed_projects = projects_query.filter(
            db.func.lower(Project.status) == 'completed'
        ).count()
        avg_completion = (
            db.session.query(db.func.avg(Project.completion_percentage))
            .filter(Project.employee_id.in_(verified_employee_ids))
            .scalar()
            or 0
        )
    
    # Deadline statistics
    today = datetime.utcnow().date()
    
    overdue_projects = 0
    due_soon_projects = 0  # Due within 7 days
    on_track_projects = 0
    projects_with_deadline = 0
    projects_without_deadline = 0
    
    for project in projects:
        status_lower = (project.status or '').lower()
        if project.end_date:
            projects_with_deadline += 1
            end_date = project.end_date.date() if hasattr(project.end_date, 'date') else project.end_date
            days_remaining = (end_date - today).days
            
            if days_remaining < 0 and status_lower != 'completed':
                overdue_projects += 1
            elif 0 <= days_remaining <= 7 and status_lower != 'completed':
                due_soon_projects += 1
            elif days_remaining > 7 and status_lower != 'completed':
                on_track_projects += 1
        else:
            projects_without_deadline += 1
    
    # Department-wise analysis
    department_stats = []
    if verified_employee_ids:
        dept_stats = (
            db.session.query(
                Employee.department,
                db.func.count(db.distinct(Employee.id)).label('employee_count'),
                db.func.count(Project.id).label('project_count')
            )
            .outerjoin(Project, Employee.id == Project.employee_id)
            .filter(Employee.id.in_(verified_employee_ids))
            .group_by(Employee.department)
            .all()
        )
        department_stats = [
            {
                'department': d[0] or 'Unassigned',
                'employee_count': d[1],
                'project_count': d[2]
            }
            for d in dept_stats
        ]
    
    # Feedback rating distribution (verified employees only)
    feedbacks = []
    feedback_dist = []
    if verified_employee_ids:
        feedbacks = Feedback.query.filter(Feedback.employee_id.in_(verified_employee_ids)).all()
        feedback_stats = (
            db.session.query(
                Feedback.rating,
                db.func.count(Feedback.id).label('count')
            )
            .filter(
                Feedback.rating.isnot(None),
                Feedback.employee_id.in_(verified_employee_ids)
            )
            .group_by(Feedback.rating)
            .order_by(Feedback.rating)
            .all()
        )
        feedback_dist = [{'rating': int(f[0]), 'count': f[1]} for f in feedback_stats]
    
    # Role-wise progress analysis (verified employees only)
    role_stats_data = []
    if verified_employee_ids:
        role_stats = (
            db.session.query(
                Employee.position,
                db.func.count(db.distinct(Employee.id)).label('count'),
                db.func.avg(Project.completion_percentage).label('avg_progress')
            )
            .outerjoin(Project, Employee.id == Project.employee_id)
            .filter(Employee.id.in_(verified_employee_ids))
            .group_by(Employee.position)
            .all()
        )
        role_stats_data = [
            {
                'role': r[0] or 'Unassigned',
                'count': r[1],
                'avg_progress': float(r[2] or 0)
            }
            for r in role_stats
        ]
    
    # Overall performance metrics
    total_feedbacks = len(feedbacks)
    performance_metrics = [
        {'metric': 'Avg Completion %', 'value': float(avg_completion)},
        {'metric': 'Total Feedbacks', 'value': total_feedbacks},
        {'metric': 'Verified Employees', 'value': total_employees},
        {'metric': 'Pending Review', 'value': Approval.query.filter_by(status='to be reviewed').count()}
    ]
    
    pending_projects = (
        Project.query.filter(
            Project.employee_id.in_(verified_employee_ids),
            db.func.lower(Project.status) == 'pending'
        ).count()
        if verified_employee_ids else 0
    )
    in_progress_projects = (
        Project.query.filter(
            Project.employee_id.in_(verified_employee_ids),
            db.func.lower(Project.status) == 'in_progress'
        ).count()
        if verified_employee_ids else 0
    )
    
    return jsonify({
        'total_employees': total_employees,
        'total_projects': total_projects,
        'completed_projects': completed_projects,
        'avg_completion': float(avg_completion),
        'projects_by_status': {
            'pending': pending_projects,
            'in_progress': in_progress_projects,
            'completed': completed_projects
        },
        'deadline_stats': {
            'projects_with_deadline': projects_with_deadline,
            'projects_without_deadline': projects_without_deadline,
            'overdue_projects': overdue_projects,
            'due_soon_projects': due_soon_projects,
            'on_track_projects': on_track_projects
        },
        'department_stats': department_stats,
        'feedback_stats': feedback_dist,
        'role_stats': role_stats_data,
        'performance_metrics': performance_metrics
    }), 200


@app.route('/api/admin/feedback/factors', methods=['GET'])
@jwt_required()
def get_feedback_factors():
    """Return aggregated counts and average ratings for feedback factors.
    Feedback `feedback_type` may be a comma-separated string of factors.
    """
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403

    # support optional filters: start_date, end_date (ISO date or date-time), department
    q = Feedback.query
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    department = request.args.get('department')

    # filter by department by joining Employee
    if department:
        q = q.join(Employee).filter(Employee.department == department)

    # parse dates
    try:
        if start_date:
            # accept YYYY-MM-DD or ISO format
            start_dt = datetime.fromisoformat(start_date)
            q = q.filter(Feedback.created_at >= start_dt)
    except Exception:
        pass
    try:
        if end_date:
            end_dt = datetime.fromisoformat(end_date)
            q = q.filter(Feedback.created_at <= end_dt)
    except Exception:
        pass

    feedbacks = q.all()
    counts = {}
    rating_sums = {}
    rating_counts = {}

    for f in feedbacks:
        raw = (f.feedback_type or '').strip()
        if raw == '':
            parts = ['general']
        else:
            parts = [p.strip() for p in raw.split(',') if p.strip()]
            if len(parts) == 0:
                parts = ['general']

        for p in parts:
            counts[p] = counts.get(p, 0) + 1
            if f.rating is not None:
                try:
                    r = float(f.rating)
                except Exception:
                    r = 0.0
                rating_sums[p] = rating_sums.get(p, 0.0) + r
                rating_counts[p] = rating_counts.get(p, 0) + 1

    stats = []
    for k, v in counts.items():
        avg = None
        if rating_counts.get(k):
            avg = rating_sums.get(k, 0.0) / rating_counts.get(k)
        stats.append({'factor': k, 'count': v, 'avg_rating': round(avg, 2) if avg is not None else None})

    stats.sort(key=lambda x: x['count'], reverse=True)

    return jsonify({'stats': stats, 'total_feedbacks': len(feedbacks)}), 200


@app.route('/api/admin/approvals/last-updated', methods=['GET'])
@jwt_required()
def get_approvals_last_updated():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403

    # Get the latest updated_at timestamp from approvals
    last = db.session.query(db.func.max(Approval.updated_at)).scalar()
    if not last:
        return jsonify({'last_updated': None, 'count': Approval.query.count()}), 200

    # Return ISO formatted timestamp
    try:
        ts = last.isoformat()
    except Exception:
        # fallback to string
        ts = str(last)

    return jsonify({'last_updated': ts, 'count': Approval.query.count()}), 200

# Export Routes
@app.route('/api/export/employee/<int:employee_id>', methods=['GET'])
@jwt_required()
def export_employee_report(employee_id):
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    employee = Employee.query.get(employee_id)
    if not employee:
        return jsonify({'message': 'Employee not found'}), 404
    
    # Create Excel export
    exporter = ExcelExporter()
    exporter.add_employee_sheet(employee.to_dict())
    exporter.add_projects_sheet([p.to_dict() for p in employee.projects])
    exporter.add_feedback_sheet([f.to_dict() for f in employee.feedbacks])
    
    # Save to temp file
    temp_file = tempfile.NamedTemporaryFile(suffix='.xlsx', delete=False)
    filepath = exporter.save(temp_file.name)
    
    return send_file(filepath, as_attachment=True, 
                    download_name=f"employee_{employee.employee_id}_report.xlsx")

@app.route('/api/export/company-dashboard', methods=['GET'])
@jwt_required()
def export_company_dashboard():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    # Get stats
    total_employees = Employee.query.count()
    total_projects = Project.query.count()
    completed_projects = Project.query.filter_by(status='completed').count()
    avg_completion = db.session.query(db.func.avg(Project.completion_percentage)).scalar() or 0
    
    stats = {
        'Total Employees': total_employees,
        'Total Projects': total_projects,
        'Completed Projects': completed_projects,
        'Average Completion %': f"{avg_completion:.2f}%",
        'Pending Projects': Project.query.filter_by(status='pending').count(),
        'In Progress Projects': Project.query.filter_by(status='in_progress').count()
    }
    
    employees = [e.to_dict() for e in Employee.query.all()]
    
    # Create Excel export
    exporter = ExcelExporter()
    exporter.add_company_dashboard_sheet(stats, employees)
    
    # Save to temp file
    temp_file = tempfile.NamedTemporaryFile(suffix='.xlsx', delete=False)
    filepath = exporter.save(temp_file.name)
    
    return send_file(filepath, as_attachment=True, 
                    download_name=f"company_dashboard_{datetime.now().strftime('%Y%m%d')}.xlsx")


@app.route('/api/export/verified-employees', methods=['GET'])
@jwt_required()
def export_verified_employees():
    user_id = get_jwt_identity()
    try:
        user_id = int(user_id)
    except Exception:
        pass
    user = User.query.get(user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    format_type = request.args.get('format', 'excel').lower()
    
    # Get all verified employees (approved status)
    verified_approvals = Approval.query.filter_by(status='approved').all()
    verified_employee_ids = [app_rec.employee_id for app_rec in verified_approvals]
    verified_employees = Employee.query.filter(Employee.id.in_(verified_employee_ids)).all() if verified_employee_ids else []
    
    if format_type == 'csv':
        # CSV export
        import csv
        import io
        
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow(['Employee ID', 'First Name', 'Last Name', 'Department', 'Position', 'Project Name', 'Status', 'Progress %', 'Start Date', 'End Date', 'Feedback', 'Rating'])
        
        # Write employee data with projects
        for emp in verified_employees:
            if emp.projects:
                for proj in emp.projects:
                    feedback_text = ', '.join([f.feedback_text for f in emp.feedbacks]) if emp.feedbacks else ''
                    avg_rating = (sum([f.rating for f in emp.feedbacks if f.rating]) / len([f for f in emp.feedbacks if f.rating])) if emp.feedbacks else ''
                    writer.writerow([
                        emp.employee_id,
                        emp.first_name,
                        emp.last_name,
                        emp.department or '',
                        emp.position or '',
                        proj.project_name,
                        proj.status,
                        proj.completion_percentage,
                        proj.start_date.strftime('%Y-%m-%d') if proj.start_date else '',
                        proj.end_date.strftime('%Y-%m-%d') if proj.end_date else '',
                        feedback_text,
                        avg_rating
                    ])
            else:
                feedback_text = ', '.join([f.feedback_text for f in emp.feedbacks]) if emp.feedbacks else ''
                avg_rating = (sum([f.rating for f in emp.feedbacks if f.rating]) / len([f for f in emp.feedbacks if f.rating])) if emp.feedbacks else ''
                writer.writerow([
                    emp.employee_id,
                    emp.first_name,
                    emp.last_name,
                    emp.department or '',
                    emp.position or '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    feedback_text,
                    avg_rating
                ])
        
        # Create response
        output.seek(0)
        temp_file = tempfile.NamedTemporaryFile(mode='w', suffix='.csv', delete=False, newline='')
        temp_file.write(output.getvalue())
        temp_file.close()
        
        return send_file(temp_file.name, as_attachment=True, 
                        download_name=f"verified_employees_{datetime.now().strftime('%Y%m%d')}.csv")
    
    else:
        # Excel export (default)
        exporter = ExcelExporter()
        
        # Create summary sheet
        summary_data = {
            'Total Verified Employees': len(verified_employees),
            'Report Generated': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'Total Projects': sum([len(e.projects) for e in verified_employees]),
            'Total Feedbacks': sum([len(e.feedbacks) for e in verified_employees])
        }
        
        # Add individual employee reports
        for emp in verified_employees:
            exporter.add_employee_sheet(emp.to_dict())
            exporter.add_projects_sheet([p.to_dict() for p in emp.projects])
            exporter.add_feedback_sheet([f.to_dict() for f in emp.feedbacks])
        
        # Save to temp file
        temp_file = tempfile.NamedTemporaryFile(suffix='.xlsx', delete=False)
        filepath = exporter.save(temp_file.name)
        
        return send_file(filepath, as_attachment=True, 
                        download_name=f"verified_employees_{datetime.now().strftime('%Y%m%d')}.xlsx")


# Friendly root route to help debugging when visiting the server in a browser
@app.route('/', methods=['GET'])
def index():
        html = '''
        <html>
            <head><title>Company Project API</title></head>
            <body style="font-family: Arial, sans-serif; margin:40px;">
                <h1>Company Project API</h1>
                <p>This is the backend API for the Company Project app.</p>
                <ul>
                    <li>API base: <code>/api/</code></li>
                    <li>Open frontend at <a href="http://localhost:3000">http://localhost:3000</a></li>
                </ul>
                <p>Available endpoints include <code>/api/auth/*</code>, <code>/api/employee/*</code>, and <code>/api/admin/*</code>.</p>
            </body>
        </html>
        '''
        return html, 200

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)


def broadcast_sse_event(event):
    """Broadcast an event to all connected SSE clients."""
    global sse_clients
    with sse_clients_lock:
        event_data = json.dumps(event)
        disconnected = []
        for queue_obj in sse_clients:
            try:
                queue_obj.put_nowait(event_data)
            except Exception:
                # Queue full or closed; mark for removal
                disconnected.append(queue_obj)
        # Remove disconnected clients
        for q in disconnected:
            try:
                sse_clients.remove(q)
            except Exception:
                pass


@app.route('/api/sse/approvals', methods=['GET'])
def sse_approvals():
    """SSE endpoint for real-time approval updates. Requires admin JWT (via query param or header)."""
    # Try to get token from Authorization header or query parameter
    token = None
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header[7:]
    else:
        token = request.args.get('token')

    if not token:
        return jsonify({'message': 'Missing token'}), 401

    # Verify and decode token
    from flask_jwt_extended import decode_token
    try:
        decoded = decode_token(token)
        user_id = int(decoded.get('sub', 0))
    except Exception:
        return jsonify({'message': 'Invalid token'}), 401

    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403

    # Create a queue for this client
    client_queue = Queue(maxsize=100)

    # Register client
    with sse_clients_lock:
        sse_clients.append(client_queue)

    def generate():
        """Generator that yields SSE formatted events."""
        try:
            # Send initial connection event
            yield f'data: {json.dumps({"type": "connected"})}\n\n'
            # Stream events from the queue
            while True:
                try:
                    event_data = client_queue.get(timeout=30)
                    yield f'data: {event_data}\n\n'
                except Exception:
                    # Timeout or queue closed; send a ping to keep connection alive
                    yield f': ping\n\n'
        finally:
            # Cleanup: remove client from registry
            with sse_clients_lock:
                try:
                    sse_clients.remove(client_queue)
                except Exception:
                    pass

    return app.response_class(
        generate(),
        mimetype='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'X-Accel-Buffering': 'no',
            'Connection': 'keep-alive'
        }
    )
