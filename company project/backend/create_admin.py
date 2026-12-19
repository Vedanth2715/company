import sys
import os
from getpass import getpass

from app import app, db, User


def create_admin(email, password):
    with app.app_context():
        existing = User.query.filter_by(email=email).first()
        if existing:
            print(f'User with email {email} already exists with role {existing.role}')
            return
        user = User(email=email, role='admin')
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        print(f'Created admin user: {email}')


if __name__ == '__main__':
    # defaults
    email = 'admin@company.com'
    password = 'Admin@123'

    # allow overrides via argv
    if len(sys.argv) >= 2:
        email = sys.argv[1]
    if len(sys.argv) >= 3:
        password = sys.argv[2]
    else:
        # if only email provided, allow interactive password prompt
        if len(sys.argv) == 2:
            try:
                pw = getpass('Enter password for admin (leave empty to use default): ')
                if pw:
                    password = pw
            except Exception:
                pass

    create_admin(email, password)
