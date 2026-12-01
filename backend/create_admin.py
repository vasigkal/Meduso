from getpass import getpass

from werkzeug.security import generate_password_hash

from app import app
from models import db, Admin


with app.app_context():
    username = input("Admin username: ").strip()
    password = getpass("Admin password: ")

    if not username or not password:
        print("Username and password are required.")

    elif Admin.query.filter_by(username=username).first():
        print("An admin with this username already exists.")

    else:
        admin = Admin(
            username=username,
            password_hash=generate_password_hash(password),
        )

        db.session.add(admin)
        db.session.commit()

        print("Admin created successfully.")