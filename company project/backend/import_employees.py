import sys
import os
from openpyxl import load_workbook
from datetime import datetime

from app import app, db, User, Employee, Project, Feedback, Approval


DEFAULT_PASSWORD = 'Welcome@123'


def parse_date(value):
    if not value:
        return None
    if isinstance(value, datetime):
        return value
    try:
        return datetime.fromisoformat(str(value))
    except Exception:
        try:
            return datetime.strptime(str(value), '%Y-%m-%d')
        except Exception:
            return None


def import_from_xlsx(path):
    """
    Import rows from an xlsx or csv file into the database.
    Returns a summary dict: { processed: int, new_users: [ {email, password} ] }
    """
    wb = None
    rows = None
    try:
        wb = load_workbook(path)
        ws = wb.active
        rows = list(ws.rows)
    except Exception as e:
        # fallback to CSV parsing (some .xlsx may actually be CSV)
        import csv
        rows = []
        with open(path, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            for r in reader:
                rows.append([type('C', (), {'value': v}) for v in r])
    if not rows:
        print('No rows found in workbook')
        return

    headers = [c.value.strip() if c.value and isinstance(c.value, str) else (c.value or '') for c in rows[0]]
    header_map = {h: i for i, h in enumerate(headers)}

    created = 0
    updated = 0
    users_created = []

    with app.app_context():
        for r in rows[1:]:
            def cell(name):
                idx = header_map.get(name)
                if idx is None:
                    return None
                v = r[idx].value
                return v

            emp_id = cell('Employee_ID') or cell('Employee ID') or cell('Employee Id')
            emp_name = cell('Employee_Name') or cell('Employee Name') or ''
            email = cell('Email Address') or cell('Email') or cell('EmailAddress')
            department = cell('Department')
            position = cell('Role') or cell('Position')
            project_name = cell('Project_Name') or cell('Project Name')
            project_progress = cell('Project_Progress_Rate') or cell('Project Progress Rate')
            project_start = cell('Project_Start_Date') or cell('Project Start Date')
            project_end = cell('Project_Deadline_Date') or cell('Project Deadline Date')
            feedback_text = cell('Feedback')
            overall_score = cell('Overall_Performance_Score') or cell('Overall Performance Score')

            if not email:
                continue

            # create or get user
            user = User.query.filter_by(email=email).first()
            if not user:
                user = User(email=email, role='employee')
                user.set_password(DEFAULT_PASSWORD)
                db.session.add(user)
                db.session.flush()  # assign id
                users_created.append({'email': email, 'password': DEFAULT_PASSWORD})
            else:
                # ensure role is employee
                if user.role != 'employee':
                    user.role = 'employee'

            # create or update employee profile
            emp = None
            if emp_id:
                emp = Employee.query.filter_by(employee_id=str(emp_id)).first()
            if not emp and user:
                emp = Employee.query.filter_by(user_id=user.id).first()

            first_name = ''
            last_name = ''
            if emp_name:
                parts = str(emp_name).strip().split()
                first_name = parts[0]
                last_name = ' '.join(parts[1:]) if len(parts) > 1 else ''

            if not emp:
                emp = Employee(
                    user_id=user.id,
                    first_name=first_name or 'Employee',
                    last_name=last_name or '',
                    employee_id=str(emp_id) if emp_id else f'E{user.id:04d}',
                    department=department or '',
                    position=position or '',
                    phone=None,
                    address=None,
                )
                db.session.add(emp)
                db.session.flush()
            else:
                emp.first_name = first_name or emp.first_name
                emp.last_name = last_name or emp.last_name
                emp.department = department or emp.department
                emp.position = position or emp.position

            # create or update approval record with 'to be reviewed' status
            approval = Approval.query.filter_by(employee_id=emp.id).first()
            if not approval:
                approval = Approval(
                    employee_id=emp.id,
                    admin_id=1,  # default admin user
                    status='to be reviewed'
                )
                db.session.add(approval)

            # create project if present
            if project_name:
                proj = Project(
                    employee_id=emp.id,
                    project_name=str(project_name),
                    description='',
                    status='pending',
                    start_date=parse_date(project_start),
                    end_date=parse_date(project_end),
                    completion_percentage=int(float(project_progress)) if project_progress is not None else 0,
                )
                db.session.add(proj)

            # create feedback if present
            if feedback_text:
                rating = None
                try:
                    rating = int(float(overall_score)) if overall_score is not None else None
                except Exception:
                    rating = None
                fb = Feedback(
                    employee_id=emp.id,
                    project_id=None,
                    feedback_text=str(feedback_text),
                    rating=rating,
                    feedback_type='general'
                )
                db.session.add(fb)

            created += 1

        db.session.commit()

    summary = {
        'processed': created,
        'new_users': users_created,
        'updated': updated
    }

    # also return the summary for API callers
    return summary


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('Usage: python import_employees.py path/to/file.xlsx')
        sys.exit(1)

    path = sys.argv[1]
    if not os.path.exists(path):
        print('File not found:', path)
        sys.exit(1)

    import_from_xlsx(path)
